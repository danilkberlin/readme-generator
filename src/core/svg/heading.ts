/** Animated section titles, so even headings are images in image-only mode. */
import { mix } from '../color';
import type { Align, HeadingEffect } from '../types';
import { flowingGradient, glowFilter, MONO, MONO_CHAR, svgDoc, typewriter } from './anim';
import { type CardStyle, escapeXml, FONT, textWidth } from './common';


export interface HeadingOptions {
  text: string;
  effect: HeadingEffect;
  align: Align;
  /** Draw a background pill (needed when the image is not theme-aware). */
  framed: boolean;
}

const W = 860;
const H = 64;
const FS = 30;

export function headingSvg(o: HeadingOptions, style: CardStyle): string {
  const { palette } = style;
  const mono = o.effect === 'typewriter' || o.effect === 'wave';
  const tw = mono ? [...o.text].length * FS * MONO_CHAR : textWidth(o.text, FS) * 1.02;
  const anchor = o.align === 'center' ? 'middle' : o.align === 'right' ? 'end' : 'start';
  const x = o.align === 'center' ? W / 2 : o.align === 'right' ? W - 16 : 16;
  const left = anchor === 'middle' ? x - tw / 2 : anchor === 'end' ? x - tw : x;
  const y = 40;
  const fg = palette.text;
  let defs = '';
  let css = '';
  let body = '';

  const underline = (color: string, delay = 300) =>
    `<rect class="ul" x="${left.toFixed(1)}" y="${y + 10}" width="${Math.max(20, tw).toFixed(1)}" height="4" rx="2" fill="${color}" style="animation-delay:${delay}ms"/>`;
  css += `.ul{transform-box:fill-box;transform-origin:${anchor === 'end' ? '100%' : anchor === 'middle' ? '50%' : '0'} 50%;animation:ul 1s cubic-bezier(.2,.8,.2,1) both}@keyframes ul{from{transform:scaleX(0)}to{transform:scaleX(1)}}`;

  switch (o.effect) {
    case 'gradient': {
      defs += flowingGradient('hg', [palette.primary, palette.accent, mix(palette.primary, palette.accent, 0.5)], 5);
      body = `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="url(#hg)" style="font:800 ${FS}px ${FONT}" class="in">${escapeXml(o.text)}</text>
        ${underline('url(#hg)')}
        <circle r="3.5" fill="#fff" opacity="0.9"><animateMotion dur="3s" repeatCount="indefinite" path="M${left.toFixed(1)} ${y + 12} H${(left + tw).toFixed(1)}"/></circle>`;
      css += `.in{animation:in .7s ease-out both}@keyframes in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`;
      break;
    }
    case 'glitch': {
      const t = escapeXml(o.text);
      body = `<g style="font:800 ${FS}px ${FONT}" text-anchor="${anchor}">
          <text x="${x}" y="${y}" fill="${palette.accent}" class="g1">${t}</text>
          <text x="${x}" y="${y}" fill="${palette.primary}" class="g2">${t}</text>
          <text x="${x}" y="${y}" fill="${fg}">${t}</text>
        </g>${underline(palette.primary)}`;
      css += `.g1{animation:g1 2.6s steps(1) infinite;opacity:.8}.g2{animation:g2 3.1s steps(1) infinite;opacity:.8}
        @keyframes g1{0%,86%,100%{transform:none}88%{transform:translate(-3px,1px)}90%{transform:translate(3px,-1px)}92%{transform:translate(-2px,0)}}
        @keyframes g2{0%,80%,100%{transform:none}82%{transform:translate(3px,1px)}84%{transform:translate(-3px,0)}86%{transform:translate(2px,-1px)}}`;
      break;
    }
    case 'neon': {
      defs += glowFilter('glow', 3.2);
      body = `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${palette.primary}" stroke="${palette.primary}" stroke-width="0.6" filter="url(#glow)" style="font:800 ${FS}px ${FONT}" class="fl">${escapeXml(o.text)}</text>
        <rect x="${left.toFixed(1)}" y="${y + 10}" width="${Math.max(20, tw).toFixed(1)}" height="3" rx="1.5" fill="${palette.accent}" filter="url(#glow)" class="ul"/>`;
      css += `.fl{animation:fl 4s linear infinite}@keyframes fl{0%,18%,22%,25%,53%,57%,100%{opacity:1}20%,24%,55%{opacity:.35}}`;
      break;
    }
    case 'typewriter': {
      const prompt = '❯ ';
      const tws = typewriter({ id: 'tw', lines: [o.text], x: anchor === 'middle' ? x + FS * 0.6 : left + FS * 1.2, y, fontSize: FS * 0.86, color: fg, caretColor: palette.accent, anchor: anchor === 'middle' ? 'middle' : 'start', holdMs: 7000, charMs: 80 });
      body = `<text x="${anchor === 'middle' ? (x - tw / 2 - FS * 0.2).toFixed(1) : left.toFixed(1)}" y="${y}" fill="${palette.accent}" style="font:700 ${FS * 0.86}px ${MONO}">${prompt.trim()}</text>${tws.svg}`;
      css += tws.css;
      break;
    }
    case 'wave': {
      const chars = [...o.text];
      const cw = FS * MONO_CHAR;
      body = chars
        .map((ch, i) => {
          const cx = left + i * cw + cw / 2;
          const color = mix(palette.primary, palette.accent, chars.length > 1 ? i / (chars.length - 1) : 0);
          return `<text x="${cx.toFixed(1)}" y="${y}" text-anchor="middle" fill="${color}" class="wv" style="font:800 ${FS}px ${MONO};animation-delay:${i * 80}ms">${escapeXml(ch)}</text>`;
        })
        .join('');
      css += `.wv{animation:wv 2.4s ease-in-out infinite}@keyframes wv{0%,40%,100%{transform:translateY(0)}20%{transform:translateY(-8px)}}`;
      break;
    }
  }

  const frame = o.framed
    ? `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${Math.min(style.radius * 1.5, 30)}" fill="${palette.background}" stroke="${mix(palette.background, palette.text, 0.12)}"/>`
    : '';
  return svgDoc({ width: W, height: H, label: o.text, defs, css, body: `${frame}${body}` });
}
