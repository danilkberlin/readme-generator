/** Small helpers for emitting GitHub-safe HTML inside Markdown. */
import type { Align } from '../types';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SAFE_SCHEME = /^(https?|mailto):/i;
const HAS_SCHEME = /^[a-z][a-z\d+.-]*:/i;

/**
 * Only web, mail and relative links survive: `javascript:`, `data:` and other schemes coming from
 * untrusted data (feeds, APIs, configs) are dropped. Control characters and spaces that browsers
 * ignore inside a scheme (`java\tscript:`) are taken into account.
 */
export function safeUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  const squashed = trimmed.replace(/[\u0000-\u0020]/g, '');
  if ((HAS_SCHEME.test(trimmed) || HAS_SCHEME.test(squashed)) && !SAFE_SCHEME.test(squashed)) return undefined;
  return trimmed || undefined;
}

const MD_URL_CHARS: Record<string, string> = { '(': '%28', ')': '%29', '<': '%3C', '>': '%3E' };

/** A URL that is safe and well-formed as a Markdown link destination (unsafe ones become `#`). */
export const mdUrl = (url: string | undefined) => (safeUrl(url) ?? '#').replace(/[()<>]|\s/g, (c) => MD_URL_CHARS[c] ?? '%20');

/** Escapes text placed inside a Markdown link label. */
export const escapeMdLabel = (value: string) => value.replace(/([\\[\]])/g, '\\$1');

/** Builds a query string, skipping empty values. */
export function qs(params: Record<string, string | number | boolean | undefined | null>): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  }
  return parts.join('&');
}

export interface ImgOptions {
  src: string;
  alt: string;
  width?: string | number;
  height?: string | number;
}

export function img({ src, alt, width, height }: ImgOptions): string {
  const attrs = [`src="${escapeHtml(safeUrl(src) ?? '')}"`, `alt="${escapeHtml(alt)}"`];
  if (width !== undefined) attrs.push(`width="${escapeHtml(String(width))}"`);
  if (height !== undefined) attrs.push(`height="${escapeHtml(String(height))}"`);
  return `<img ${attrs.join(' ')} />`;
}

export const link = (href: string | undefined, inner: string) => {
  const safe = safeUrl(href);
  return safe ? `<a href="${escapeHtml(safe)}">${inner}</a>` : inner;
};

/**
 * `<picture>` that switches with the viewer's GitHub theme. GitHub honours the
 * `prefers-color-scheme` media query on `<source>` elements.
 */
export function picture(light: string, dark: string, alt: string, width?: string | number): string {
  return [
    '<picture>',
    `  <source media="(prefers-color-scheme: dark)" srcset="${escapeHtml(dark)}" />`,
    `  <source media="(prefers-color-scheme: light)" srcset="${escapeHtml(light)}" />`,
    `  ${img({ src: light, alt, width })}`,
    '</picture>',
  ].join('\n');
}

/** Wraps Markdown in an aligned div. Blank lines keep Markdown parsing inside the HTML block. */
export function alignWrap(markdown: string, align: Align): string {
  if (align === 'left' || !markdown.trim()) return markdown;
  return `<div align="${align}">\n\n${markdown}\n\n</div>`;
}

export function heading(text: string, level = 3): string {
  const t = text.trim();
  return t ? `${'#'.repeat(level)} ${t}` : '';
}

/** Joins Markdown parts with blank lines, ignoring empty parts. */
export const joinBlocks = (...parts: (string | undefined | false | null)[]) =>
  parts.filter((p): p is string => typeof p === 'string' && p.trim() !== '').join('\n\n');
