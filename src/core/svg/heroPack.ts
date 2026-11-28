/**
 * Banner pack: six more animated hero banners (sunset, neon horizon, blueprint, circuit board,
 * ocean waves and a constellation). All are driven by the palette, stay valid inside <img>,
 * honour "Animated SVGs" and respect prefers-reduced-motion.
 */
import { mix } from '../color';
import { seeded } from '../random';
import type { Align } from '../types';
import { glowFilter, MONO, paletteGradient, svgDoc } from './anim';
import { type CardStyle, escapeXml, textWidth, truncate } from './common';

export const PACK_HERO_SHAPES = ['sunset', 'horizon', 'blueprint', 'circuit', 'waves', 'constellation'] as const;
export type PackHeroShape = (typeof PACK_HERO_SHAPES)[number];
export const isPackHeroShape = (v: string): v is PackHeroShape => (PACK_HERO_SHAPES as readonly string[]).includes(v);

export interface PackHeroOptions {
  shape: PackHeroShape;
  greeting: string;
  name: string;
  subtitle: string;
  align: Align;
  seed: string;
  /** Shown in the blueprint title block. */
  login?: string;
  now?: Date;
  overlay?: string;
}

const W = 1200;
const H = 280;
const SERIF = "'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif";
const INK = '#120a06';

interface Layout {
  x: number;
  anchor: 'start' | 'middle' | 'end';
  /** Centre of the free side opposite the text, for decorations. */
  freeX: number;
}

function layout(align: Align): Layout {
  if (align === 'left') return { x: 80, anchor: 'start', freeX: 930 };
  if (align === 'right') return { x: W - 80, anchor: 'end', freeX: 270 };
  return { x: W / 2, anchor: 'middle', freeX: W / 2 };
}

/** Animation markup only when animations are on. */
const a = (style: CardStyle, markup: string) => (style.animations ? markup : '');

function texts(o: PackHeroOptions, l: Layout, opts: { fg: string; sub: string; font?: string; nameFill?: string; nameStyle?: string; y?: [number, number, number]; upper?: boolean }) {
  const [gy, ny, sy] = opts.y ?? [96, 160, 204];
  const font = opts.font ? `font-family:${opts.font};` : '';
  const name = escapeXml(truncate(opts.upper ? o.name.toUpperCase() : o.name, 30));
  return `<g text-anchor="${l.anchor}">
    ${o.greeting ? `<text x="${l.x}" y="${gy}" fill="${opts.sub}" class="in" style="${font}font-size:23px;font-weight:600">${escapeXml(o.greeting)}</text>` : ''}
    <text x="${l.x}" y="${ny}" fill="${opts.nameFill ?? opts.fg}" class="in" style="${font}font-size:64px;font-weight:900;animation-delay:.15s;${opts.nameStyle ?? ''}">${name}</text>
    ${o.subtitle ? `<text x="${l.x}" y="${sy}" fill="${opts.sub}" class="in" style="${font}font-size:23px;font-weight:500;animation-delay:.3s">${escapeXml(truncate(o.subtitle, 70))}</text>` : ''}
  </g>`;
}

const INTRO = `.in{animation:in .9s cubic-bezier(.2,.8,.2,1) both}@keyframes in{from{opacity:0;transform:translateY(14px)}}`;

/** Horizontal stripes cut into the lower half of a disc (retro sun). */
function stripedSun(id: string, cx: number, cy: number, r: number, top: string, bottom: string, style: CardStyle, from = 0.05): { defs: string; body: string } {
  // Bands start `from`·r above the centre (so they stay visible above mountains or a horizon) and thicken downwards.
  const start = cy - r * from;
  const gap = (cy + r - start) / 7;
  const bands = Array.from({ length: 7 }, (_, i) => {
    const y = start + i * gap;
    const h = 1.5 + i * (gap * 0.13);
    return `<rect x="${cx - r}" y="${y.toFixed(1)}" width="${r * 2}" height="${h.toFixed(1)}"/>`;
  }).join('');
  return {
    defs: `<linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
      <mask id="${id}-m"><rect width="${W}" height="${H}" fill="#fff"/><g fill="#000">${bands}${a(style, `<animateTransform attributeName="transform" type="translate" values="0 0;0 -${(gap * 0.6).toFixed(1)};0 0" dur="6s" repeatCount="indefinite"/>`)}</g><rect width="${W}" height="${(start - 1).toFixed(1)}" fill="#fff"/></mask>`,
    body: `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}-g)" mask="url(#${id}-m)"/>`,
  };
}

function ridge(rand: () => number, base: number, amp: number, step: number): string {
  let d = `M0 ${H} L0 ${base}`;
  for (let x = 0; x <= W + step; x += step) d += ` L${x} ${(base - rand() * amp).toFixed(1)}`;
  return `${d} L${W} ${H} Z`;
}

/* ------------------------------------------------------------------------- */

function sunset(o: PackHeroOptions, style: CardStyle, l: Layout) {
  const { palette: p } = style;
  const rand = seeded(o.seed);
  const skyTop = mix(p.primary, '#1b0f2a', 0.72);
  const skyMid = mix(p.primary, p.accent, 0.35);
  const skyLow = mix(p.accent, '#fff3d6', 0.35);
  const sunX = l.anchor === 'middle' ? W / 2 : l.freeX;
  const sun = stripedSun('sun', sunX, 205, 118, mix(p.primary, '#ffd76a', 0.7), mix(p.primary, '#ff5a1f', 0.25), style, 0.62);
  const ridges = [
    { c: mix(skyMid, INK, 0.35), base: 214, amp: 46, step: 60 },
    { c: mix(skyMid, INK, 0.6), base: 236, amp: 34, step: 44 },
    { c: mix(skyMid, INK, 0.82), base: 258, amp: 22, step: 30 },
  ]
    .map((r) => `<path d="${ridge(rand, r.base, r.amp, r.step)}" fill="${r.c}"/>`)
    .join('');
  const clouds = [0, 1, 2]
    .map((i) => {
      const cy = 40 + i * 34;
      const cw = 150 + rand() * 120;
      return `<g class="cl" style="animation-duration:${40 + i * 18}s;animation-delay:${-i * 13}s"><rect x="${(rand() * W).toFixed(0)}" y="${cy}" width="${cw.toFixed(0)}" height="14" rx="7" fill="#fff" opacity="${(0.28 - i * 0.06).toFixed(2)}"/></g>`;
    })
    .join('');
  const stars = Array.from({ length: 26 }, () => `<circle cx="${(rand() * W).toFixed(0)}" cy="${(rand() * 70).toFixed(0)}" r="${(0.6 + rand()).toFixed(1)}" fill="#fff" opacity=".7">${a(style, `<animate attributeName="opacity" values=".15;.9;.15" dur="${(2 + rand() * 3).toFixed(1)}s" repeatCount="indefinite"/>`)}</circle>`).join('');
  return {
    defs: `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset=".6" stop-color="${skyMid}"/><stop offset="1" stop-color="${skyLow}"/></linearGradient>${sun.defs}`,
    css: `.cl{animation:cl linear infinite}@keyframes cl{from{transform:translateX(-${W}px)}to{transform:translateX(${W}px)}}`,
    body: `<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars}${clouds}${sun.body}${ridges}
      ${texts(o, l, { fg: '#fff7ea', sub: '#fff1dc', font: SERIF, nameStyle: `font-style:italic;paint-order:stroke;stroke:${INK};stroke-width:3px`, y: [84, 146, 186] })}`,
  };
}

/* ------------------------------------------------------------------------- */

function horizon(o: PackHeroOptions, style: CardStyle, l: Layout) {
  const { palette: p } = style;
  const hz = 196;
  const bg = mix(p.primary, '#06020f', 0.86);
  const glow = mix(p.accent, bg, 0.25);
  const sun = stripedSun('hsun', W / 2, hz - 6, 92, mix(p.accent, '#ffe08a', 0.45), p.primary, style, 0.45);
  // Converging verticals, static.
  const verticals = Array.from({ length: 25 }, (_, i) => {
    const xb = -1200 + i * 150;
    return `<line x1="${W / 2}" y1="${hz}" x2="${xb}" y2="${H}"/>`;
  }).join('');
  // Horizontal lines move towards the viewer: line i travels from slot i to slot i+1.
  const N = 9;
  const yAt = (u: number) => hz + (H - hz) * Math.pow(u, 2.2);
  const horizontals = Array.from({ length: N }, (_, i) => {
    const frames = [0, 0.25, 0.5, 0.75, 1].map((t) => yAt((i + t) / N).toFixed(1));
    const y0 = frames[0];
    return `<line x1="0" y1="${y0}" x2="${W}" y2="${y0}">${a(style, `<animate attributeName="y1" values="${frames.join(';')}" dur="1.6s" repeatCount="indefinite"/><animate attributeName="y2" values="${frames.join(';')}" dur="1.6s" repeatCount="indefinite"/>`)}</line>`;
  }).join('');
  return {
    defs: `${paletteGradient('hz-name', [p.primary, p.accent, '#ffffff', p.primary], style.animations)}${glowFilter('hz-glow', 3)}
      <linearGradient id="hz-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${mix(glow, bg, 0.55)}"/></linearGradient>
      <linearGradient id="hz-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(glow, bg, 0.6)}"/><stop offset="1" stop-color="${bg}"/></linearGradient>
      <linearGradient id="hz-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity="1"/></linearGradient>
      <mask id="hz-m"><rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#hz-fade)"/></mask>${sun.defs}`,
    css: '',
    body: `<rect width="${W}" height="${H}" fill="url(#hz-sky)"/>${sun.body}
      <rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#hz-floor)"/>
      <g mask="url(#hz-m)" stroke="${p.accent}" stroke-width="1.6" opacity=".85" filter="url(#hz-glow)">${verticals}${horizontals}</g>
      <line x1="0" y1="${hz}" x2="${W}" y2="${hz}" stroke="${mix(p.accent, '#ffffff', 0.4)}" stroke-width="2" filter="url(#hz-glow)"/>
      ${texts(o, l, { fg: '#ffffff', sub: mix('#ffffff', p.accent, 0.3), nameFill: 'url(#hz-name)', nameStyle: `paint-order:stroke;stroke:${bg};stroke-width:5px`, y: [62, 124, 160] })}`,
  };
}

/* ------------------------------------------------------------------------- */

function blueprint(o: PackHeroOptions, style: CardStyle, l: Layout) {
  const { palette: p } = style;
  // Always reads as blueprint blue, tinted by the palette.
  const bg = mix(p.primary, '#0b2a55', 0.82);
  const line = '#eaf3ff';
  const nameW = Math.min(760, textWidth(o.name.toUpperCase(), 58) * 1.12);
  const x0 = l.anchor === 'start' ? l.x : l.anchor === 'end' ? l.x - nameW : l.x - nameW / 2;
  const x1 = x0 + nameW;
  const cx = l.anchor === 'middle' ? 1060 : l.freeX;
  const date = (o.now ?? new Date()).toISOString().slice(0, 10).replace(/-/g, '.');
  const dim = `<g stroke="${line}" stroke-width="1.2" fill="none" class="draw">
      <path d="M${x0} 58 V40 M${x1} 58 V40" pathLength="1"/>
      <path d="M${x0} 48 H${x1}" pathLength="1"/>
      <path d="M${x0 + 10} 43 L${x0} 48 L${x0 + 10} 53 M${x1 - 10} 43 L${x1} 48 L${x1 - 10} 53" pathLength="1"/>
    </g>
    <text x="${(x0 + x1) / 2}" y="36" text-anchor="middle" fill="${line}" opacity=".8" style="font:500 12px ${MONO};letter-spacing:.12em">${Math.round(nameW)} U</text>`;
  const compass = `<g transform="translate(${cx} 140)" stroke="${line}" fill="none" stroke-width="1.2">
      <circle r="78" opacity=".35" stroke-dasharray="4 6"/>
      <circle r="54" class="draw" pathLength="1" style="animation-delay:.4s"/>
      <path d="M-96 0 H96 M0 -96 V96" opacity=".5"/>
      <g class="spin"><path d="M0 -54 L8 0 L0 54 L-8 0Z" fill="${mix(bg, line, 0.25)}"/><circle r="4" fill="${line}"/></g>
      <path d="M38 -38 A54 54 0 0 1 54 0" stroke="${p.accent}" stroke-width="3" class="draw" pathLength="1" style="animation-delay:.9s"/>
    </g>`;
  const tb = `<g transform="translate(${W - 330} ${H - 62})" style="font:500 11px ${MONO};letter-spacing:.08em" fill="${line}">
      <rect width="310" height="46" fill="none" stroke="${line}" stroke-width="1.2" opacity=".75"/>
      <path d="M150 0 V46 M0 23 H310" stroke="${line}" stroke-width="1" opacity=".5"/>
      <text x="10" y="16" opacity=".6">DRAWN BY</text><text x="160" y="16" opacity=".6">REV</text>
      <text x="10" y="39">${escapeXml(truncate(`@${o.login ?? o.name}`, 18))}</text><text x="160" y="39">${date}</text>
    </g>`;
  return {
    defs: `<pattern id="bp-s" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${line}" stroke-width=".5" opacity=".12"/></pattern>
      <pattern id="bp-l" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="${line}" stroke-width="1" opacity=".2"/></pattern>`,
    css: `.draw{stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.6s cubic-bezier(.6,0,.3,1) forwards}@keyframes draw{to{stroke-dashoffset:0}}
      .spin{animation:spin 18s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`,
    body: `<rect width="${W}" height="${H}" fill="${bg}"/><rect width="${W}" height="${H}" fill="url(#bp-s)"/><rect width="${W}" height="${H}" fill="url(#bp-l)"/>
      ${compass}${dim}${tb}
      ${texts(o, l, { fg: line, sub: mix(line, bg, 0.25), font: MONO, upper: true, nameStyle: 'font-size:58px;letter-spacing:.06em', y: [96, 154, 194] })}`,
  };
}

/* ------------------------------------------------------------------------- */

function circuit(o: PackHeroOptions, style: CardStyle, l: Layout) {
  const { palette: p } = style;
  const rand = seeded(`${o.seed}:pcb`);
  const bg = mix(p.primary, '#04080b', 0.88);
  const trace = mix(p.primary, bg, 0.45);
  const chipW = Math.round(Math.min(820, Math.max(420, textWidth(o.name, 60) + 120)));
  const chipX = Math.round(l.anchor === 'start' ? l.x - 40 : l.anchor === 'end' ? l.x + 40 - chipW : l.x - chipW / 2);
  const chipY = 54;
  const chipH = 172;
  const paths: string[] = [];
  const pads: [number, number][] = [];
  for (let i = 0; i < 7; i++) {
    const y = chipY + 18 + i * ((chipH - 36) / 6);
    const yEnd = Math.max(16, Math.min(H - 16, y + (rand() - 0.5) * 120));
    if (chipX > 60) {
      const bend = chipX - 40 - rand() * (chipX - 120);
      paths.push(`M${chipX} ${y.toFixed(0)} H${bend.toFixed(0)} L${(bend - Math.abs(yEnd - y)).toFixed(0)} ${yEnd.toFixed(0)} H0`);
      pads.push([chipX, Math.round(y)]);
    }
    if (chipX + chipW < W - 60) {
      const right = chipX + chipW;
      const bend = right + 40 + rand() * (W - right - 120);
      paths.push(`M${right} ${y.toFixed(0)} H${bend.toFixed(0)} L${(bend + Math.abs(yEnd - y)).toFixed(0)} ${yEnd.toFixed(0)} H${W}`);
      pads.push([right, Math.round(y)]);
    }
  }
  const pins = Array.from({ length: Math.floor(chipW / 40) }, (_, i) => {
    const px = chipX + 24 + i * 40;
    return `<rect x="${px}" y="${chipY - 10}" width="12" height="10" rx="2"/><rect x="${px}" y="${chipY + chipH}" width="12" height="10" rx="2"/>`;
  }).join('');
  const pulses = paths
    .map((d, i) => {
      const dur = (2.4 + rand() * 2.6).toFixed(1);
      return `<circle r="3.6" fill="${p.accent}" filter="url(#pcb-glow)"><animateMotion dur="${dur}s" begin="${(-rand() * 4).toFixed(1)}s" repeatCount="indefinite" path="${d}" keyPoints="${i % 2 ? '1;0' : '0;1'}" keyTimes="0;1" calcMode="linear"/></circle>`;
    })
    .join('');
  return {
    defs: `${glowFilter('pcb-glow', 3)}<pattern id="pcb-dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="${trace}" opacity=".5"/></pattern>`,
    css: '',
    body: `<rect width="${W}" height="${H}" fill="${bg}"/><rect width="${W}" height="${H}" fill="url(#pcb-dots)"/>
      <g fill="none" stroke="${trace}" stroke-width="3" stroke-linejoin="round">${paths.map((d) => `<path d="${d}"/>`).join('')}</g>
      <g fill="${mix(trace, '#ffffff', 0.15)}">${pads.map(([px, py]) => `<circle cx="${px}" cy="${py}" r="5"/>`).join('')}</g>
      ${a(style, pulses)}
      <g fill="${mix(trace, '#ffffff', 0.35)}">${pins}</g>
      <rect x="${chipX}" y="${chipY}" width="${chipW}" height="${chipH}" rx="14" fill="${mix(bg, '#000000', 0.25)}" stroke="${p.primary}" stroke-width="2.5"/>
      <circle cx="${chipX + 20}" cy="${chipY + 20}" r="5" fill="none" stroke="${p.primary}" stroke-width="2"/>
      ${texts(o, l, { fg: '#ffffff', sub: mix('#ffffff', p.primary, 0.35), font: MONO, nameStyle: 'font-size:56px;letter-spacing:.02em', y: [100, 156, 194] })}`,
  };
}

/* ------------------------------------------------------------------------- */

function waves(o: PackHeroOptions, style: CardStyle, l: Layout) {
  const { palette: p } = style;
  const rand = seeded(`${o.seed}:sea`);
  const skyTop = mix(p.primary, '#030914', 0.84);
  const skyLow = mix(p.primary, p.accent, 0.5);
  const moonX = l.anchor === 'middle' ? 1010 : l.freeX;
  const wave = (y: number, amp: number, len: number) => {
    let d = `M0 ${y}`;
    for (let x = 0; x < W * 2; x += len) d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`;
    return `${d} V${H} H0 Z`;
  };
  // Waves are drawn twice as wide as the card and slide by one card width, which is a multiple of
  // every wavelength (300, 240, 200, 150), so the loop is seamless.
  const layers = [
    { y: 196, amp: 10, len: 300, c: mix(skyLow, skyTop, 0.35), o: 0.55, dur: 22 },
    { y: 214, amp: 13, len: 240, c: mix(p.primary, skyTop, 0.35), o: 0.75, dur: 16 },
    { y: 234, amp: 12, len: 200, c: mix(p.primary, skyTop, 0.15), o: 0.9, dur: 11 },
    { y: 254, amp: 9, len: 150, c: mix(p.accent, p.primary, 0.5), o: 1, dur: 7 },
  ]
    .map((w) => `<g class="wv" style="animation-duration:${w.dur}s"><path d="${wave(w.y, w.amp, w.len)}" fill="${w.c}" opacity="${w.o}"/></g>`)
    .join('');
  const sparkles = Array.from({ length: 14 }, () => `<rect x="${(moonX - 90 + rand() * 180).toFixed(0)}" y="${(200 + rand() * 60).toFixed(0)}" width="${(10 + rand() * 24).toFixed(0)}" height="2" rx="1" fill="#fff" opacity=".6">${a(style, `<animate attributeName="opacity" values="0;.8;0" dur="${(1.5 + rand() * 2).toFixed(1)}s" begin="${(-rand() * 2).toFixed(1)}s" repeatCount="indefinite"/>`)}</rect>`).join('');
  return {
    defs: `<linearGradient id="sea-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset="1" stop-color="${skyLow}"/></linearGradient>
      <radialGradient id="sea-moon"><stop offset="0" stop-color="#fffbe8" stop-opacity=".55"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></radialGradient>`,
    css: `.wv{animation:wv linear infinite}@keyframes wv{to{transform:translateX(-${W}px)}}`,
    body: `<rect width="${W}" height="${H}" fill="url(#sea-sky)"/>
      <circle cx="${moonX}" cy="92" r="120" fill="url(#sea-moon)"/><circle cx="${moonX}" cy="92" r="34" fill="#fffbe8"/>
      ${layers}${sparkles}
      ${texts(o, l, { fg: '#ffffff', sub: mix('#ffffff', p.accent, 0.25), y: [74, 136, 174] })}`,
  };
}

/* ------------------------------------------------------------------------- */

function constellation(o: PackHeroOptions, style: CardStyle, l: Layout) {
  const { palette: p } = style;
  const rand = seeded(`${o.seed}:sky`);
  const bg = mix(p.primary, '#02030a', 0.9);
  const field = Array.from({ length: 150 }, () => {
    const sx = -400 + rand() * 2000;
    const sy = -700 + rand() * 1100;
    const r = 0.5 + rand() * 1.3;
    return `<circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${(0.3 + rand() * 0.6).toFixed(2)}"/>`;
  }).join('');
  // A constellation on the free side: points on a loose zig-zag, joined in order.
  const cx = l.anchor === 'middle' ? 1000 : l.freeX;
  const spread = l.anchor === 'middle' ? 150 : 230;
  const pts = Array.from({ length: 8 }, (_, i) => [cx - spread + (i / 7) * spread * 2 + (rand() - 0.5) * 40, 70 + ((i * 53) % 150) + (rand() - 0.5) * 30]);
  const lines = pts
    .slice(1)
    .map(([x, y], i) => {
      const [px, py] = pts[i];
      return `<line x1="${px.toFixed(0)}" y1="${py.toFixed(0)}" x2="${x.toFixed(0)}" y2="${y.toFixed(0)}" pathLength="1" class="ln" style="animation-delay:${(0.4 + i * 0.35).toFixed(2)}s"/>`;
    })
    .join('');
  const stars = pts
    .map(([x, y], i) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><circle r="9" fill="${p.accent}" opacity=".18" class="tw" style="animation-delay:${(i * 0.4).toFixed(1)}s"/><circle r="3.4" fill="#fff"/></g>`)
    .join('');
  return {
    defs: `<radialGradient id="cs-neb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${p.primary}" stop-opacity=".35"/><stop offset="1" stop-color="${p.primary}" stop-opacity="0"/></radialGradient>
      <linearGradient id="cs-trail" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>`,
    css: `.sky{transform-origin:600px 900px;animation:sky 240s linear infinite}@keyframes sky{to{transform:rotate(360deg)}}
      .ln{stroke-dasharray:1;stroke-dashoffset:1;animation:ln .6s ease-out forwards}@keyframes ln{to{stroke-dashoffset:0}}
      .tw{transform-box:fill-box;transform-origin:center;animation:tw 2.8s ease-in-out infinite}@keyframes tw{50%{transform:scale(1.8);opacity:.05}}`,
    body: `<rect width="${W}" height="${H}" fill="${bg}"/>
      <ellipse cx="${cx}" cy="140" rx="320" ry="160" fill="url(#cs-neb)"/>
      <g class="sky">${field}</g>
      <g stroke="${mix('#ffffff', p.accent, 0.4)}" stroke-width="1.4" opacity=".75">${lines}</g>${stars}
      ${a(style, `<g opacity="0"><line x1="0" y1="0" x2="-110" y2="-34" stroke="url(#cs-trail)" stroke-width="2.4" stroke-linecap="round"/><animateMotion path="M300 -20 L760 130" dur="1.3s" begin="3s;10s;17s"/><animate attributeName="opacity" values="0;1;1;0" dur="1.3s" begin="3s;10s;17s"/></g>`)}
      ${texts(o, l, { fg: '#ffffff', sub: mix('#ffffff', p.accent, 0.3) })}`,
  };
}

/* ------------------------------------------------------------------------- */

const SHAPES: Record<PackHeroShape, (o: PackHeroOptions, style: CardStyle, l: Layout) => { defs: string; css: string; body: string }> = {
  sunset,
  horizon,
  blueprint,
  circuit,
  waves,
  constellation,
};

export function packHeroSvg(o: PackHeroOptions, style: CardStyle): string {
  const l = layout(o.align);
  const part = SHAPES[o.shape](o, style, l);
  return svgDoc({
    width: W,
    height: H,
    label: `${o.greeting} ${o.name}`.trim(),
    defs: `${part.defs}<clipPath id="card"><rect width="${W}" height="${H}" rx="${Math.max(8, style.radius * 2)}"/></clipPath>`,
    css: style.animations ? `${INTRO}${part.css}` : '',
    body: `<g clip-path="url(#card)">${part.body}${o.overlay ?? ''}</g>`,
  });
}
