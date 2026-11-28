/**
 * Divider pack: animated section separators (zig-zag, pulse, dot wave, retro stripes, sparkles
 * and a circuit trace). 1200×48, palette-driven, valid inside <img>.
 */
import { mix } from '../color';
import { glowFilter, paletteGradient, svgDoc } from './anim';
import type { CardStyle } from './common';

export const PACK_DIVIDERS = ['zigzag', 'pulse', 'dots', 'stripes', 'sparkles', 'circuit'] as const;
export type PackDivider = (typeof PACK_DIVIDERS)[number];
export const isPackDivider = (v: string): v is PackDivider => (PACK_DIVIDERS as readonly string[]).includes(v);

const W = 1200;
const H = 48;
const MID = H / 2;

const a = (style: CardStyle, markup: string) => (style.animations ? markup : '');

/** Fades both ends so every divider melts into the page. */
const FADE = `<linearGradient id="dv-fade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff"/><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <mask id="dv-m"><rect width="${W}" height="${H}" fill="url(#dv-fade)"/></mask>`;

function zigzag(style: CardStyle) {
  const { palette: p } = style;
  let d = `M0 ${MID}`;
  for (let x = 0; x <= W; x += 24) d += ` L${x + 12} ${MID - 8} L${x + 24} ${MID + 8}`;
  return {
    defs: paletteGradient('dv-g', [p.primary, p.accent, p.primary], style.animations, 4),
    css: `.zz{stroke-dasharray:18 8;animation:zz 1.4s linear infinite}@keyframes zz{to{stroke-dashoffset:-26}}`,
    body: `<path class="zz" d="${d}" fill="none" stroke="url(#dv-g)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`,
  };
}

function pulse(style: CardStyle) {
  const { palette: p } = style;
  const c = W / 2;
  const d = `M0 ${MID} H${c - 60} L${c - 44} ${MID - 6} L${c - 32} ${MID} L${c - 22} ${MID + 7} L${c - 8} ${MID - 20} L${c + 6} ${MID + 14} L${c + 18} ${MID} H${W}`;
  return {
    defs: glowFilter('dv-glow', 2.5),
    css: `.pl{stroke-dasharray:.09 .91;stroke-dashoffset:1;animation:pl 3.2s linear infinite}@keyframes pl{to{stroke-dashoffset:0}}`,
    body: `<path d="${d}" fill="none" stroke="${mix(p.primary, p.background, 0.55)}" stroke-width="2" stroke-linejoin="round"/>
      <path class="pl" d="${d}" pathLength="1" fill="none" stroke="${p.accent}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" filter="url(#dv-glow)"${style.animations ? '' : ' stroke-dasharray="0"'}/>`,
  };
}

function dots(style: CardStyle) {
  const { palette: p } = style;
  const n = 40;
  const body = Array.from({ length: n }, (_, i) => {
    const x = 15 + i * (W - 30) / (n - 1);
    return `<circle class="dt" cx="${x.toFixed(1)}" cy="${MID}" r="4" fill="${mix(p.primary, p.accent, i / (n - 1))}" style="animation-delay:${(i * 0.06).toFixed(2)}s"/>`;
  }).join('');
  return {
    defs: '',
    css: `.dt{transform-box:fill-box;transform-origin:center;animation:dt 2.4s ease-in-out infinite}@keyframes dt{0%,100%{transform:translateY(7px) scale(.7);opacity:.5}50%{transform:translateY(-7px) scale(1.15);opacity:1}}`,
    body,
  };
}

function stripes(style: CardStyle) {
  const { palette: p } = style;
  const wave = (y: number) => {
    let d = `M0 ${y}`;
    for (let x = 0; x < W * 2; x += 200) d += ` q50 -9 100 0 t100 0`;
    return d;
  };
  const colors = [mix(p.primary, '#000000', 0.15), p.primary, p.accent];
  return {
    defs: '',
    css: `.st{animation:st 9s linear infinite}@keyframes st{to{transform:translateX(-${W}px)}}`,
    body: `<g class="st" fill="none" stroke-width="5" stroke-linecap="round">${colors.map((c, i) => `<path d="${wave(MID - 9 + i * 9)}" stroke="${c}"/>`).join('')}</g>`,
  };
}

function sparkles(style: CardStyle) {
  const { palette: p } = style;
  const star = 'M0 -9 L2.3 -2.3 L9 0 L2.3 2.3 L0 9 L-2.3 2.3 L-9 0 L-2.3 -2.3Z';
  const xs = [150, 300, 450, 600, 750, 900, 1050];
  return {
    defs: `<linearGradient id="dv-line" x1="0" x2="1"><stop offset="0" stop-color="${p.primary}"/><stop offset="1" stop-color="${p.accent}"/></linearGradient>`,
    css: `.sp{transform-box:fill-box;transform-origin:center;animation:sp 2.8s ease-in-out infinite}@keyframes sp{0%,100%{transform:scale(.55) rotate(0deg);opacity:.45}50%{transform:scale(1.25) rotate(45deg);opacity:1}}`,
    body: `<rect x="0" y="${MID - 1}" width="${W}" height="2" rx="1" fill="url(#dv-line)" opacity=".7"/>
      ${xs
        .map((x, i) => `<g transform="translate(${x} ${MID})"><path class="sp" d="${star}" fill="${i % 2 ? p.accent : p.primary}" stroke="${p.background}" stroke-width="2" paint-order="stroke" style="animation-delay:${(i * 0.32).toFixed(2)}s"/></g>`)
        .join('')}`,
  };
}

function circuit(style: CardStyle) {
  const { palette: p } = style;
  const d = `M0 ${MID} H220 L236 ${MID - 12} H420 L436 ${MID} H600 L616 ${MID + 12} H800 L816 ${MID} H980 L996 ${MID - 12} H${W}`;
  const nodes = [220, 420, 600, 800, 980].map((x) => `<circle cx="${x}" cy="${MID}" r="5" fill="${p.background}" stroke="${p.primary}" stroke-width="2.5"/>`).join('');
  return {
    defs: glowFilter('dv-glow', 3),
    css: '',
    body: `<path d="${d}" fill="none" stroke="${mix(p.primary, p.background, 0.35)}" stroke-width="3" stroke-linejoin="round"/>${nodes}
      ${a(style, `<circle r="4.5" fill="${p.accent}" filter="url(#dv-glow)"><animateMotion dur="3.6s" repeatCount="indefinite" path="${d}"/></circle><circle r="3.5" fill="${p.accent}" filter="url(#dv-glow)"><animateMotion dur="3.6s" begin="-1.8s" repeatCount="indefinite" path="${d}" keyPoints="1;0" keyTimes="0;1" calcMode="linear"/></circle>`)}`,
  };
}

const DIVIDERS: Record<PackDivider, (style: CardStyle) => { defs: string; css: string; body: string }> = { zigzag, pulse, dots, stripes, sparkles, circuit };

export function packDividerSvg(kind: PackDivider, style: CardStyle): string {
  const part = DIVIDERS[kind](style);
  return svgDoc({
    width: W,
    height: H,
    label: 'divider',
    defs: `${FADE}${part.defs}`,
    css: style.animations ? part.css : '',
    body: `<g mask="url(#dv-m)">${part.body}</g>`,
  });
}
