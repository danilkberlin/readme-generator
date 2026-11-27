/** Gamified animated cards: year in numbers, streak, coding rhythm, trophies and level. */
import { mix } from '../color';
import { type Level, MONTHS, type Streaks, type Trophy, WEEKDAYS } from '../metrics';
import { flowingGradient, fmtNumber, glowFilter, odometer, shineGradient, svgDoc } from './anim';
import { type CardStyle, escapeXml, truncate } from './common';

const muted = (s: CardStyle) => mix(s.palette.text, s.palette.background, 0.38);
const cardRect = (w: number, h: number, s: CardStyle) =>
  `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${s.radius}" fill="${s.palette.background}" stroke="${mix(s.palette.background, s.palette.text, 0.14)}"/>`;

const shortDate = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
};

/* ------------------------------------------------------------------------- */

export interface YearStat {
  label: string;
  icon: string;
  value?: number;
  target: number;
}

export function yearStatsSvg(title: string, items: YearStat[], style: CardStyle): string {
  const W = 860;
  const H = title ? 250 : 215;
  const top = title ? 40 : 0;
  const col = W / items.length;
  const r = 52;
  const C = 2 * Math.PI * r;
  const css: string[] = [];
  const body = items
    .map((it, i) => {
      const cx = col * i + col / 2;
      const cy = top + 100;
      const progress = it.value === undefined ? 0 : Math.max(0.04, Math.min(1, it.value / it.target));
      const color = mix(style.palette.primary, style.palette.accent, items.length > 1 ? i / (items.length - 1) : 0);
      css.push(`@keyframes ring${i}{from{stroke-dashoffset:${C.toFixed(1)}}to{stroke-dashoffset:${(C * (1 - progress)).toFixed(1)}}}.ring${i}{animation:ring${i} 1.8s cubic-bezier(.2,.8,.2,1) ${i * 180}ms both}`);
      const od = odometer({ id: `y${i}`, value: it.value === undefined ? '—' : fmtNumber(it.value), x: cx, y: cy + 12, fontSize: 24, color: style.palette.text, anchor: 'middle', delay: i * 180 });
      css.push(od.css);
      return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${mix(style.palette.background, color, 0.18)}" stroke-width="9"/>
    <circle class="ring${i}" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" filter="url(#gl)"/>
    <text x="${cx}" y="${cy - 16}" text-anchor="middle" style="font-size:16px">${escapeXml(it.icon)}</text>
    ${od.svg}
    <text x="${cx}" y="${cy + r + 30}" text-anchor="middle" fill="${muted(style)}" style="font-size:13px;font-weight:600;letter-spacing:.04em">${escapeXml(it.label.toUpperCase())}</text>
  </g>`;
    })
    .join('\n  ');
  return svgDoc({
    width: W,
    height: H,
    label: title || 'Year in numbers',
    defs: glowFilter('gl', 2.2),
    css: css.join('\n'),
    body: `${cardRect(W, H, style)}
  ${title ? `<text x="26" y="36" fill="${style.palette.primary}" style="font-size:18px;font-weight:700">${escapeXml(title)}</text>` : ''}
  ${body}`,
  });
}

/* ------------------------------------------------------------------------- */

export function streakSvg(st: Streaks, style: CardStyle, firstDate?: string): string {
  const W = 760;
  const H = 210;
  const col = W / 3;
  const { palette } = style;
  const r = 50;
  const C = 2 * Math.PI * r;
  const total = odometer({ id: 'st', value: fmtNumber(st.total), x: col / 2, y: 104, fontSize: 30, color: palette.text, anchor: 'middle' });
  const current = odometer({ id: 'sc', value: String(st.current), x: col * 1.5, y: 118, fontSize: 34, color: palette.text, anchor: 'middle', delay: 300 });
  const longest = odometer({ id: 'sl', value: String(st.longest), x: col * 2.5, y: 104, fontSize: 30, color: palette.text, anchor: 'middle', delay: 500 });
  const progress = st.longest ? Math.max(0.06, Math.min(1, st.current / st.longest)) : 0.06;
  const label = (x: number, y: number, text: string, color = muted(style), size = 13, weight = 600) =>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" style="font-size:${size}px;font-weight:${weight}">${escapeXml(text)}</text>`;
  return svgDoc({
    width: W,
    height: H,
    label: `Current streak ${st.current} days, longest ${st.longest} days`,
    defs: glowFilter('gl', 3),
    css: `${total.css}${current.css}${longest.css}
      .ring{animation:ring 1.8s cubic-bezier(.2,.8,.2,1) .3s both}@keyframes ring{from{stroke-dashoffset:${C.toFixed(1)}}to{stroke-dashoffset:${(C * (1 - progress)).toFixed(1)}}}
      .flame{transform-box:fill-box;transform-origin:50% 100%;animation:flame 1.2s ease-in-out infinite}
      @keyframes flame{0%,100%{transform:scale(1) rotate(-3deg)}50%{transform:scale(1.15,1.25) rotate(3deg)}}
      .in{animation:in .8s ease-out both}@keyframes in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`,
    body: `${cardRect(W, H, style)}
  <line x1="${col}" y1="32" x2="${col}" y2="${H - 32}" stroke="${mix(palette.background, palette.text, 0.14)}"/>
  <line x1="${col * 2}" y1="32" x2="${col * 2}" y2="${H - 32}" stroke="${mix(palette.background, palette.text, 0.14)}"/>
  ${total.svg}
  ${label(col / 2, 134, 'Total contributions', palette.text, 14, 600)}
  ${label(col / 2, 156, firstDate ? `${shortDate(firstDate)} – Present` : 'Last 12 months')}
  <circle cx="${col * 1.5}" cy="105" r="${r}" fill="none" stroke="${mix(palette.background, palette.accent, 0.18)}" stroke-width="7"/>
  <circle class="ring" cx="${col * 1.5}" cy="105" r="${r}" fill="none" stroke="${palette.accent}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" transform="rotate(-90 ${col * 1.5} 105)" filter="url(#gl)"/>
  <g transform="translate(${col * 1.5} ${105 - r})"><circle r="15" fill="${palette.background}"/><text class="flame" y="7" text-anchor="middle" style="font-size:20px">🔥</text></g>
  ${current.svg}
  ${label(col * 1.5, 182, 'Current streak', palette.accent, 14, 700)}
  ${label(col * 1.5, 200, st.current ? `${shortDate(st.currentStart)} – Today` : 'Push something today!', muted(style), 12, 500)}
  ${longest.svg}
  ${label(col * 2.5, 134, 'Longest streak', palette.text, 14, 600)}
  ${label(col * 2.5, 156, st.longest ? `${shortDate(st.longestStart)} – ${shortDate(st.longestEnd)}` : '—')}`,
  });
}

/* ------------------------------------------------------------------------- */

export function rhythmSvg(weekdays: number[], months: { label: string; total: number }[], style: CardStyle): string {
  const W = 860;
  const H = 260;
  const { palette } = style;
  const maxDay = Math.max(1, ...weekdays);
  const best = weekdays.indexOf(Math.max(...weekdays));
  const base = 210;
  const barW = 34;
  const bars = weekdays
    .map((v, i) => {
      const h = Math.max(4, (v / maxDay) * 120);
      const x = 36 + i * 50;
      const isBest = i === best && v > 0;
      return `<g>
    <rect class="bar" x="${x}" y="${base - h}" width="${barW}" height="${h}" rx="7" fill="${isBest ? 'url(#hot)' : mix(palette.background, palette.primary, 0.55)}" style="animation-delay:${i * 90}ms"${isBest ? ' filter="url(#gl)"' : ''}/>
    <text class="val" x="${x + barW / 2}" y="${base - h - 8}" text-anchor="middle" fill="${isBest ? palette.accent : muted(style)}" style="font-size:12px;font-weight:700;animation-delay:${600 + i * 90}ms">${v}</text>
    <text x="${x + barW / 2}" y="${base + 20}" text-anchor="middle" fill="${isBest ? palette.text : muted(style)}" style="font-size:12px;font-weight:${isBest ? 700 : 500}">${WEEKDAYS[i]}</text>
  </g>`;
    })
    .join('');

  const px0 = 440;
  const px1 = 830;
  const py0 = 90;
  const py1 = 210;
  const maxM = Math.max(1, ...months.map((m) => m.total));
  const pts = months.map((m, i) => ({
    x: px0 + (months.length > 1 ? (i / (months.length - 1)) * (px1 - px0) : 0),
    y: py1 - (m.total / maxM) * (py1 - py0),
    ...m,
  }));
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const area = pts.length ? `${line} L${pts[pts.length - 1].x.toFixed(1)} ${py1} L${pts[0].x.toFixed(1)} ${py1} Z` : '';
  const dots = pts
    .map(
      (p, i) =>
        `<circle class="dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${palette.background}" stroke="${palette.primary}" stroke-width="2.5" style="animation-delay:${400 + i * 110}ms"/>
    <text x="${p.x.toFixed(1)}" y="${py1 + 20}" text-anchor="middle" fill="${muted(style)}" style="font-size:11px">${p.label}</text>`,
    )
    .join('');

  return svgDoc({
    width: W,
    height: H,
    label: `Most productive day: ${WEEKDAYS[best]}`,
    defs: `${glowFilter('gl', 3)}
    <linearGradient id="hot" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${palette.primary}"/><stop offset="1" stop-color="${palette.accent}"/></linearGradient>
    <linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${palette.primary}" stop-opacity=".35"/><stop offset="1" stop-color="${palette.primary}" stop-opacity="0"/></linearGradient>`,
    css: `.bar{transform-box:fill-box;transform-origin:50% 100%;animation:grow 1s cubic-bezier(.2,.9,.3,1.25) both}@keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
      .val,.areaf{animation:fade .6s ease-out both}@keyframes fade{from{opacity:0}to{opacity:1}}
      .line{stroke-dasharray:1;stroke-dashoffset:1;animation:draw 2.2s ease-out .2s forwards}@keyframes draw{to{stroke-dashoffset:0}}
      .areaf{animation-delay:1.2s}
      .dot{transform-box:fill-box;transform-origin:center;animation:pop .4s cubic-bezier(.3,1.6,.5,1) both}@keyframes pop{from{transform:scale(0)}to{transform:scale(1)}}`,
    body: `${cardRect(W, H, style)}
  <text x="32" y="40" fill="${palette.text}" style="font-size:16px;font-weight:700">Weekly rhythm</text>
  <text x="32" y="62" fill="${muted(style)}" style="font-size:13px">Most productive on <tspan fill="${palette.accent}" font-weight="700">${WEEKDAYS[best]}s</tspan></text>
  ${bars}
  <line x1="410" y1="36" x2="410" y2="${H - 30}" stroke="${mix(palette.background, palette.text, 0.12)}"/>
  <text x="${px0}" y="40" fill="${palette.text}" style="font-size:16px;font-weight:700">Monthly activity</text>
  <text x="${px0}" y="62" fill="${muted(style)}" style="font-size:13px">Contributions per month, last 12 months</text>
  ${area ? `<path class="areaf" d="${area}" fill="url(#area)"/>` : ''}
  ${line ? `<path class="line" d="${line}" pathLength="1" fill="none" stroke="${palette.primary}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" filter="url(#gl)"/>` : ''}
  ${dots}`,
  });
}

/* ------------------------------------------------------------------------- */

const RANK_GRADIENTS: Record<string, [string, string]> = {
  SS: ['#ff7ad9', '#7c5cff'],
  S: ['#ffe27a', '#c9921e'],
  'A+': ['#f4f6fa', '#8b95a7'],
  A: ['#e7ebf0', '#9aa3b2'],
  B: ['#f2b98b', '#a4592b'],
  C: ['#d9b7a3', '#7f5440'],
  '?': ['#9aa1ad', '#5d636e'],
};
const rankId = (r: string) => `rk${r.replace('+', 'p').replace('?', 'x')}`;

export function trophiesSvg(list: Trophy[], style: CardStyle, showLocked = true): string {
  const items = showLocked ? list : list.filter((t) => t.rank !== '?');
  const cols = 5;
  const cw = 160;
  const ch = 158;
  const gap = 8;
  const rows = Math.max(1, Math.ceil(items.length / cols));
  const W = 860;
  const H = rows * ch + (rows - 1) * gap + 20;
  const { palette } = style;
  const defs = [
    ...Object.entries(RANK_GRADIENTS).map(
      ([r, [a, b]]) => `<linearGradient id="${rankId(r)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`,
    ),
    ...items.map((_, i) => shineGradient(`sh${i}`, 4, (i % cols) * 0.35 + Math.floor(i / cols) * 0.2)),
  ].join('');
  const cells = items
    .map((t, i) => {
      const x = 10 + (i % cols) * (cw + gap);
      const y = 10 + Math.floor(i / cols) * (ch + gap);
      const locked = t.rank === '?';
      const g = `url(#${rankId(t.rank)})`;
      const border = locked ? mix(palette.background, palette.text, 0.14) : mix(palette.background, RANK_GRADIENTS[t.rank][1], 0.7);
      return `<g class="tr" style="animation-delay:${i * 90}ms"${locked ? ' opacity="0.55"' : ''}>
    <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="${Math.min(style.radius, 14)}" fill="${mix(palette.background, palette.text, 0.035)}" stroke="${border}"/>
    <g transform="translate(${x + cw / 2} ${y + 54})">
      <path d="M-20 -28 H20 V-12 C20 4 10 12 0 12 C-10 12 -20 4 -20 -12 Z" fill="${g}"/>
      <path d="M-20 -22 C-32 -22 -32 -2 -15 0 M20 -22 C32 -22 32 -2 15 0" fill="none" stroke="${g}" stroke-width="4"/>
      <rect x="-4" y="12" width="8" height="9" fill="${g}"/>
      <rect x="-15" y="21" width="30" height="7" rx="2" fill="${g}"/>
      <text y="-4" text-anchor="middle" fill="#1d1d1f" style="font-size:${t.rank.length > 1 ? 13 : 16}px;font-weight:900">${escapeXml(locked ? '?' : t.rank)}</text>
    </g>
    <text x="${x + cw / 2}" y="${y + 106}" text-anchor="middle" fill="${palette.text}" style="font-size:14px;font-weight:700">${escapeXml(`${t.icon} ${t.title}`)}</text>
    <text x="${x + cw / 2}" y="${y + 126}" text-anchor="middle" fill="${muted(style)}" style="font-size:12px">${escapeXml(truncate(`${fmtNumber(t.value)} ${t.label}`, 24))}</text>
    <text x="${x + cw / 2}" y="${y + 144}" text-anchor="middle" fill="${muted(style)}" style="font-size:10.5px;opacity:.8">${t.next !== undefined ? escapeXml(`next at ${fmtNumber(t.next)}`) : 'max rank'}</text>
    ${locked ? '' : `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="${Math.min(style.radius, 14)}" fill="url(#sh${i})"/>`}
  </g>`;
    })
    .join('\n  ');
  return svgDoc({
    width: W,
    height: H,
    label: `Trophies: ${items.filter((t) => t.rank !== '?').length} unlocked`,
    defs,
    css: `.tr{transform-box:fill-box;transform-origin:center;animation:tr .6s cubic-bezier(.3,1.5,.5,1) both}@keyframes tr{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}`,
    body: cells,
  });
}

/* ------------------------------------------------------------------------- */

export function levelSvg(lv: Level, style: CardStyle): string {
  const W = 860;
  const H = 140;
  const { palette } = style;
  const progress = Math.max(0.03, Math.min(1, (lv.xp - lv.floor) / Math.max(1, lv.next - lv.floor)));
  const barX = 160;
  const barW = 670;
  const fillW = barW * progress;
  const num = odometer({ id: 'lv', value: String(lv.level), x: 74, y: 86, fontSize: 30, color: palette.text, anchor: 'middle' });
  return svgDoc({
    width: W,
    height: H,
    label: `Level ${lv.level}: ${lv.title}`,
    defs: `${flowingGradient('xp', [palette.primary, palette.accent, palette.primary], 3)}${glowFilter('gl', 3)}`,
    css: `${num.css}
      .fill{transform-box:fill-box;transform-origin:0 50%;animation:fill 2s cubic-bezier(.2,.8,.2,1) .3s both}@keyframes fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
      .in{animation:in .8s ease-out both}@keyframes in{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}`,
    body: `${cardRect(W, H, style)}
  <circle cx="74" cy="70" r="46" fill="${mix(palette.background, palette.primary, 0.12)}"/>
  <circle cx="74" cy="70" r="52" fill="none" stroke="url(#xp)" stroke-width="3" stroke-dasharray="10 7" filter="url(#gl)">
    <animateTransform attributeName="transform" type="rotate" from="0 74 70" to="360 74 70" dur="14s" repeatCount="indefinite"/>
  </circle>
  <text x="74" y="50" text-anchor="middle" fill="${palette.accent}" style="font-size:12px;font-weight:800;letter-spacing:.12em">LV</text>
  ${num.svg}
  <g class="in">
    <text x="${barX}" y="52" fill="${palette.text}" style="font-size:22px;font-weight:800">${escapeXml(lv.title)}</text>
    <text x="${barX}" y="76" fill="${muted(style)}" style="font-size:13px">${fmtNumber(lv.xp)} XP earned from commits, stars, pull requests and followers</text>
  </g>
  <rect x="${barX}" y="92" width="${barW}" height="14" rx="7" fill="${mix(palette.background, palette.text, 0.1)}"/>
  <rect class="fill" x="${barX}" y="92" width="${fillW.toFixed(1)}" height="14" rx="7" fill="url(#xp)" filter="url(#gl)"/>
  <circle r="4" fill="#fff"><animateMotion dur="2.4s" repeatCount="indefinite" path="M${barX + 6} 99 H${(barX + Math.max(12, fillW) - 6).toFixed(1)}"/></circle>
  <text x="${barX + barW}" y="126" text-anchor="end" fill="${muted(style)}" style="font-size:12px">${fmtNumber(lv.xp - lv.floor)} / ${fmtNumber(lv.next - lv.floor)} XP to level ${lv.level + 1}</text>`,
  });
}
