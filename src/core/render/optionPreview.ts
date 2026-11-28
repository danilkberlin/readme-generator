/**
 * Option previews for the visual picker: renders a block once per option of a select field,
 * with the document's style and live data, and returns the image that option produces.
 */
import type { Block, LiveData, ReadmeDoc } from '../types';
import type { ThemeVariant } from './context';
import { generate } from './generate';

export type OptionPreview =
  | { kind: 'svg'; svg: string; aspect: number }
  | { kind: 'gif'; gif: Uint8Array; aspect: number }
  | { kind: 'url'; url: string }
  | { kind: 'none'; markdown: string };

const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

/** Width ÷ height from an SVG's viewBox (or width/height attributes). */
export function svgAspect(svg: string): number {
  const head = svg.slice(0, 600);
  const vb = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)"/.exec(head);
  const w = vb ? Number(vb[1]) : Number(/\swidth="([\d.]+)"/.exec(head)?.[1]);
  const h = vb ? Number(vb[2]) : Number(/\sheight="([\d.]+)"/.exec(head)?.[1]);
  return w > 0 && h > 0 ? w / h : 3;
}

/** Width ÷ height of a GIF from its logical screen descriptor. */
export function gifAspect(gif: Uint8Array): number {
  if (gif.length < 10) return 3;
  const w = gif[6] | (gif[7] << 8);
  const h = gif[8] | (gif[9] << 8);
  return w > 0 && h > 0 ? w / h : 3;
}

/**
 * Previews should show what each option looks like, even before a token unlocks the data it needs.
 * Missing pieces are borrowed from sample data, and the caller is told which ones.
 */
export function fillPreviewGaps(live: LiveData, sample: LiveData): { data: LiveData; filled: string[] } {
  const data: LiveData = { ...live };
  const filled: string[] = [];
  if (!live.contributions?.weeks.length && sample.contributions?.weeks.length) {
    data.contributions = sample.contributions;
    filled.push('contribution calendar');
  }
  if (live.stats && sample.stats) {
    const missing = (['commits', 'prs', 'issues', 'contributedTo'] as const).filter((k) => live.stats![k] === undefined && sample.stats![k] !== undefined);
    if (missing.length) {
      data.stats = { ...live.stats, ...Object.fromEntries(missing.map((k) => [k, sample.stats![k]])) };
      filled.push('commit and pull request counts');
    }
  } else if (!live.stats && sample.stats) data.stats = sample.stats;
  if (!live.events?.length && sample.events?.length) {
    data.events = sample.events;
    filled.push('recent activity');
  }
  if (!live.languages?.length && sample.languages?.length) data.languages = sample.languages;
  if (!live.repos?.length && sample.repos?.length) data.repos = sample.repos;
  if (!live.profile && sample.profile) data.profile = sample.profile;
  return { data, filled };
}

export function renderOptionPreview(
  doc: ReadmeDoc,
  live: LiveData,
  block: Block,
  key: string,
  value: string,
  variant: ThemeVariant,
  now?: Date,
): OptionPreview {
  const candidate: Block = { ...block, hidden: undefined, column: 'full', props: { ...block.props, [key]: value } };
  const result = generate({ ...doc, style: { ...doc.style, themeMode: variant, layout: 'single' }, blocks: [candidate] }, live, { now });
  // Skip the animated section title that image-only mode adds before a block's own image.
  const asset = result.assets.find((a) => !a.path.split('/').pop()!.startsWith('title-'));
  if (asset) {
    return typeof asset.content === 'string'
      ? { kind: 'svg', svg: asset.content, aspect: svgAspect(asset.content) }
      : { kind: 'gif', gif: asset.content, aspect: gifAspect(asset.content) };
  }
  const url = /<img[^>]+src="(https:\/\/[^"]+)"/.exec(result.markdown)?.[1] ?? /!\[[^\]]*\]\((https:\/\/[^)\s]+)\)/.exec(result.markdown)?.[1];
  if (url) return { kind: 'url', url: decode(url) };
  return { kind: 'none', markdown: result.markdown.trim() };
}
