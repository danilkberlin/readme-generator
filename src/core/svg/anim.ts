/**
 * Animation toolkit for generated SVGs. Everything is CSS keyframes or SMIL,
 * which keep working when GitHub serves the SVG through an <img> tag.
 */
import { seeded } from '../random';
import { escapeXml, FONT } from './common';

export const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";
export const MONO_CHAR = 0.6;

/** Respect the viewer's OS setting. */
export const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; } }';

export const fmtNumber = (n: number) => Math.round(n).toLocaleString('en-US');

export function glowFilter(id: string, std = 3): string {
  return `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${std}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
}

/** Floating particles (stars, bubbles, snow…) drifting upward or downward forever. */
export function particles(o: {
  seed: string;
  count: number;
  width: number;
  height: number;
  color: string;
  direction?: 'up' | 'down';
  minR?: number;
  maxR?: number;
  glyph?: string;
}): string {
  const rand = seeded(o.seed);
  const items: string[] = [];
  const dir = o.direction ?? 'up';
  for (let i = 0; i < o.count; i++) {
    const x = rand() * o.width;
    const r = (o.minR ?? 1) + rand() * ((o.maxR ?? 3) - (o.minR ?? 1));
    const dur = 6 + rand() * 10;
    const begin = -rand() * dur;
    const drift = (rand() - 0.5) * 60;
    const from = dir === 'up' ? o.height + 10 : -10;
    const to = dir === 'up' ? -10 : o.height + 10;
    const opacity = 0.25 + rand() * 0.6;
    const shape = o.glyph
      ? `<text font-size="${(r * 5).toFixed(1)}" text-anchor="middle" opacity="${opacity.toFixed(2)}">${escapeXml(o.glyph)}</text>`
      : `<circle r="${r.toFixed(2)}" fill="${o.color}" opacity="${opacity.toFixed(2)}"/>`;
    items.push(
      `<g>${shape}<animateTransform attributeName="transform" type="translate" values="${x.toFixed(1)} ${from};${(x + drift).toFixed(1)} ${to}" dur="${dur.toFixed(2)}s" begin="${begin.toFixed(2)}s" repeatCount="indefinite"/></g>`,
    );
  }
  return `<g class="particles">${items.join('')}</g>`;
}

/**
 * Odometer: every digit rolls from 0 (one full extra turn) to its value.
 * Returns markup plus the CSS it needs; `id` must be unique within the SVG.
 */
export function odometer(o: {
  id: string;
  value: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  weight?: number;
  delay?: number;
  anchor?: 'start' | 'middle' | 'end';
  font?: string;
}): { svg: string; css: string } {
  const fs = o.fontSize;
  const cw = fs * 0.62;
  const lh = Math.round(fs * 1.45);
  const chars = [...o.value];
  const widths = chars.map((ch) => (/\d/.test(ch) ? cw : cw * 0.45));
  const width = widths.reduce((a, b) => a + b, 0);
  const x0 = o.anchor === 'middle' ? o.x - width / 2 : o.anchor === 'end' ? o.x - width : o.x;
  const offsets = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
  const css: string[] = [];
  // Font on each <text>: a card-level `text{font-family}` rule would override an inherited group style.
  const tstyle = `font:${o.weight ?? 700} ${fs}px ${o.font ?? FONT}`;
  const cols = chars
    .map((ch, i) => {
      const cx = x0 + offsets[i] + widths[i] / 2;
      if (!/\d/.test(ch)) {
        return `<text x="${cx.toFixed(1)}" y="${o.y}" text-anchor="middle" style="${tstyle}">${escapeXml(ch)}</text>`;
      }
      const d = Number(ch);
      const target = 10 + d;
      const name = `${o.id}d${i}`;
      const delay = (o.delay ?? 0) + i * 90;
      css.push(
        `@keyframes ${name}{from{transform:translateY(0)}to{transform:translateY(-${target * lh}px)}} .${name}{animation:${name} 1.8s cubic-bezier(.2,.8,.2,1) ${delay}ms both}`,
      );
      const strip = Array.from({ length: 20 }, (_, k) => `<text x="${cx.toFixed(1)}" y="${o.y + k * lh}" text-anchor="middle" style="${tstyle}">${k % 10}</text>`).join('');
      return `<g class="${name}">${strip}</g>`;
    })
    .join('');
  const svg = `<g clip-path="url(#${o.id}c)" fill="${o.color}" style="font:${o.weight ?? 700} ${fs}px ${o.font ?? FONT}">
    <clipPath id="${o.id}c"><rect x="${(x0 - 2).toFixed(1)}" y="${(o.y - fs * 0.92).toFixed(1)}" width="${(width + 4).toFixed(1)}" height="${(fs * 1.16).toFixed(1)}"/></clipPath>
    ${cols}
  </g>`;
  return { svg, css: css.join('\n') };
}

/**
 * Typewriter: types each line, holds, deletes it and moves to the next — forever.
 * Uses a monospace font so the reveal width is exact.
 */
export function typewriter(o: {
  id: string;
  lines: string[];
  x: number;
  y: number;
  fontSize: number;
  color: string;
  caretColor?: string;
  anchor?: 'start' | 'middle';
  charMs?: number;
  holdMs?: number;
  /** `block` draws a terminal-style block caret instead of a thin bar. */
  caret?: 'bar' | 'block';
}): { svg: string; css: string } {
  const lines = o.lines.length ? o.lines : [' '];
  const caretW = o.caret === 'block' ? o.fontSize * 0.55 : Math.max(2, o.fontSize * 0.09);
  const cw = o.fontSize * MONO_CHAR;
  const charMs = o.charMs ?? 70;
  const hold = o.holdMs ?? 1600;
  const slots = lines.map((l) => [...l].length * charMs * 2 + hold + 300);
  const total = slots.reduce((a, b) => a + b, 0);
  const css: string[] = [];
  let start = 0;
  const parts = lines.map((line, i) => {
    const n = [...line].length;
    const w = n * cw;
    const x0 = o.anchor === 'middle' ? o.x - w / 2 : o.x;
    const p = (ms: number) => ((ms / total) * 100).toFixed(3);
    const tType = start + n * charMs;
    const tHold = tType + hold;
    const tDel = tHold + n * charMs;
    const name = `${o.id}l${i}`;
    // steps() keeps the reveal character-by-character.
    css.push(`@keyframes ${name}{0%,${p(start)}%{transform:scaleX(0)}${p(tType)}%,${p(tHold)}%{transform:scaleX(1)}${p(tDel)}%,100%{transform:scaleX(0)}}
      @keyframes ${name}k{0%,${p(start)}%{transform:translateX(0)}${p(tType)}%,${p(tHold)}%{transform:translateX(${w.toFixed(1)}px)}${p(tDel)}%,100%{transform:translateX(0)}}
      @keyframes ${name}v{0%,${p(start)}%{opacity:0}${p(start + 1)}%,${p(tDel)}%{opacity:1}${p(tDel + 1)}%,100%{opacity:0}}
      .${name}r{transform-box:fill-box;transform-origin:0 0;transform:scaleX(0);animation:${name} ${total}ms steps(${Math.max(1, n)},end) infinite}
      .${name}k{animation:${name}k ${total}ms steps(${Math.max(1, n)},end) infinite,${name}v ${total}ms linear infinite}
      .${name}g{animation:${name}v ${total}ms linear infinite}`);
    start += slots[i];
    return `<g class="${name}g"><clipPath id="${name}c"><rect class="${name}r" x="${x0.toFixed(1)}" y="${o.y - o.fontSize}" height="${o.fontSize * 1.4}" width="${Math.max(1, w).toFixed(1)}"/></clipPath>
      <text x="${x0.toFixed(1)}" y="${o.y}" clip-path="url(#${name}c)" fill="${o.color}" style="font:500 ${o.fontSize}px ${MONO}" xml:space="preserve">${escapeXml(line)}</text>
      <rect class="${name}k" x="${(x0 + (o.caret === 'block' ? 3 : 1)).toFixed(1)}" y="${o.y - o.fontSize * 0.85}" width="${caretW.toFixed(1)}" height="${o.fontSize * 1.05}" fill="${o.caretColor ?? o.color}"><animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/></rect></g>`;
  });
  return { svg: parts.join(''), css: css.join('\n') };
}

/** Diagonal light sweep across a shape (use as an overlay clipped to the shape). */
export function shineGradient(id: string, durS = 3.5, delayS = 0): string {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.45" stop-color="#fff" stop-opacity="0"/>
    <stop offset="0.5" stop-color="#fff" stop-opacity="0.55"/><stop offset="0.55" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    <animateTransform attributeName="gradientTransform" type="translate" values="-1 0;1 0;1 0" keyTimes="0;0.4;1" dur="${durS}s" begin="${delayS}s" repeatCount="indefinite"/>
  </linearGradient>`;
}

/** Animated gradient that slides across text or shapes. */
export function flowingGradient(id: string, colors: string[], durS = 6): string {
  const stops = [...colors, colors[0]]
    .map((c, i, all) => `<stop offset="${(i / (all.length - 1)).toFixed(3)}" stop-color="${c}"/>`)
    .join('');
  return `<linearGradient id="${id}" x1="0" y1="0" x2="2" y2="0" gradientUnits="objectBoundingBox" spreadMethod="repeat">${stops}
    <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="-1 0" dur="${durS}s" repeatCount="indefinite"/>
  </linearGradient>`;
}

/** Standalone SVG document wrapper. */
/** A flowing gradient when animations are on, the same colours standing still otherwise. */
export function paletteGradient(id: string, colors: string[], animated: boolean, durS = 6): string {
  if (animated) return flowingGradient(id, colors, durS);
  const stops = colors.map((c, i) => `<stop offset="${(i / Math.max(1, colors.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join('');
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${stops}</linearGradient>`;
}

export function svgDoc(o: { width: number; height: number; label: string; css?: string; defs?: string; body: string }): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${o.width}" height="${o.height}" viewBox="0 0 ${o.width} ${o.height}" role="img" aria-label="${escapeXml(o.label)}">
  <title>${escapeXml(o.label)}</title>
  ${o.defs ? `<defs>${o.defs}</defs>` : ''}
  <style>text{font-family:${FONT}}${o.css ?? ''}\n${REDUCED_MOTION}</style>
  ${o.body}
</svg>`;
}
