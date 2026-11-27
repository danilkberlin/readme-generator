/** `{stars}`-style placeholders filled from live data at build time (fresh every nightly run). */
import type { RenderContext } from './context';

export const PLACEHOLDERS = [
  'name',
  'login',
  'bio',
  'location',
  'company',
  'followers',
  'following',
  'repos',
  'stars',
  'forks',
  'commits',
  'prs',
  'issues',
  'contributedTo',
  'contributions',
  'topLanguage',
  'languages',
  'years',
  'date',
] as const;

const n = (v: number | undefined) => (v === undefined ? '—' : v.toLocaleString('en-US'));

export function placeholderValues(ctx: RenderContext): Record<string, string> {
  const { live } = ctx;
  const p = live.profile;
  const s = live.stats;
  const created = p?.createdAt ? new Date(p.createdAt) : undefined;
  const years = created && !Number.isNaN(created.getTime()) ? Math.max(0, Math.floor((ctx.now.getTime() - created.getTime()) / (365.25 * 864e5))) : undefined;
  return {
    name: ctx.displayName,
    login: p?.login ?? ctx.username,
    bio: p?.bio ?? '',
    location: p?.location || 'Earth',
    company: p?.company ?? '',
    followers: n(p?.followers ?? s?.followers),
    following: n(p?.following),
    repos: n(s?.repos),
    stars: n(s?.stars),
    forks: n(s?.forks),
    commits: n(s?.commits),
    prs: n(s?.prs),
    issues: n(s?.issues),
    contributedTo: n(s?.contributedTo),
    contributions: n(live.contributions?.total),
    topLanguage: live.languages?.[0]?.name ?? '—',
    languages: (live.languages ?? []).slice(0, 4).map((l) => l.name).join('  ') || '—',
    years: years === undefined ? '—' : String(years),
    date: ctx.now.toISOString().slice(0, 10),
  };
}

export function fillPlaceholders(text: string, ctx: RenderContext): string {
  const values = placeholderValues(ctx);
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? values[key] : match));
}

/** Removes Markdown emphasis/code markers for text drawn inside SVGs. */
export const stripMarkdown = (text: string) =>
  text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/\[(.+?)\]\((.+?)\)/g, '$1');
