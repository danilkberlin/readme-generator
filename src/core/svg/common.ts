/** Shared building blocks for generated SVG cards. GitHub strips CSS from READMEs,
 *  so all styling (palette, fonts, animations) lives inside these SVG files. */
import { mix } from '../color';
import type { Palette } from '../types';

export const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

export interface CardStyle {
  palette: Palette;
  radius: number;
  animations: boolean;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    // Strip characters that are invalid in XML 1.0.
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
}

/** Rough text width estimate (no font metrics available at generation time). */
export const textWidth = (text: string, fontSize: number) => [...text].length * fontSize * 0.56;

export function truncate(text: string, maxChars: number): string {
  const chars = [...text];
  return chars.length > maxChars ? `${chars.slice(0, Math.max(1, maxChars - 1)).join('')}…` : text;
}

/** Greedy word wrap by character count. */
export function wrap(text: string, maxChars: number, maxLines = Infinity): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if ([...candidate].length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = truncate(`${kept[maxLines - 1]} ${lines[maxLines]}`, maxChars);
    return kept;
  }
  return lines;
}

export const fmt = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}m` : n >= 10_000 ? `${(n / 1000).toFixed(1)}k` : n.toLocaleString('en-US');

export function baseCss(style: CardStyle): string {
  const { palette } = style;
  return `
    .title { font: 600 18px ${FONT}; fill: ${palette.primary}; }
    .text { font: 400 14px ${FONT}; fill: ${palette.text}; }
    .muted { font: 400 12px ${FONT}; fill: ${mix(palette.text, palette.background, 0.35)}; }
    .bold { font-weight: 700; }
    .accent { fill: ${palette.accent}; }
    ${
      style.animations
        ? `.fade { opacity: 0; animation: fadeIn .6s ease-out forwards; }
    .grow { transform-box: fill-box; transform-origin: left; transform: scaleX(0); animation: grow .9s ease-out forwards; }
    @keyframes fadeIn { to { opacity: 1; } }
    @keyframes grow { to { transform: scaleX(1); } }
    @media (prefers-reduced-motion: reduce) { .fade, .grow { animation: none; opacity: 1; transform: none; } }`
        : ''
    }`;
}

/** Inline animation delay, only when animations are enabled. */
export const delay = (style: CardStyle, ms: number) => (style.animations ? ` style="animation-delay:${ms}ms"` : '');
export const fadeClass = (style: CardStyle) => (style.animations ? ' fade' : '');
export const growClass = (style: CardStyle) => (style.animations ? ' grow' : '');

export interface FrameOptions {
  width: number;
  height: number;
  style: CardStyle;
  title?: string;
  body: string;
  extraCss?: string;
  label: string;
}

/** A rounded card with background, subtle border and optional title. */
export function frame({ width, height, style, title, body, extraCss = '', label }: FrameOptions): string {
  const { palette, radius } = style;
  const border = mix(palette.background, palette.text, 0.14);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(label)}">
  <title>${escapeXml(label)}</title>
  <style>${baseCss(style)}${extraCss}</style>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${radius}" fill="${palette.background}" stroke="${border}" />
  ${title ? `<text x="25" y="35" class="title${fadeClass(style)}">${escapeXml(title)}</text>` : ''}
  ${body}
</svg>`;
}

/** 16×16 icons drawn with basic shapes (rendered in the accent color). */
export const ICONS = {
  star: '<path d="M8 .9l2.2 4.5 4.9.7-3.6 3.5.9 4.9L8 12.2l-4.4 2.3.9-4.9L.9 6.1l4.9-.7z"/>',
  commit:
    '<circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M0 7.1h4.6v1.8H0zM11.4 7.1H16v1.8h-4.6z"/>',
  pr: '<circle cx="4" cy="3" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="4" cy="13" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="13" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.2 5h1.6v6H3.2zM11.2 6.5h1.6V11h-1.6z"/><path d="M8 3h2.5A1.5 1.5 0 0 1 12 4.5V7h-1.6V4.6H8z"/>',
  issue: '<circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="8" r="1.6"/>',
  repo: '<path d="M3 1.5h9.5v11H4.5a1.5 1.5 0 0 0 0 3H12.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 1.5v12.5" stroke="currentColor" stroke-width="1.6"/>',
  people:
    '<circle cx="5.5" cy="5" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M1 14c0-2.6 2-4.4 4.5-4.4S10 11.4 10 14" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="11.5" cy="4.5" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M12 8.6c1.8.3 3 1.8 3 3.9" fill="none" stroke="currentColor" stroke-width="1.4"/>',
  fork: '<circle cx="4" cy="3" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="3" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="13" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 5v1.5c0 1 .8 1.8 1.8 1.8h4.4c1 0 1.8-.8 1.8-1.8V5M8 8.3V11" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  music: '<path d="M6 2.5l8-1.8v10.3a2.3 2.3 0 1 1-1.6-2.2V4.4L7.6 5.5v7.2A2.3 2.3 0 1 1 6 10.5z"/>',
  clock: '<circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.2 4h1.6v4.2l2.6 1.6-.8 1.3-3.4-2z"/>',
} as const;

export function icon(name: keyof typeof ICONS, x: number, y: number, color: string): string {
  return `<g transform="translate(${x} ${y})" fill="${color}" color="${color}">${ICONS[name]}</g>`;
}
