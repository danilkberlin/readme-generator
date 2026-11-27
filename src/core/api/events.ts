/** Recent public activity from the GitHub Events API. */
import type { ActivityEvent } from '../types';
import { fingerprint } from './cache';
import { GITHUB_API } from './github';
import { type FetchContext, request } from './http';

interface RawEvent {
  type: string;
  repo: { name: string };
  created_at: string;
  payload: {
    action?: string;
    size?: number;
    commits?: unknown[];
    ref_type?: string;
    ref?: string | null;
    number?: number;
    pull_request?: { number?: number; title?: string; merged?: boolean };
    issue?: { number?: number; title?: string };
    release?: { tag_name?: string; name?: string };
  };
}

const short = (s: string, n = 60) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export function mapEvent(e: RawEvent): ActivityEvent | null {
  const repo = e.repo.name;
  const date = e.created_at;
  const p = e.payload;
  switch (e.type) {
    case 'PushEvent': {
      const n = p.size ?? p.commits?.length ?? 1;
      return { kind: 'push', repo, date, text: `Pushed ${n} commit${n === 1 ? '' : 's'} to ${repo}` };
    }
    case 'PullRequestEvent': {
      const pr = p.pull_request;
      if (p.action === 'closed' && pr?.merged) return { kind: 'merge', repo, date, text: `Merged PR #${pr.number}: ${short(pr.title ?? '', 48)}` };
      if (p.action === 'opened') return { kind: 'pr', repo, date, text: `Opened PR #${pr?.number}: ${short(pr?.title ?? '', 48)}` };
      return null;
    }
    case 'IssuesEvent':
      return p.action === 'opened' ? { kind: 'issue', repo, date, text: `Opened issue #${p.issue?.number}: ${short(p.issue?.title ?? '', 46)}` } : null;
    case 'WatchEvent':
      return { kind: 'star', repo, date, text: `Starred ${repo}` };
    case 'ForkEvent':
      return { kind: 'fork', repo, date, text: `Forked ${repo}` };
    case 'CreateEvent':
      if (p.ref_type === 'repository') return { kind: 'create', repo, date, text: `Created repository ${repo}` };
      if (p.ref_type === 'tag') return { kind: 'create', repo, date, text: `Tagged ${p.ref} in ${repo}` };
      return null;
    case 'ReleaseEvent':
      return p.action === 'published' ? { kind: 'release', repo, date, text: `Released ${p.release?.tag_name ?? p.release?.name ?? ''} of ${repo}` } : null;
    case 'PullRequestReviewEvent':
      return { kind: 'review', repo, date, text: `Reviewed PR #${p.pull_request?.number} in ${repo}` };
    case 'IssueCommentEvent':
      return { kind: 'comment', repo, date, text: `Commented on #${p.issue?.number} in ${repo}` };
    default:
      return null;
  }
}

export async function fetchEvents(username: string, token: string | undefined, ctx: FetchContext): Promise<ActivityEvent[]> {
  const res = await request<RawEvent[]>(`${GITHUB_API}/users/${encodeURIComponent(username)}/events/public?per_page=40`, ctx, {
    headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    cacheKey: `gh:events:${username}:${fingerprint(token)}`,
  });
  const out: ActivityEvent[] = [];
  for (const raw of res.data) {
    const ev = mapEvent(raw);
    // Collapse consecutive pushes to the same repo.
    if (!ev) continue;
    const last = out[out.length - 1];
    if (last && last.kind === 'push' && ev.kind === 'push' && last.repo === ev.repo) continue;
    out.push(ev);
  }
  return out;
}
