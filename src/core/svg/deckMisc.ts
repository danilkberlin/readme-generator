/** Deck local-time clock and the barcode footer. */
import { localTime } from '../clock';
import { MONO } from './anim';
import { type CardStyle, escapeXml } from './common';
import { DECK_W, deckColors, deckFrame, deckTile } from './deck';

export interface ClockOptions {
  now: Date;
  timeZone: string;
  place: string;
  workStart: number;
  workEnd: number;
}

export function clockSvg(o: ClockOptions, style: CardStyle): string {
  const c = deckColors(style);
  const H = 236;
  const t = localTime(o.now, o.timeZone);
  const cx = 132;
  const cy = 140;
  const r = 74;
  const ticks = Array.from({ length: 60 }, (_, k) => {
    const a = (k / 60) * Math.PI * 2;
    const r1 = r - (k % 5 === 0 ? 12 : 6);
    return `<line x1="${(cx + Math.sin(a) * r1).toFixed(1)}" y1="${(cy - Math.cos(a) * r1).toFixed(1)}" x2="${(cx + Math.sin(a) * (r - 3)).toFixed(1)}" y2="${(cy - Math.cos(a) * (r - 3)).toFixed(1)}" stroke="${k % 5 === 0 ? c.text : c.faint}" stroke-width="${k % 5 === 0 ? 2.4 : 1}" stroke-linecap="round"/>`;
  }).join('');
  const nums = [12, 3, 6, 9]
    .map((n, i) => {
      const a = (i / 4) * Math.PI * 2;
      return `<text x="${(cx + Math.sin(a) * (r - 26)).toFixed(1)}" y="${(cy - Math.cos(a) * (r - 26) + 5).toFixed(1)}" text-anchor="middle" fill="${c.muted}" style="font:700 13px ${MONO}">${n}</text>`;
    })
    .join('');
  const hourA = ((t.hour % 12) + t.minute / 60) * 30;
  const minA = t.minute * 6;
  const inHours = t.hour >= o.workStart && t.hour < o.workEnd;
  const bx = 330;
  const bw = DECK_W - 26 - bx;
  const pos = (h: number) => bx + (h / 24) * bw;
  const nowX = pos(t.hour + t.minute / 60);
  const scale = [0, 6, 12, 18, 24].map((h) => `<text x="${pos(h).toFixed(1)}" y="198" text-anchor="middle" fill="${c.faint}" style="font:600 10.5px ${MONO}">${String(h).padStart(2, '0')}</text>`).join('');
  return deckFrame({
    height: H,
    style,
    label: 'Local time',
    sub: o.place || o.timeZone,
    title: `Local time ${t.timeText} ${t.offsetText}`,
    glow: { x: cx, y: cy, r: 160, opacity: 0.6 },
    css: `.sweep{transform-origin:${cx}px ${cy}px;animation:sweep 8s linear infinite}@keyframes sweep{to{transform:rotate(360deg)}}
      .hand{transform-origin:${cx}px ${cy}px;animation:hand 1.4s cubic-bezier(.3,1.4,.5,1) both}@keyframes hand{from{transform:rotate(-90deg);opacity:0}}
      .range{transform-box:fill-box;transform-origin:0 50%;animation:range 1.2s cubic-bezier(.2,.8,.2,1) .3s both}@keyframes range{from{transform:scaleX(0)}}
      .now{animation:now 1.6s ease-in-out infinite}@keyframes now{50%{opacity:.4}}`,
    defs: `<linearGradient id="sw" x1="0" x2="1"><stop offset="0" stop-color="${c.accent}" stop-opacity="0"/><stop offset="1" stop-color="${c.accent}" stop-opacity=".35"/></linearGradient>`,
    body: `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c.raised}" stroke="${c.border}"/>
    <path class="sweep" d="M${cx} ${cy}L${cx} ${cy - r + 4}A${r - 4} ${r - 4} 0 0 1 ${(cx + Math.sin(Math.PI / 5) * (r - 4)).toFixed(1)} ${(cy - Math.cos(Math.PI / 5) * (r - 4)).toFixed(1)}Z" fill="url(#sw)"/>
    ${ticks}${nums}
    <g class="hand"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * 0.48}" stroke="${c.text}" stroke-width="5" stroke-linecap="round" transform="rotate(${hourA.toFixed(1)} ${cx} ${cy})"/></g>
    <g class="hand" style="animation-delay:.15s"><line x1="${cx}" y1="${cy + 10}" x2="${cx}" y2="${cy - r * 0.74}" stroke="${c.accent}" stroke-width="3" stroke-linecap="round" transform="rotate(${minA.toFixed(1)} ${cx} ${cy})"/></g>
    <circle cx="${cx}" cy="${cy}" r="5" fill="${c.accent}"/><circle cx="${cx}" cy="${cy}" r="2" fill="${c.surface}"/>
    <text x="${bx}" y="104" fill="${c.text}" style="font:800 52px ${MONO};letter-spacing:-.02em">${t.timeText}</text>
    <text x="${bx + 160}" y="104" fill="${c.faint}" style="font:700 14px ${MONO}">${escapeXml(t.offsetText)}</text>
    <text x="${bx}" y="130" fill="${c.muted}" style="font:500 13px ${MONO}">${escapeXml(t.dateText)} · as of the nightly build</text>
    ${deckTile(bx, 152, bw, 22, c)}
    <rect class="range" x="${pos(o.workStart).toFixed(1)}" y="156" width="${(pos(o.workEnd) - pos(o.workStart)).toFixed(1)}" height="14" rx="7" fill="${c.accent}" opacity=".85"/>
    <rect class="now" x="${(nowX - 1.5).toFixed(1)}" y="148" width="3" height="30" rx="1.5" fill="#fff"/>
    ${scale}
    <circle cx="${bx + 4}" cy="${H - 17}" r="4" fill="${inHours ? c.accent : c.faint}"/>
    <text x="${bx + 16}" y="${H - 13}" fill="${c.muted}" style="font:600 11px ${MONO}">${inHours ? 'within working hours' : 'outside working hours'} · ${String(o.workStart).padStart(2, '0')}:00–${String(o.workEnd).padStart(2, '0')}:00</text>`,
  });
}

/** Deterministic barcode bars from any string. */
export function barcodeBars(seed: string, count = 44): number[] {
  let h = 2166136261;
  return Array.from({ length: count }, (_, i) => {
    h = Math.imul(h ^ seed.charCodeAt(i % Math.max(1, seed.length)) ^ i, 16777619);
    return 1 + ((h >>> 0) % 3);
  });
}

export function barcodeFooterSvg(o: { now: Date; title: string; detail: string }, style: CardStyle): string {
  const c = deckColors(style);
  const H = 128;
  const date = o.now.toISOString().slice(0, 10);
  let x = 26;
  const bars = barcodeBars(date + o.title)
    .map((w, i) => {
      const bar = i % 2 === 0 ? `<rect x="${x}" y="28" width="${w}" height="36" fill="${c.text}"/>` : '';
      x += w + 1.6;
      return bar;
    })
    .join('');
  const wave = (shift: number, amp: number) => {
    let d = `M-200 ${100 + shift}`;
    for (let wx = -200; wx < DECK_W + 200; wx += 120) d += ` q30 ${-amp} 60 0 t60 0`;
    return `${d} V${H} H-200 Z`;
  };
  return deckFrame({
    height: H,
    style,
    label: '',
    title: o.title,
    css: `.w1{animation:w 7s linear infinite}.w2{animation:w 11s linear infinite reverse}@keyframes w{to{transform:translateX(-120px)}}`,
    body: `${bars}
    <text x="26" y="80" fill="${c.faint}" style="font:600 10px ${MONO};letter-spacing:.3em">${date.replace(/-/g, ' ')}</text>
    <text x="${DECK_W - 26}" y="44" text-anchor="end" fill="${c.text}" style="font:800 14px ${MONO}">${escapeXml(o.title)}</text>
    <text x="${DECK_W - 26}" y="64" text-anchor="end" fill="${c.faint}" style="font:500 11px ${MONO}">${escapeXml(o.detail)}</text>
    <path class="w2" d="${wave(-6, 10)}" fill="${c.accent}" opacity=".35"/>
    <path class="w1" d="${wave(2, 8)}" fill="${c.accent}" opacity=".85"/>`,
  });
}
