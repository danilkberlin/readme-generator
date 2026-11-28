/** Animated hero banners, seasonal overlays and the footer. */
import { contrastRatio, mix } from '../color';
import { seeded } from '../random';
import type { Align } from '../types';
import { flowingGradient, glowFilter, MONO, particles, svgDoc, typewriter } from './anim';
import { type CardStyle, escapeXml, truncate } from './common';

export type HeroShape = 'aurora' | 'particles' | 'glitch' | 'typewriter' | 'matrix' | 'deck';

export interface HeroOptions {
  shape: HeroShape;
  greeting: string;
  name: string;
  subtitle: string;
  typingLines: string[];
  align: Align;
  seed: string;
  /** Extra SVG markup drawn on top (seasonal effects). */
  overlay?: string;
}

const W = 1200;
const H = 280;

/** A deep, theme-tinted backdrop that keeps white text readable. */
function backdrop(style: CardStyle): { bg: string; fg: string; sub: string } {
  const { palette } = style;
  const darkBase = contrastRatio('#ffffff', palette.background) > 7 ? palette.background : mix(palette.primary, '#05060a', 0.82);
  return { bg: darkBase, fg: '#ffffff', sub: mix('#ffffff', palette.primary, 0.25) };
}

export function heroSvg(o: HeroOptions, style: CardStyle): string {
  const { palette, radius } = style;
  const { bg, fg, sub } = backdrop(style);
  const x = o.align === 'left' ? 80 : o.align === 'right' ? W - 80 : W / 2;
  const anchor = o.align === 'left' ? 'start' : o.align === 'right' ? 'end' : 'middle';
  const name = escapeXml(truncate(o.name, 30));
  const rand = seeded(o.seed);
  let defs = flowingGradient('ng', [palette.primary, palette.accent, '#ffffff', palette.primary], 6) + glowFilter('glow', 4);
  let css = `.in{animation:in .9s cubic-bezier(.2,.8,.2,1) both}@keyframes in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`;
  let layer = '';
  let title = `<text x="${x}" y="152" text-anchor="${anchor}" fill="url(#ng)" filter="url(#glow)" class="in" style="font-size:66px;font-weight:900;animation-delay:.15s">${name}</text>`;
  let subtitle = `<text x="${x}" y="200" text-anchor="${anchor}" fill="${sub}" class="in" style="font-size:24px;font-weight:500;animation-delay:.35s">${escapeXml(truncate(o.subtitle, 70))}</text>`;

  switch (o.shape) {
    case 'aurora': {
      defs += `<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="55"/></filter>`;
      const blobs = [palette.primary, palette.accent, mix(palette.primary, palette.accent, 0.5), mix(palette.accent, '#ffffff', 0.3)]
        .map((c, i) => {
          const bx = 150 + i * 300;
          const by = 80 + (i % 2) * 120;
          const dx = 160 + rand() * 120;
          const dur = 14 + i * 4;
          return `<ellipse cx="${bx}" cy="${by}" rx="${230 + i * 20}" ry="${120 + i * 10}" fill="${c}" opacity=".75">
          <animateTransform attributeName="transform" type="translate" values="0 0;${dx} ${i % 2 ? -40 : 40};${-dx / 2} 20;0 0" dur="${dur}s" repeatCount="indefinite"/></ellipse>`;
        })
        .join('');
      layer = `<g filter="url(#blur)">${blobs}</g><rect width="${W}" height="${H}" fill="${bg}" opacity=".35"/>`;
      break;
    }
    case 'particles': {
      const stars = Array.from({ length: 70 }, () => {
        const sx = rand() * W;
        const sy = rand() * H;
        const r = 0.6 + rand() * 1.6;
        const d = 2 + rand() * 4;
        return `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${r.toFixed(1)}" fill="#fff"><animate attributeName="opacity" values=".2;1;.2" dur="${d.toFixed(1)}s" begin="${(-rand() * d).toFixed(1)}s" repeatCount="indefinite"/></circle>`;
      }).join('');
      const shooting = [0, 1]
        .map(
          (i) => `<g opacity="0"><line x1="0" y1="0" x2="-90" y2="-30" stroke="url(#trail)" stroke-width="2.5" stroke-linecap="round"/>
          <animateMotion path="M${300 + i * 500} ${-20} L${700 + i * 500} ${150}" dur="1.4s" begin="${2 + i * 3.5}s;${2 + i * 3.5 + 7}s" fill="freeze"/>
          <animate attributeName="opacity" values="0;1;1;0" dur="1.4s" begin="${2 + i * 3.5}s;${2 + i * 3.5 + 7}s"/></g>`,
        )
        .join('');
      defs += `<linearGradient id="trail" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>`;
      layer = `${stars}${particles({ seed: o.seed, count: 26, width: W, height: H, color: palette.accent, minR: 1.5, maxR: 4 })}${shooting}`;
      break;
    }
    case 'glitch': {
      defs += `<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" opacity=".06"/></pattern>`;
      title = `<g style="font-size:70px;font-weight:900" text-anchor="${anchor}">
        <text x="${x}" y="152" fill="${palette.accent}" class="g1">${name}</text>
        <text x="${x}" y="152" fill="${palette.primary}" class="g2">${name}</text>
        <text x="${x}" y="152" fill="${fg}" class="g3">${name}</text></g>`;
      css += `.g1{animation:g1 2.4s steps(1) infinite;opacity:.85}.g2{animation:g2 3s steps(1) infinite;opacity:.85}.g3{animation:g3 4s steps(1) infinite}
        @keyframes g1{0%,82%,100%{transform:none}84%{transform:translate(-6px,2px)}86%{transform:translate(5px,-2px)}88%{transform:translate(-3px,0)}}
        @keyframes g2{0%,76%,100%{transform:none}78%{transform:translate(6px,1px)}80%{transform:translate(-5px,0)}82%{transform:translate(3px,-2px)}}
        @keyframes g3{0%,90%,100%{transform:none}92%{transform:skewX(8deg)}94%{transform:skewX(-6deg)}}
        .scan{animation:scan 6s linear infinite}@keyframes scan{from{transform:translateY(0)}to{transform:translateY(${H}px)}}`;
      layer = `<rect width="${W}" height="${H}" fill="url(#scan)"/><rect class="scan" y="-60" width="${W}" height="60" fill="${palette.primary}" opacity=".08"/>`;
      break;
    }
    case 'typewriter': {
      const tw = typewriter({ id: 'tw', lines: o.typingLines.length ? o.typingLines : [o.subtitle || 'Hello, world!'], x: anchor === 'start' ? x : x, y: 206, fontSize: 26, color: fg, caretColor: palette.accent, anchor: anchor === 'middle' ? 'middle' : 'start' });
      css += tw.css;
      subtitle = tw.svg;
      layer = `${particles({ seed: o.seed, count: 18, width: W, height: H, color: palette.primary, minR: 1, maxR: 2.5 })}
        <g opacity=".12" style="font:600 15px ${MONO}" fill="${palette.primary}">${Array.from({ length: 6 }, (_, i) => `<text x="${20 + i * 200}" y="${40 + (i % 3) * 90}">${escapeXml(['const dev = {}', 'git push', 'npm run build', '</>', 'fn main()', 'SELECT *'][i])}</text>`).join('')}</g>`;
      break;
    }
    case 'matrix': {
      const chars = 'アイウエオカキクケコサシスセソ01<>{}[]=+*#$%&';
      const cols = 42;
      const columns = Array.from({ length: cols }, (_, i) => {
        const len = 8 + Math.floor(rand() * 10);
        const text = Array.from({ length: len }, () => chars[Math.floor(rand() * chars.length)]);
        const dur = 4 + rand() * 6;
        const cx = 14 + i * (W / cols);
        return `<g class="mc" style="animation-duration:${dur.toFixed(1)}s;animation-delay:${(-rand() * dur).toFixed(1)}s">${text
          .map((ch, k) => `<text x="${cx.toFixed(1)}" y="${k * 18}" fill="${k === len - 1 ? '#ffffff' : palette.primary}" opacity="${((k + 1) / len).toFixed(2)}">${escapeXml(ch)}</text>`)
          .join('')}</g>`;
      }).join('');
      css += `.mc{animation:mc linear infinite;font:600 15px ${MONO}}@keyframes mc{from{transform:translateY(-${20 * 18}px)}to{transform:translateY(${H + 40}px)}}`;
      layer = `<g opacity=".55">${columns}</g><rect x="${anchor === 'middle' ? W / 2 - 360 : anchor === 'start' ? 40 : W - 760}" y="80" width="720" height="150" rx="16" fill="${bg}" opacity=".78"/>`;
      break;
    }
  }

  const greeting = `<text x="${x}" y="92" text-anchor="${anchor}" fill="${sub}" class="in" style="font-size:24px;font-weight:600">${escapeXml(o.greeting)}</text>`;
  return svgDoc({
    width: W,
    height: H,
    label: `${o.greeting} ${o.name}`.trim(),
    defs: `${defs}<clipPath id="card"><rect width="${W}" height="${H}" rx="${Math.max(8, radius * 2)}"/></clipPath>`,
    css,
    body: `<g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="${bg}"/>
    ${layer}
    ${greeting}
    ${title}
    ${subtitle}
    ${o.overlay ?? ''}
  </g>`,
  });
}

/* ------------------------------------------------------------------------- */
/* Seasonal overlays (picked from the build date, so nightly runs change them) */
/* ------------------------------------------------------------------------- */

export interface Season {
  id: 'winter' | 'halloween' | 'valentine' | 'anniversary';
  label: string;
}

export function currentSeason(now: Date, createdAt?: string): Season | null {
  const m = now.getUTCMonth() + 1;
  const d = now.getUTCDate();
  if (createdAt) {
    const c = new Date(createdAt);
    if (!Number.isNaN(c.getTime()) && c.getUTCMonth() + 1 === m && Math.abs(c.getUTCDate() - d) <= 1 && c.getUTCFullYear() < now.getUTCFullYear()) {
      return { id: 'anniversary', label: `${now.getUTCFullYear() - c.getUTCFullYear()} years on GitHub` };
    }
  }
  if ((m === 12 && d >= 1) || (m === 1 && d <= 6)) return { id: 'winter', label: 'Happy holidays' };
  if (m === 10 && d >= 15) return { id: 'halloween', label: 'Spooky season' };
  if (m === 2 && d >= 10 && d <= 14) return { id: 'valentine', label: 'Made with love' };
  return null;
}

export function seasonalOverlay(season: Season | null, width: number, height: number, seed: string): string {
  if (!season) return '';
  const common = { seed: `${seed}:${season.id}`, width, height };
  switch (season.id) {
    case 'winter':
      return particles({ ...common, count: 40, color: '#ffffff', direction: 'down', minR: 1.2, maxR: 3.2 }) + particles({ ...common, seed: `${seed}:flakes`, count: 10, color: '#fff', direction: 'down', minR: 2, maxR: 3.4, glyph: '❄' });
    case 'halloween':
      return particles({ ...common, count: 9, color: '#f97316', direction: 'up', minR: 3, maxR: 5, glyph: '🎃' }) + particles({ ...common, seed: `${seed}:bats`, count: 7, color: '#000', direction: 'up', minR: 2.5, maxR: 4, glyph: '🦇' });
    case 'valentine':
      return particles({ ...common, count: 14, color: '#ff4d8d', direction: 'up', minR: 2.5, maxR: 4.5, glyph: '❤' });
    case 'anniversary':
      return particles({ ...common, count: 14, color: '#ffd166', direction: 'down', minR: 2.5, maxR: 4.5, glyph: '🎉' }) + particles({ ...common, seed: `${seed}:conf`, count: 40, color: '#ffd166', direction: 'down', minR: 1.5, maxR: 3 });
  }
}

/* ------------------------------------------------------------------------- */
/* Footer                                                                     */
/* ------------------------------------------------------------------------- */

export function footerSvg(o: { text: string; updated?: string; overlay?: string }, style: CardStyle): string {
  const { palette } = style;
  const FH = 210;
  // Wider than the card so the horizontal drift never exposes an edge.
  const wave = (shift: number) => {
    let d = `M-150 ${110 + shift}`;
    for (let x = -150; x < W + 150; x += 300) d += ` C${x + 75} ${70 + shift} ${x + 150} ${70 + shift} ${x + 150} ${110 + shift} S${x + 225} ${150 + shift} ${x + 300} ${110 + shift}`;
    return `${d} V${FH} H-150 Z`;
  };
  return svgDoc({
    width: W,
    height: FH,
    label: o.text,
    defs: `<linearGradient id="fg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${palette.primary}"/><stop offset="1" stop-color="${palette.accent}"/></linearGradient>`,
    css: `.w1{animation:w 9s ease-in-out infinite}.w2{animation:w 13s ease-in-out infinite reverse}@keyframes w{0%,100%{transform:translateX(0)}50%{transform:translateX(-120px)}}
      .in{animation:in 1s ease-out both}@keyframes in{from{opacity:0}to{opacity:1}}`,
    body: `<g>
    <path class="w2" d="${wave(-12)}" fill="url(#fg)" opacity=".35"/>
    <path class="w1" d="${wave(0)}" fill="url(#fg)"/>
    <text x="${W / 2}" y="166" text-anchor="middle" fill="#ffffff" class="in" style="font-size:28px;font-weight:800">${escapeXml(o.text)}</text>
    ${o.updated ? `<text x="${W / 2}" y="194" text-anchor="middle" fill="#ffffff" opacity=".85" class="in" style="font-size:14px;animation-delay:.3s">${escapeXml(o.updated)}</text>` : ''}
    ${o.overlay ?? ''}
  </g>`,
  });
}
