/**
 * "Command deck" visual language: dark dotted surfaces, a pulsing status label,
 * monospace type and a single hot accent. Shared by every deck widget.
 */
import { mix } from '../color';
import { MONO, REDUCED_MOTION } from './anim';
import { type CardStyle, escapeXml, FONT } from './common';

export const DECK_W = 900;

export interface DeckColors {
  surface: string;
  raised: string;
  border: string;
  text: string;
  muted: string;
  faint: string;
  accent: string;
  accent2: string;
}

export function deckColors(s: CardStyle): DeckColors {
  const { palette: p } = s;
  return {
    surface: p.background,
    raised: mix(p.background, p.text, 0.055),
    border: mix(p.background, p.text, 0.12),
    text: p.text,
    muted: mix(p.text, p.background, 0.42),
    faint: mix(p.text, p.background, 0.62),
    accent: p.primary,
    accent2: p.accent,
  };
}

/** `● LABEL · SUB` status label with a pulsing dot. */
export function deckLabel(x: number, y: number, label: string, c: DeckColors, sub?: string): string {
  return `<g>
    <circle cx="${x + 4}" cy="${y - 4}" r="4" fill="${c.accent}"/>
    <circle cx="${x + 4}" cy="${y - 4}" r="4" fill="none" stroke="${c.accent}" stroke-width="1.2"><animate attributeName="r" values="4;9" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="1.8s" repeatCount="indefinite"/></circle>
    <text x="${x + 16}" y="${y}" fill="${c.muted}" style="font:700 11px ${MONO};letter-spacing:.2em">${escapeXml(label.toUpperCase())}${sub ? `<tspan fill="${c.faint}"> · ${escapeXml(sub.toUpperCase())}</tspan>` : ''}</text>
  </g>`;
}

export interface DeckFrameOptions {
  width?: number;
  height: number;
  style: CardStyle;
  label: string;
  title: string;
  sub?: string;
  /** Extra markup at the top right of the card (already positioned). */
  right?: string;
  body: string;
  css?: string;
  defs?: string;
  /** Radial glow position, e.g. behind an emblem. */
  glow?: { x: number; y: number; r: number; opacity?: number };
}

/** A deck card as a standalone SVG document. */
export function deckFrame(o: DeckFrameOptions): string {
  const w = o.width ?? DECK_W;
  const h = o.height;
  const c = deckColors(o.style);
  const r = Math.min(Math.max(o.style.radius, 10), 22);
  const glow = o.glow
    ? `<circle cx="${o.glow.x}" cy="${o.glow.y}" r="${o.glow.r}" fill="url(#dk-glow)" opacity="${o.glow.opacity ?? 1}"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeXml(o.title)}">
  <title>${escapeXml(o.title)}</title>
  <defs>
    <pattern id="dk-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="${c.text}" opacity=".07"/></pattern>
    <radialGradient id="dk-glow"><stop offset="0" stop-color="${c.accent}" stop-opacity=".38"/><stop offset=".6" stop-color="${c.accent}" stop-opacity=".08"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></radialGradient>
    <clipPath id="dk-card"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>
    ${o.defs ?? ''}
  </defs>
  <style>text{font-family:${FONT}}.mono{font-family:${MONO}}${o.css ?? ''}
  ${REDUCED_MOTION}</style>
  <g clip-path="url(#dk-card)">
    <rect width="${w}" height="${h}" fill="${c.surface}"/>
    ${glow}
    <rect width="${w}" height="${h}" fill="url(#dk-dots)"/>
    ${o.label ? deckLabel(26, 36, o.label, c, o.sub) : ''}
    ${o.right ?? ''}
    ${o.body}
  </g>
  <rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${r}" fill="none" stroke="${c.border}"/>
</svg>`;
}

/** Small raised tile inside a deck card. */
export function deckTile(x: number, y: number, w: number, h: number, c: DeckColors): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c.raised}" stroke="${mix(c.border, c.surface, 0.3)}"/>`;
}
