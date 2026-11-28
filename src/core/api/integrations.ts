/** WakaTime, Last.fm and generic JSON APIs. */
import type { NowPlaying, WakaTimeStats } from '../types';
import { fingerprint } from './cache';
import { assertPublicHttpsUrl, type FetchContext, request, withProxy } from './http';

const base64 = (s: string) => (typeof btoa === 'function' ? btoa(s) : Buffer.from(s).toString('base64'));

export async function fetchWakaTime(user: string, range: string, apiKey: string | undefined, ctx: FetchContext): Promise<WakaTimeStats> {
  const who = apiKey ? 'current' : encodeURIComponent(user);
  const res = await request<{
    data: { human_readable_total?: string; human_readable_range?: string; languages?: { name: string; text: string; percent: number }[] };
  }>(`https://wakatime.com/api/v1/users/${who}/stats/${encodeURIComponent(range)}`, ctx, {
    // Keys go in a header (never through a proxy, never in the URL).
    headers: apiKey ? { Authorization: `Basic ${base64(apiKey)}` } : undefined,
    cacheKey: `waka:${who}:${range}:${fingerprint(apiKey)}`,
  });
  const d = res.data.data;
  if (!d.languages) throw new Error('WakaTime stats are private — add an API key or make stats public');
  return {
    range,
    totalText: d.human_readable_total ?? d.human_readable_range ?? '',
    languages: d.languages.map((l) => ({ name: l.name, text: l.text, percent: l.percent })),
  };
}

export async function fetchLastFm(user: string, apiKey: string | undefined, ctx: FetchContext): Promise<NowPlaying> {
  if (!user) throw new Error('Last.fm username is empty');
  if (!apiKey) throw new Error('Last.fm needs an API key (free at last.fm/api)');
  const url = `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(user)}&api_key=${encodeURIComponent(apiKey)}&format=json&limit=1`;
  const res = await request<{
    error?: number;
    message?: string;
    recenttracks?: { track: { name: string; url: string; artist: { '#text': string }; album: { '#text': string }; '@attr'?: { nowplaying?: string } }[] };
  }>(url, { ...ctx, ttlMs: 60_000 }, { cacheKey: `lastfm:${user}:${fingerprint(apiKey)}` });
  if (res.data.error) throw new Error(res.data.message ?? 'Last.fm error');
  const track = res.data.recenttracks?.track?.[0];
  if (!track) throw new Error('No scrobbles yet');
  return {
    track: track.name,
    artist: track.artist['#text'],
    album: track.album['#text'],
    url: track.url,
    playing: track['@attr']?.nowplaying === 'true',
  };
}

export async function fetchCustomJson(url: string, ctx: FetchContext): Promise<unknown> {
  if (!/^https?:\/\//i.test(url)) throw new Error('URL must start with http(s)://');
  if (ctx.env === 'node') assertPublicHttpsUrl(url);
  const res = await request<unknown>(withProxy(url, ctx.env === 'browser' ? ctx.corsProxy : undefined), ctx, { cacheKey: `custom:${url}` });
  return res.data;
}
