import type { CardStyle } from '../svg/common';
import type { Block, LiveData, Palette, ReadmeDoc, Size, StyleSettings } from '../types';
import { img, link, picture } from './html';

export interface Asset {
  /** Path relative to the repository root, e.g. `assets/readme/stats-b1.svg`. */
  path: string;
  /** SVG markup, or binary data for GIFs. */
  content: string | Uint8Array;
}

export type ThemeVariant = 'light' | 'dark';

export interface RenderContext {
  doc: ReadmeDoc;
  style: StyleSettings;
  /** Effective GitHub username (never empty, falls back to a placeholder). */
  username: string;
  displayName: string;
  live: LiveData;
  assets: Asset[];
  /** Build time — drives dates, seasonal effects and daily rotating content. */
  now: Date;
}

/** Theme variants to emit: `auto` produces both, wrapped in <picture>. */
export function variants(style: StyleSettings): ThemeVariant[] {
  return style.themeMode === 'auto' ? ['light', 'dark'] : [style.themeMode];
}

export const cardStyle = (style: StyleSettings, palette: Palette): CardStyle => ({
  palette,
  radius: style.radius,
  animations: style.animations,
});

/** Display width for an image of `native` px at the given block size. */
export function sizeWidth(size: Size, native: number): number | string | undefined {
  if (size === 'sm') return Math.round(native * 0.72);
  if (size === 'lg') return '100%';
  return native;
}

interface ImageOptions {
  alt: string;
  width?: number | string;
  href?: string;
}

function emit(urls: string[], o: ImageOptions): string {
  const tag =
    urls.length === 2 && urls[0] !== urls[1]
      ? picture(urls[0], urls[1], o.alt, o.width)
      : img({ src: urls[0], alt: o.alt, width: o.width });
  return link(o.href, tag);
}

/** External image whose URL depends on the palette (badges, service cards). */
export function themedImage(
  ctx: RenderContext,
  o: ImageOptions & { src: (palette: Palette, variant: ThemeVariant) => string },
): string {
  const urls = variants(ctx.style).map((v) => o.src(ctx.style.palettes[v], v));
  return emit(urls, o);
}

/** Generated SVG written to the assets folder and referenced by relative path. */
export function svgAsset(
  ctx: RenderContext,
  o: ImageOptions & { name: string; render: (style: CardStyle, variant: ThemeVariant) => string },
): string {
  const vs = variants(ctx.style);
  const contents = vs.map((v) => o.render(cardStyle(ctx.style, ctx.style.palettes[v]), v));
  const single = contents.length === 1 || contents[0] === contents[1];
  const dir = ctx.doc.assetsDir;
  const paths = single ? [`${dir}/${o.name}.svg`] : vs.map((v) => `${dir}/${o.name}-${v}.svg`);
  paths.forEach((path, i) => {
    if (!ctx.assets.some((a) => a.path === path)) ctx.assets.push({ path, content: contents[i] });
  });
  return emit(paths, o);
}

/** Binary GIF written to the assets folder (light/dark variants in auto mode). */
export function gifAsset(
  ctx: RenderContext,
  o: ImageOptions & { name: string; render: (palette: Palette, variant: ThemeVariant) => Uint8Array },
): string {
  const vs = variants(ctx.style);
  const samePalette = vs.length === 2 && JSON.stringify(ctx.style.palettes.light) === JSON.stringify(ctx.style.palettes.dark);
  const used = samePalette ? [vs[0]] : vs;
  const dir = ctx.doc.assetsDir;
  const paths = used.length === 1 ? [`${dir}/${o.name}.gif`] : used.map((v) => `${dir}/${o.name}-${v}.gif`);
  paths.forEach((path, i) => {
    if (!ctx.assets.some((a) => a.path === path)) ctx.assets.push({ path, content: o.render(ctx.style.palettes[used[i]], used[i]) });
  });
  return emit(paths, o);
}

/** A card: generated SVG or service image depending on `style.cardMode`. */
export function card(
  ctx: RenderContext,
  o: ImageOptions & {
    name: string;
    svg: (style: CardStyle, variant: ThemeVariant) => string;
    service?: (palette: Palette, variant: ThemeVariant) => string;
  },
): string {
  if (ctx.style.cardMode === 'service' && o.service) return themedImage(ctx, { ...o, src: o.service });
  return svgAsset(ctx, { ...o, render: o.svg });
}

export const assetName = (block: Block, kind: string) => `${kind}-${block.id}`;

export const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);
export const num = (v: unknown, fallback: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
export const bool = (v: unknown, fallback = false): boolean => (typeof v === 'boolean' ? v : fallback);
export const list = <T = Record<string, unknown>>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
