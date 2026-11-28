/** Deck social pills and the stats board with a year-progress ring. */
import { mix } from '../color';
import { dayOfYear } from '../quotes';
import { fmtNumber, MONO, odometer, svgDoc } from './anim';
import { type CardStyle, escapeXml, truncate } from './common';
import { DECK_W, deckColors, deckFrame, deckTile } from './deck';

/** 24×24 stroke glyphs used when a brand logo is unavailable, plus board icons. */
export const DECK_GLYPHS: Record<string, string> = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 7 8.5-7"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3.5"/><path d="M8 10.5V17M8 7.2v.01M12 17v-6.5M12 13.2a2.7 2.7 0 0 1 5.2-1V17"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
  star: '<path d="M12 2.8 14.8 8.5l6.3.9-4.6 4.4 1.1 6.3L12 17.2 6.4 20.1l1.1-6.3L2.9 9.4l6.3-.9Z"/>',
  flame: '<path d="M12 21.5c-4 0-6.5-2.6-6.5-6.2 0-3.7 2.5-5.4 3.5-8.3.5 1.5 1.5 2.5 2.5 3 0-3 1.5-5.5 4-7.5 0 3.5 3 5.6 3 10.5 0 5-2.6 8.5-6.5 8.5Z"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0ZM7 6H4.5v1.5A3.5 3.5 0 0 0 8 11M17 6h2.5v1.5A3.5 3.5 0 0 1 16 11M12 14v3.5M8 21h8"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.5a6 6 0 0 1 3 5.5"/>',
  merge: '<circle cx="6" cy="5.5" r="2.3"/><circle cx="6" cy="18.5" r="2.3"/><circle cx="18" cy="12" r="2.3"/><path d="M6 7.8v8.4M8 6.5c5 0 8 2 8 5"/>',
  arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
};

const glyph = (name: string, x: number, y: number, size: number, color: string, width = 2) =>
  `<g transform="translate(${x} ${y}) scale(${(size / 24).toFixed(3)})" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${DECK_GLYPHS[name] ?? DECK_GLYPHS.link}</g>`;

/* ------------------------------------------------------------------------- */
/* Social pill                                                                */
/* ------------------------------------------------------------------------- */

export interface PillOptions {
  label: string;
  handle: string;
  /** simple-icons path (24×24, filled) or a fallback glyph name. */
  iconPath?: string;
  glyph?: string;
  index: number;
}

export function pillSvg(o: PillOptions, style: CardStyle): string {
  const c = deckColors(style);
  const W = 216;
  const H = 52;
  const icon = o.iconPath
    ? `<path transform="translate(17 15) scale(.92)" d="${o.iconPath}" fill="${c.accent}"/>`
    : glyph(o.glyph ?? 'link', 17, 15, 22, c.accent);
  return svgDoc({
    width: W,
    height: H,
    label: `${o.label} ${o.handle}`,
    css: `.p{animation:p .6s cubic-bezier(.2,.8,.2,1) ${o.index * 110}ms both}@keyframes p{from{opacity:0;transform:translateY(6px)}}
      .a{animation:a 2.4s ease-in-out ${o.index * 300}ms infinite}@keyframes a{50%{transform:translate(2px,-2px)}}`,
    body: `<g class="p">
    <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${c.raised}" stroke="${c.border}"/>
    <rect x="10" y="9" width="34" height="34" rx="9" fill="${mix(c.raised, c.text, 0.06)}"/>
    ${icon}
    <text x="56" y="23" fill="${c.text}" style="font:700 13px ${MONO}">${escapeXml(truncate(o.label, 16))}</text>
    <text x="56" y="39" fill="${c.faint}" style="font:500 10.5px ${MONO}">${escapeXml(truncate(o.handle, 22))}</text>
    <g class="a">${glyph('arrow', W - 30, 18, 15, c.muted, 2.2)}</g>
  </g>`,
  });
}

/* ------------------------------------------------------------------------- */
/* Stats board                                                                */
/* ------------------------------------------------------------------------- */

export interface BoardTile {
  icon: keyof typeof DECK_GLYPHS;
  label: string;
  value?: number;
  unit?: string;
  /** Mini bar chart (e.g. weekly contributions). */
  bars?: number[];
  /** Day dots (true = active). */
  dots?: boolean[];
}

export function statsBoardSvg(tiles: BoardTile[], now: Date, style: CardStyle): string {
  const c = deckColors(style);
  const H = 236;
  const cols = 3;
  const tw = 196;
  const th = 72;
  const gx = 10;
  const x0 = 26;
  const y0 = 56;
  const css: string[] = [];
  const body = tiles
    .slice(0, 6)
    .map((t, i) => {
      const x = x0 + (i % cols) * (tw + gx);
      const y = y0 + Math.floor(i / cols) * (th + gx);
      const od = odometer({ id: `t${i}`, value: t.value === undefined ? '—' : fmtNumber(t.value), x: x + 14, y: y + 56, fontSize: 24, color: c.text, font: MONO, delay: 150 + i * 120 });
      css.push(od.css);
      const numW = (t.value === undefined ? 1 : fmtNumber(t.value).length) * 24 * 0.62;
      let extra = '';
      if (t.bars?.length) {
        const max = Math.max(1, ...t.bars);
        const bw = 4;
        extra = t.bars
          .slice(-10)
          .map((v, k, arr) => {
            const h = Math.max(2, (v / max) * 22);
            const bx = x + tw - 14 - (arr.length - k) * (bw + 2);
            return `<rect class="bar" x="${bx}" y="${y + 58 - h}" width="${bw}" height="${h.toFixed(1)}" rx="1" fill="${k === arr.length - 1 ? c.accent : c.faint}" style="animation-delay:${400 + k * 40}ms"/>`;
          })
          .join('');
      } else if (t.dots?.length) {
        extra = t.dots
          .slice(-7)
          .map((on, k, arr) => `<rect x="${x + tw - 14 - (arr.length - k) * 11}" y="${y + 48}" width="8" height="8" rx="2" fill="${on ? c.accent : mix(c.raised, c.text, 0.12)}"/>`)
          .join('');
      }
      return `${deckTile(x, y, tw, th, c)}
      ${glyph(t.icon, x + 14, y + 13, 13, c.accent, 2)}
      <text x="${x + 33}" y="${y + 24}" fill="${c.muted}" style="font:600 10px ${MONO};letter-spacing:.14em">${escapeXml(t.label.toUpperCase())}</text>
      ${od.svg}
      ${t.unit && t.value !== undefined ? `<text x="${(x + 18 + numW).toFixed(1)}" y="${y + 56}" fill="${c.faint}" style="font:600 13px ${MONO}">${escapeXml(t.unit)}</text>` : ''}
      ${extra}`;
    })
    .join('\n');

  // Year progress ring.
  const year = now.getUTCFullYear();
  const days = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 864e5;
  const doy = dayOfYear(now);
  const p = doy / days;
  const cx = 770;
  const cy = 140;
  const r = 62;
  const C = 2 * Math.PI * r;
  const ticks = Array.from({ length: 60 }, (_, k) => {
    const a = (k / 60) * Math.PI * 2 - Math.PI / 2;
    const r1 = r + 12;
    const r2 = r + (k % 5 === 0 ? 20 : 16);
    return `<line x1="${(cx + Math.cos(a) * r1).toFixed(1)}" y1="${(cy + Math.sin(a) * r1).toFixed(1)}" x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy + Math.sin(a) * r2).toFixed(1)}" stroke="${k / 60 <= p ? c.accent : c.border}" stroke-width="${k % 5 === 0 ? 2 : 1}"/>`;
  }).join('');
  const endA = p * Math.PI * 2 - Math.PI / 2;
  const pct = odometer({ id: 'yp', value: (p * 100).toFixed(1), x: cx - 6, y: cy + 10, fontSize: 26, color: c.text, font: MONO, anchor: 'middle', delay: 300 });
  css.push(pct.css);
  const ring = `<g>
    ${ticks}
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${mix(c.surface, c.accent, 0.18)}" stroke-width="8"/>
    <circle class="arc" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c.accent}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(C * p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" filter="url(#rg)"/>
    <circle cx="${(cx + Math.cos(endA) * r).toFixed(1)}" cy="${(cy + Math.sin(endA) * r).toFixed(1)}" r="5" fill="#fff" class="tip"/>
    <text x="${cx}" y="${cy - 22}" text-anchor="middle" fill="${c.accent}" style="font:700 11px ${MONO};letter-spacing:.14em">${year}</text>
    ${pct.svg}
    <text x="${cx + 34}" y="${cy + 10}" fill="${c.faint}" style="font:600 13px ${MONO}">%</text>
    <text x="${cx}" y="${cy + 32}" text-anchor="middle" fill="${c.faint}" style="font:600 10px ${MONO};letter-spacing:.12em">DAY ${doy}/${days}</text>
  </g>`;

  return deckFrame({
    height: H,
    style,
    label: 'Stats',
    sub: 'live from GitHub',
    title: 'GitHub stats board',
    defs: `<filter id="rg" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
    css: `${css.join('\n')}
      .bar{transform-box:fill-box;transform-origin:50% 100%;animation:bar .8s cubic-bezier(.2,.9,.3,1.3) both}@keyframes bar{from{transform:scaleY(0)}}
      .arc{animation:arc 1.8s cubic-bezier(.2,.8,.2,1) .2s both}@keyframes arc{from{stroke-dasharray:0 ${C.toFixed(1)}}}
      .tip{animation:tip 1.6s ease-in-out infinite}@keyframes tip{50%{opacity:.35}}`,
    body: `${body}\n${ring}`,
  });
}

export const BOARD_WIDTH = DECK_W;
