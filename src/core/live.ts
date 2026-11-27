/** Fetches everything the document needs from open APIs. Shared by the editor and the CLI. */
import { fetchPosts } from './api/feeds';
import { fetchAvatarDataUri } from './api/avatar';
import { fetchEvents } from './api/events';
import { fetchGitHub } from './api/github';
import { fetchIcons } from './api/icons';
import { getTech, SOCIALS } from './render/catalog';
import { errorMessage, type FetchContext } from './api/http';
import { fetchCustomJson, fetchLastFm, fetchWakaTime } from './api/integrations';
import { sampleLiveData } from './sample';
import type { Block, LiveData, ReadmeDoc, Tokens } from './types';

const s = (v: unknown, fallback = '') => (typeof v === 'string' ? v.trim() || fallback : fallback);
const n = (v: unknown, fallback: number) => (typeof v === 'number' ? v : fallback);

/** Blocks that need their own API call. */
const visible = (doc: ReadmeDoc, type: Block['type']) => doc.blocks.filter((b) => b.type === type && !b.hidden);

/** Stable key of everything that affects fetching (used to decide when to refetch). */
export function liveDataKey(doc: ReadmeDoc, tokens: Tokens): string {
  const parts: unknown[] = [doc.username, !!tokens.github, !!tokens.wakatime, !!tokens.lastfm];
  for (const b of doc.blocks) {
    if (b.hidden) continue;
    const p = b.props;
    if (b.type === 'latestPosts') parts.push(b.id, p.source, p.handle, p.feedUrl, p.count);
    if (b.type === 'wakatime') parts.push(b.id, p.wakaUser, p.range);
    if (b.type === 'nowPlaying') parts.push(b.id, p.provider, p.lastfmUser);
    if (b.type === 'customApi') parts.push(b.id, p.url, p.mode);
    if (b.type === 'githubStats') parts.push(p.includePrivate === true);
    if (b.type === 'techStack') parts.push(p.display, p.items);
    if (b.type === 'socials') parts.push(p.display, p.links);
    if (b.type === 'activity') parts.push(b.id);
    if (b.type === 'header') parts.push(p.bannerShape);
  }
  return JSON.stringify(parts);
}

/** simple-icons slugs needed by icon-based tech blocks. */
export function iconSlugs(doc: ReadmeDoc): string[] {
  return visible(doc, 'techStack')
    .filter((b) => b.props.display === 'marquee' || b.props.display === 'grid')
    .flatMap((b) => (Array.isArray(b.props.items) ? (b.props.items as string[]) : []))
    .map((id) => getTech(id).logo)
    .concat(
      visible(doc, 'socials')
        .filter((b) => b.props.display === 'pills')
        .flatMap((b) => (Array.isArray(b.props.links) ? (b.props.links as { network?: string }[]) : []))
        .map((l) => SOCIALS[l.network ?? '']?.logo)
        // These networks use drawn fallback glyphs (not in simple-icons).
        .filter((logo): logo is string => !!logo && !['googlechrome', 'gmail', 'linkedin'].includes(logo)),
    );
}

export async function fetchLiveData(doc: ReadmeDoc, tokens: Tokens, ctx: FetchContext): Promise<LiveData> {
  const username = doc.username.trim();
  const slugs = iconSlugs(doc);
  const iconJob = slugs.length ? fetchIcons(slugs, ctx) : Promise.resolve({ icons: {}, errors: [] as string[] });
  if (!username) {
    const sample = sampleLiveData('');
    const { icons } = await iconJob;
    return { ...sample, icons };
  }

  const errors: string[] = [];
  let data: LiveData;
  try {
    const includePrivate = visible(doc, 'githubStats').some((b) => b.props.includePrivate === true);
    const gh = await fetchGitHub(username, tokens.github, ctx, { includePrivate });
    errors.push(...gh.warnings.map((w) => `GitHub: ${w}`));
    data = {
      source: gh.source,
      fetchedAt: new Date().toISOString(),
      profile: gh.profile,
      repos: gh.repos,
      languages: gh.languages,
      stats: gh.stats,
      contributions: gh.contributions,
      rateLimit: gh.rateLimit,
      posts: {},
      wakatime: {},
      nowPlaying: {},
      custom: {},
      icons: {},
      errors,
    };
  } catch (error) {
    // Keep the preview useful with sample data, but surface the problem.
    data = { ...sampleLiveData(username), errors };
    errors.push(`GitHub: ${errorMessage(error)}`);
  }

  const jobs: Promise<void>[] = [];
  for (const block of visible(doc, 'latestPosts')) {
    const p = block.props;
    jobs.push(
      fetchPosts(s(p.source, 'devto'), { handle: s(p.handle, username), feedUrl: s(p.feedUrl), count: n(p.count, 5) }, ctx)
        .then((posts) => void (data.posts[block.id] = posts))
        .catch((e) => void errors.push(`Latest posts: ${errorMessage(e)}`)),
    );
  }
  for (const block of visible(doc, 'wakatime')) {
    const p = block.props;
    jobs.push(
      fetchWakaTime(s(p.wakaUser, username), s(p.range, 'last_7_days'), tokens.wakatime, ctx)
        .then((stats) => void (data.wakatime[block.id] = stats))
        .catch((e) => void errors.push(`WakaTime: ${errorMessage(e)}`)),
    );
  }
  for (const block of visible(doc, 'nowPlaying')) {
    const p = block.props;
    if (s(p.provider) !== 'lastfm') continue;
    jobs.push(
      fetchLastFm(s(p.lastfmUser), tokens.lastfm, ctx)
        .then((track) => void (data.nowPlaying[block.id] = track))
        .catch((e) => void errors.push(`Last.fm: ${errorMessage(e)}`)),
    );
  }
  for (const block of visible(doc, 'customApi')) {
    const p = block.props;
    if (s(p.mode) !== 'text' || !s(p.url)) continue;
    jobs.push(
      fetchCustomJson(s(p.url), ctx)
        .then((json) => void (data.custom[block.id] = json))
        .catch((e) => void errors.push(`Custom API: ${errorMessage(e)}`)),
    );
  }
  if (visible(doc, 'activity').length && data.source !== 'sample') {
    jobs.push(
      fetchEvents(username, tokens.github, ctx)
        .then((events) => void (data.events = events))
        .catch((e) => void errors.push(`Activity: ${errorMessage(e)}`)),
    );
  }
  const needsAvatar = visible(doc, 'header').some((b) => b.props.bannerShape === 'deck' && b.props.variant !== 'text');
  if (needsAvatar && data.profile?.avatarUrl && data.source !== 'sample') {
    jobs.push(
      fetchAvatarDataUri(data.profile.avatarUrl, ctx)
        .then((uri) => void (data.avatarDataUri = uri))
        .catch((e) => void errors.push(`Avatar: ${errorMessage(e)}`)),
    );
  }
  jobs.push(
    iconJob.then(({ icons, errors: iconErrors }) => {
      data.icons = icons;
      errors.push(...iconErrors);
    }),
  );
  await Promise.all(jobs);
  return data;
}
