/** Brand icon paths from simple-icons (via jsDelivr), inlined into generated SVGs. */
import { type FetchContext, errorMessage, request } from './http';

export const ICON_CDN = 'https://cdn.jsdelivr.net/npm/simple-icons@16/icons';

/** Only path commands and numbers are allowed, so nothing else can be injected into our SVGs. */
export const isSafePath = (d: string) => /^[MmLlHhVvCcSsQqTtAaZz0-9.,\-\s eE]+$/.test(d) && d.length < 20000;

export function extractPath(svg: string): string | undefined {
  const d = svg.match(/<path[^>]*\sd="([^"]+)"/)?.[1];
  return d && isSafePath(d) ? d : undefined;
}

export async function fetchIcons(slugs: string[], ctx: FetchContext): Promise<{ icons: Record<string, string>; errors: string[] }> {
  const icons: Record<string, string> = {};
  const missing: string[] = [];
  const unique = [...new Set(slugs.filter((s) => /^[a-z0-9]+$/.test(s)))];
  await Promise.all(
    unique.map(async (slug) => {
      try {
        const res = await request<string>(`${ICON_CDN}/${slug}.svg`, { ...ctx, ttlMs: 7 * 24 * 3600 * 1000 }, { cacheKey: `icon:${slug}`, as: 'text' });
        const d = extractPath(res.data);
        if (d) icons[slug] = d;
        else missing.push(slug);
      } catch (error) {
        missing.push(`${slug} (${errorMessage(error)})`);
      }
    }),
  );
  return { icons, errors: missing.length ? [`Icons not found: ${missing.join(', ')}`] : [] };
}
