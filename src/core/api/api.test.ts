import { describe, expect, it, vi } from 'vitest';
import { createBlock, createDoc } from '../document';
import { fetchLiveData } from '../live';
import { fingerprint, MemoryCache } from './cache';
import { parseFeed } from './feeds';
import { fetchGitHub } from './github';
import type { FetchContext } from './http';

const json = (body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json', ...headers } });

function ctxWith(handler: (url: string, init?: RequestInit) => Response): FetchContext & { calls: string[] } {
  const calls: string[] = [];
  const fetchImpl = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push(String(url));
    return handler(String(url), init);
  }) as unknown as typeof fetch;
  return { cache: new MemoryCache(), env: 'node', fetchImpl, calls };
}

const restUser = { login: 'octo', name: 'Octo Cat', bio: 'hi', avatar_url: 'https://a/u/1', html_url: 'https://github.com/octo', blog: '', twitter_username: 'octo', company: null, location: null, followers: 10, following: 1, public_repos: 3, created_at: '2020-01-01T00:00:00Z' };
const restRepos = [
  { name: 'a', description: 'A', html_url: 'https://github.com/octo/a', stargazers_count: 5, forks_count: 1, language: 'TypeScript', fork: false, private: false, pushed_at: '' },
  { name: 'b', description: null, html_url: 'https://github.com/octo/b', stargazers_count: 2, forks_count: 0, language: 'Go', fork: false, private: false, pushed_at: '' },
  { name: 'c', description: null, html_url: 'https://github.com/octo/c', stargazers_count: 100, forks_count: 0, language: 'Go', fork: true, private: false, pushed_at: '' },
];

describe('parseFeed', () => {
  it('parses RSS with CDATA and entities', () => {
    const xml = `<rss><channel><item><title><![CDATA[Hello & bye]]></title><link>https://x.dev/1</link><pubDate>Tue, 03 Mar 2026 10:00:00 GMT</pubDate></item>
      <item><title>Bad</title><link>javascript:alert(1)</link></item></channel></rss>`;
    expect(parseFeed(xml)).toEqual([{ title: 'Hello & bye', url: 'https://x.dev/1', date: '2026-03-03' }]);
  });

  it('parses Atom', () => {
    const xml = `<feed><entry><title>Post &amp; more</title><link rel="alternate" href="https://blog.dev/p"/><published>2026-01-05T00:00:00Z</published></entry></feed>`;
    expect(parseFeed(xml)).toEqual([{ title: 'Post & more', url: 'https://blog.dev/p', date: '2026-01-05' }]);
  });
});

describe('fetchGitHub', () => {
  it('uses public REST without a token and ignores forks for stars', async () => {
    const ctx = ctxWith((url) => {
      if (url.endsWith('/users/octo')) return json(restUser, { 'x-ratelimit-remaining': '58', 'x-ratelimit-limit': '60' });
      if (url.includes('/users/octo/repos')) return json(restRepos, { 'x-ratelimit-remaining': '57', 'x-ratelimit-limit': '60' });
      if (url.includes('/search/issues')) return json({ total_count: url.includes('type%3Apr') ? 7 : 3 });
      return new Response('nope', { status: 404 });
    });
    const gh = await fetchGitHub('octo', undefined, ctx);
    expect(gh.source).toBe('public');
    expect(gh.stats).toMatchObject({ stars: 7, prs: 7, issues: 3, followers: 10 });
    expect(gh.stats.commits).toBeUndefined();
    expect(gh.languages.map((l) => l.name)).toEqual(['TypeScript', 'Go']);
    expect(gh.rateLimit?.remaining).toBe(57);
    expect(ctx.calls.some((u) => u.includes('/search/commits'))).toBe(false);
  });

  it('uses GraphQL with a token and sends it only to api.github.com', async () => {
    let auth = '';
    const ctx = ctxWith((url, init) => {
      auth = new Headers(init?.headers).get('authorization') ?? '';
      expect(url).toBe('https://api.github.com/graphql');
      return json({
        data: {
          rateLimit: { remaining: 4999, limit: 5000, resetAt: '2026-11-27T10:00:00Z' },
          user: {
            login: 'octo', name: 'Octo', bio: '', avatarUrl: 'https://a', url: 'https://github.com/octo', websiteUrl: null, twitterUsername: null, company: null, location: null, createdAt: '',
            followers: { totalCount: 4 }, following: { totalCount: 0 },
            repositories: { totalCount: 1, nodes: [{ name: 'a', description: '', url: 'https://github.com/octo/a', stargazerCount: 9, forkCount: 2, isFork: false, isPrivate: false, pushedAt: '', primaryLanguage: { name: 'Rust', color: '#dea584' }, repositoryTopics: { nodes: [] }, languages: { edges: [{ size: 300, node: { name: 'Rust', color: '#dea584' } }, { size: 100, node: { name: 'Shell', color: '#89e051' } }] } }] },
            pullRequests: { totalCount: 12 }, issues: { totalCount: 3 }, repositoriesContributedTo: { totalCount: 5 },
            contributionsCollection: { totalCommitContributions: 321, restrictedContributionsCount: 50, contributionCalendar: { totalContributions: 400, weeks: [{ contributionDays: [{ date: '2026-11-22', contributionCount: 4, contributionLevel: 'SECOND_QUARTILE' }] }] } },
          },
        },
      });
    });
    const gh = await fetchGitHub('octo', 'secret-token', ctx);
    expect(auth).toBe('Bearer secret-token');
    expect(gh.stats).toMatchObject({ stars: 9, commits: 321, prs: 12, contributedTo: 5 });
    expect(gh.languages[0]).toMatchObject({ name: 'Rust', percent: 75 });
    expect(gh.contributions?.weeks[0][0]).toEqual({ date: '2026-11-22', count: 4, level: 2 });
  });

  it('rejects invalid usernames before any request', async () => {
    const ctx = ctxWith(() => json({}));
    await expect(fetchGitHub('../evil', undefined, ctx)).rejects.toThrow(/not a valid/);
    expect(ctx.calls).toHaveLength(0);
  });
});

describe('fetchLiveData', () => {
  it('falls back to sample data and reports the error when GitHub fails', async () => {
    const ctx = ctxWith(() => new Response('{"message":"Not Found"}', { status: 404 }));
    const doc = createDoc('ghost', [createBlock('githubStats')]);
    const data = await fetchLiveData(doc, {}, ctx);
    expect(data.source).toBe('sample');
    expect(data.errors[0]).toMatch(/GitHub: Not found/);
  });

  it('caches responses between calls', async () => {
    const ctx = ctxWith((url) => (url.includes('/repos') ? json(restRepos) : url.includes('/search') ? json({ total_count: 1 }) : json(restUser)));
    const doc = createDoc('octo', [createBlock('githubStats')]);
    await fetchLiveData(doc, {}, ctx);
    const first = ctx.calls.length;
    await fetchLiveData(doc, {}, ctx);
    expect(ctx.calls.length).toBe(first);
  });
});

describe('fingerprint', () => {
  it('never contains the secret', () => {
    expect(fingerprint('ghp_supersecret')).not.toContain('secret');
    expect(fingerprint(undefined)).toBe('anon');
  });
});
