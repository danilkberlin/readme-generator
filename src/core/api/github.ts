/** GitHub data: REST without a token (60 req/h), GraphQL with a token (5000 req/h). */
import { languageColor } from '../render/catalog';
import type { Contributions, GitHubStats, LanguageStat, Profile, RepoInfo } from '../types';
import { fingerprint } from './cache';
import { errorMessage, type FetchContext, type RateLimit, request } from './http';

export const GITHUB_API = 'https://api.github.com';

export interface GitHubData {
  source: 'public' | 'token';
  profile: Profile;
  repos: RepoInfo[];
  languages: LanguageStat[];
  stats: GitHubStats;
  contributions?: Contributions;
  rateLimit?: RateLimit;
  warnings: string[];
}

export interface GitHubOptions {
  includePrivate?: boolean;
}

const headers = (token?: string): Record<string, string> => ({
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export function validUsername(username: string): boolean {
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(username);
}

function toPercent(langs: { name: string; color: string; size: number }[]): LanguageStat[] {
  const total = langs.reduce((sum, l) => sum + l.size, 0) || 1;
  return langs.sort((a, b) => b.size - a.size).map((l) => ({ ...l, percent: (l.size / total) * 100 }));
}

/* ------------------------------------------------------------------------- */
/* Public REST                                                                */
/* ------------------------------------------------------------------------- */

interface RestUser {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  blog: string | null;
  twitter_username: string | null;
  company: string | null;
  location: string | null;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
}

interface RestRepo {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics?: string[];
  fork: boolean;
  private: boolean;
  pushed_at: string;
}

const mapProfile = (u: RestUser): Profile => ({
  login: u.login,
  name: u.name ?? u.login,
  bio: u.bio ?? '',
  avatarUrl: u.avatar_url,
  htmlUrl: u.html_url,
  blog: u.blog ?? '',
  twitter: u.twitter_username ?? '',
  company: u.company ?? '',
  location: u.location ?? '',
  followers: u.followers,
  following: u.following,
  publicRepos: u.public_repos,
  createdAt: u.created_at,
});

async function fetchPublic(username: string, ctx: FetchContext): Promise<GitHubData> {
  const warnings: string[] = [];
  const user = await request<RestUser>(`${GITHUB_API}/users/${username}`, ctx, { headers: headers(), cacheKey: `gh:user:${username}` });
  const reposRes = await request<RestRepo[]>(`${GITHUB_API}/users/${username}/repos?per_page=100&type=owner&sort=pushed`, ctx, {
    headers: headers(),
    cacheKey: `gh:repos:${username}`,
  });
  const rateLimit = reposRes.rateLimit ?? user.rateLimit;

  const repos: RepoInfo[] = reposRes.data.map((r) => ({
    name: r.name,
    description: r.description ?? '',
    url: r.html_url,
    stars: r.stargazers_count,
    forks: r.forks_count,
    language: r.language ?? '',
    languageColor: languageColor(r.language ?? ''),
    topics: r.topics ?? [],
    isFork: r.fork,
    isPrivate: r.private,
    pushedAt: r.pushed_at,
  }));
  const own = repos.filter((r) => !r.isFork);

  // Without a token GitHub gives no byte counts in bulk, so weight languages by repository count.
  const byLang = new Map<string, number>();
  for (const r of own) if (r.language) byLang.set(r.language, (byLang.get(r.language) ?? 0) + 1);
  const languages = toPercent([...byLang].map(([name, size]) => ({ name, size, color: languageColor(name) })));

  // Search API counts (separate 10 req/min limit); failures only produce warnings.
  const count = async (q: string, kind: 'issues' | 'commits') => {
    try {
      const res = await request<{ total_count: number }>(`${GITHUB_API}/search/${kind}?q=${encodeURIComponent(q)}&per_page=1`, ctx, {
        headers: headers(),
        cacheKey: `gh:search:${kind}:${q}`,
      });
      return res.data.total_count;
    } catch (error) {
      warnings.push(`Search (${kind}): ${errorMessage(error)}`);
      return undefined;
    }
  };
  const year = new Date().getUTCFullYear();
  const [prs, issues, commits] = await Promise.all([
    count(`author:${username} type:pr`, 'issues'),
    count(`author:${username} type:issue`, 'issues'),
    count(`author:${username} author-date:>=${year}-01-01`, 'commits'),
  ]);
  warnings.push('Contribution calendar needs a GitHub token (GraphQL API).');

  return {
    source: 'public',
    profile: mapProfile(user.data),
    repos,
    languages,
    stats: {
      stars: own.reduce((s, r) => s + r.stars, 0),
      forks: own.reduce((s, r) => s + r.forks, 0),
      repos: user.data.public_repos,
      followers: user.data.followers,
      prs,
      issues,
      commits,
    },
    rateLimit,
    warnings,
  };
}

/* ------------------------------------------------------------------------- */
/* GraphQL (token)                                                            */
/* ------------------------------------------------------------------------- */

const QUERY = `query ReadmeData($login: String!, $privacy: RepositoryPrivacy) {
  rateLimit { remaining limit resetAt }
  user(login: $login) {
    login name bio avatarUrl url websiteUrl twitterUsername company location createdAt
    followers { totalCount }
    following { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, privacy: $privacy, orderBy: { field: STARGAZERS, direction: DESC }) {
      totalCount
      nodes {
        name description url stargazerCount forkCount isFork isPrivate pushedAt
        primaryLanguage { name color }
        repositoryTopics(first: 6) { nodes { topic { name } } }
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } }
      }
    }
    pullRequests { totalCount }
    issues { totalCount }
    repositoriesContributedTo(contributionTypes: [COMMIT, PULL_REQUEST, ISSUE, PULL_REQUEST_REVIEW]) { totalCount }
    contributionsCollection {
      totalCommitContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

interface GqlRepo {
  name: string;
  description: string | null;
  url: string;
  stargazerCount: number;
  forkCount: number;
  isFork: boolean;
  isPrivate: boolean;
  pushedAt: string;
  primaryLanguage: { name: string; color: string | null } | null;
  repositoryTopics: { nodes: { topic: { name: string } }[] };
  languages: { edges: { size: number; node: { name: string; color: string | null } }[] };
}

interface GqlResponse {
  data?: {
    rateLimit: { remaining: number; limit: number; resetAt: string };
    user: {
      login: string;
      name: string | null;
      bio: string | null;
      avatarUrl: string;
      url: string;
      websiteUrl: string | null;
      twitterUsername: string | null;
      company: string | null;
      location: string | null;
      createdAt: string;
      followers: { totalCount: number };
      following: { totalCount: number };
      repositories: { totalCount: number; nodes: GqlRepo[] };
      pullRequests: { totalCount: number };
      issues: { totalCount: number };
      repositoriesContributedTo: { totalCount: number };
      contributionsCollection: {
        totalCommitContributions: number;
        restrictedContributionsCount: number;
        contributionCalendar: {
          totalContributions: number;
          weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[];
        };
      };
    } | null;
  };
  errors?: { message: string }[];
}

const LEVELS: Record<string, number> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

async function fetchWithToken(username: string, token: string, ctx: FetchContext, opts: GitHubOptions): Promise<GitHubData> {
  const variables = { login: username, privacy: opts.includePrivate ? null : 'PUBLIC' };
  const res = await request<GqlResponse>(`${GITHUB_API}/graphql`, ctx, {
    method: 'POST',
    headers: { ...headers(token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables }),
    cacheKey: `gh:gql:${username}:${opts.includePrivate ? 'all' : 'public'}:${fingerprint(token)}`,
  });
  if (res.data.errors?.length) throw new Error(res.data.errors.map((e) => e.message).join('; '));
  const u = res.data.data?.user;
  if (!u) throw new Error(`User "${username}" not found`);

  const repos: RepoInfo[] = u.repositories.nodes.map((r) => ({
    name: r.name,
    description: r.description ?? '',
    url: r.url,
    stars: r.stargazerCount,
    forks: r.forkCount,
    language: r.primaryLanguage?.name ?? '',
    languageColor: r.primaryLanguage?.color ?? languageColor(r.primaryLanguage?.name ?? ''),
    topics: r.repositoryTopics.nodes.map((n) => n.topic.name),
    isFork: r.isFork,
    isPrivate: r.isPrivate,
    pushedAt: r.pushedAt,
  }));

  const bytes = new Map<string, { size: number; color: string }>();
  for (const r of u.repositories.nodes) {
    if (r.isFork) continue;
    for (const edge of r.languages.edges) {
      const current = bytes.get(edge.node.name) ?? { size: 0, color: edge.node.color ?? languageColor(edge.node.name) };
      current.size += edge.size;
      bytes.set(edge.node.name, current);
    }
  }
  const languages = toPercent([...bytes].map(([name, v]) => ({ name, size: v.size, color: v.color })));
  const cc = u.contributionsCollection;
  const contributions: Contributions = {
    total: cc.contributionCalendar.totalContributions,
    weeks: cc.contributionCalendar.weeks.map((w) =>
      w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 })),
    ),
  };
  const own = repos.filter((r) => !r.isFork);
  const rl = res.data.data!.rateLimit;

  return {
    source: 'token',
    profile: {
      login: u.login,
      name: u.name ?? u.login,
      bio: u.bio ?? '',
      avatarUrl: u.avatarUrl,
      htmlUrl: u.url,
      blog: u.websiteUrl ?? '',
      twitter: u.twitterUsername ?? '',
      company: u.company ?? '',
      location: u.location ?? '',
      followers: u.followers.totalCount,
      following: u.following.totalCount,
      publicRepos: u.repositories.totalCount,
      createdAt: u.createdAt,
    },
    repos,
    languages,
    stats: {
      stars: own.reduce((s, r) => s + r.stars, 0),
      forks: own.reduce((s, r) => s + r.forks, 0),
      repos: u.repositories.totalCount,
      followers: u.followers.totalCount,
      commits: cc.totalCommitContributions + (opts.includePrivate ? cc.restrictedContributionsCount : 0),
      prs: u.pullRequests.totalCount,
      issues: u.issues.totalCount,
      contributedTo: u.repositoriesContributedTo.totalCount,
    },
    contributions,
    rateLimit: { remaining: rl.remaining, limit: rl.limit, reset: Math.floor(new Date(rl.resetAt).getTime() / 1000) },
    warnings: [],
  };
}

export async function fetchGitHub(username: string, token: string | undefined, ctx: FetchContext, opts: GitHubOptions = {}): Promise<GitHubData> {
  if (!validUsername(username)) throw new Error(`"${username}" is not a valid GitHub username`);
  return token ? fetchWithToken(username, token, ctx, opts) : fetchPublic(username, ctx);
}

/** Login of the token owner (used for commits and to warn about mismatches). */
export async function fetchViewer(token: string, ctx: FetchContext): Promise<{ login: string; scopes: string[] }> {
  const res = await (ctx.fetchImpl ?? fetch)(`${GITHUB_API}/user`, { headers: headers(token) });
  if (res.status === 401) throw new Error('Unauthorized — check the token');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = (await res.json()) as { login: string };
  const scopes = (res.headers.get('x-oauth-scopes') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return { login: body.login, scopes };
}
