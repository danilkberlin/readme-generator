/** Blog posts from dev.to, Medium or any RSS/Atom feed. */
import type { Post } from '../types';
import { assertPublicHttpsUrl, type FetchContext, request, withProxy } from './http';

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, '&')
    .trim();

const tag = (xml: string, name: string) => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? decode(m[1]) : '';
};

const toDate = (value: string) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
};

const safeUrl = (url: string) => (/^https?:\/\//i.test(url) ? url : '');

/** Minimal RSS 2.0 / Atom parser that works in browsers and Node alike. */
export function parseFeed(xml: string): Post[] {
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi);
  if (items) {
    return items
      .map((item) => ({
        title: tag(item, 'title'),
        url: safeUrl(tag(item, 'link') || tag(item, 'guid')),
        date: toDate(tag(item, 'pubDate') || tag(item, 'dc:date')),
      }))
      .filter((p) => p.title && p.url);
  }
  const entries = xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) ?? [];
  return entries
    .map((entry) => {
      const href =
        entry.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i)?.[1] ??
        entry.match(/<link[^>]*href=["']([^"']+)["']/i)?.[1] ??
        '';
      return { title: tag(entry, 'title'), url: safeUrl(decode(href)), date: toDate(tag(entry, 'published') || tag(entry, 'updated')) };
    })
    .filter((p) => p.title && p.url);
}

async function fetchFeed(feedUrl: string, ctx: FetchContext): Promise<Post[]> {
  if (ctx.env === 'node') assertPublicHttpsUrl(feedUrl);
  if (ctx.env === 'node' || ctx.corsProxy) {
    const res = await request<string>(withProxy(feedUrl, ctx.env === 'browser' ? ctx.corsProxy : undefined), ctx, {
      cacheKey: `feed:${feedUrl}`,
      as: 'text',
    });
    return parseFeed(res.data);
  }
  // Browsers can't read most feeds directly (CORS), so use rss2json's public converter.
  const res = await request<{ status: string; message?: string; items?: { title: string; link: string; pubDate: string }[] }>(
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`,
    ctx,
    { cacheKey: `rss2json:${feedUrl}` },
  );
  if (res.data.status !== 'ok') throw new Error(res.data.message ?? 'Feed could not be loaded');
  return (res.data.items ?? []).map((i) => ({ title: decode(i.title), url: safeUrl(i.link), date: toDate(i.pubDate.replace(' ', 'T') + 'Z') })).filter((p) => p.url);
}

export async function fetchPosts(
  source: string,
  o: { handle: string; feedUrl: string; count: number },
  ctx: FetchContext,
): Promise<Post[]> {
  const handle = o.handle.trim().replace(/^@/, '');
  if (source === 'devto') {
    if (!handle) throw new Error('dev.to username is empty');
    const res = await request<{ title: string; url: string; published_at: string }[]>(
      `https://dev.to/api/articles?username=${encodeURIComponent(handle)}&per_page=${Math.min(30, o.count)}`,
      ctx,
      { cacheKey: `devto:${handle}:${o.count}` },
    );
    return res.data.map((a) => ({ title: a.title, url: safeUrl(a.url), date: toDate(a.published_at) })).slice(0, o.count);
  }
  if (source === 'medium') {
    if (!handle) throw new Error('Medium username is empty');
    return (await fetchFeed(`https://medium.com/feed/@${encodeURIComponent(handle)}`, ctx)).slice(0, o.count);
  }
  const url = o.feedUrl.trim();
  if (!safeUrl(url)) throw new Error('Feed URL must start with http(s)://');
  return (await fetchFeed(url, ctx)).slice(0, o.count);
}
