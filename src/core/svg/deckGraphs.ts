/** Deck contribution heatmap (best-day callout, scanning beam) and the 90-day heartbeat. */
import { mix } from '../color';
import { MONTHS } from '../metrics';
import type { Contributions } from '../types';
import { fmtNumber, MONO, odometer } from './anim';
import { type CardStyle, escapeXml } from './common';
import { DECK_W, deckColors, deckFrame, deckTile } from './deck';
import { toGrid } from './graph';

const shortDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
};

function noData(title: string, label: string, style: CardStyle): string {
  const c = deckColors(style);
  return deckFrame({
    height: 130,
    style,
    label,
    title,
    body: `<text x="26" y="86" class="mono" fill="${c.muted}" style="font-size:13px">Add a GitHub token to load your contribution calendar.</text>`,
  });
}

/* ------------------------------------------------------------------------- */

export function deckHeatmapSvg(data: Contributions, style: CardStyle): string {
  if (!data.weeks.length) return noData('Contributions', 'Contributions', style);
  const c = deckColors(style);
  const { cells, cols } = toGrid(data);
  const cell = 11.5;
  const gap = 3;
  const step = cell + gap;
  const left = 70;
  const top = 86;
  const H = top + 7 * step + 40;
  const levels = [mix(c.surface, c.text, 0.07), mix(c.surface, c.accent, 0.32), mix(c.surface, c.accent, 0.55), mix(c.surface, c.accent, 0.78), c.accent];
  const active = cells.filter((d) => d.count > 0).length;
  const best = cells.reduce((a, b) => (b.count > a.count ? b : a), cells[0]);

  let lastMonth = -1;
  const months: string[] = [];
  for (let col = 0; col < cols - 1; col++) {
    const first = cells.find((d) => d.col === col);
    if (!first) continue;
    const m = new Date(`${first.date}T00:00:00Z`).getUTCMonth();
    if (m !== lastMonth) {
      months.push(`<text x="${left + col * step}" y="${top - 10}" class="mono" fill="${c.faint}" style="font-size:10.5px">${MONTHS[m]}</text>`);
      lastMonth = m;
    }
  }
  const rects = cells
    .map((d) => `<rect class="cl" x="${left + d.col * step}" y="${top + d.row * step}" width="${cell}" height="${cell}" rx="2.5" fill="${levels[Math.max(0, Math.min(4, d.level))]}" style="animation-delay:${d.col * 14}ms"><title>${d.count} on ${d.date}</title></rect>`)
    .join('');

  const bx = left + best.col * step;
  const by = top + best.row * step;
  const callText = `best day · ${best.count} on ${shortDate(best.date)}`;
  const callW = callText.length * 6.6 + 18;
  const callX = Math.min(DECK_W - 26 - callW, Math.max(left, bx + cell / 2 - callW / 2));
  const callout = best.count
    ? `<line x1="${bx + cell / 2}" y1="58" x2="${bx + cell / 2}" y2="${by - 2}" stroke="${c.text}" stroke-opacity=".5" stroke-dasharray="2 3"/>
    <rect x="${callX.toFixed(1)}" y="44" width="${callW.toFixed(1)}" height="18" rx="9" fill="${c.accent}"/>
    <text x="${(callX + callW / 2).toFixed(1)}" y="57" text-anchor="middle" class="mono" fill="#fff" style="font-size:10.5px;font-weight:700">${escapeXml(callText)}</text>
    <rect x="${bx - 2.5}" y="${by - 2.5}" width="${cell + 5}" height="${cell + 5}" rx="4" fill="none" stroke="${c.text}" stroke-width="1.6" class="ping"/>`
    : '';

  const days = ['', 'Mon', '', 'Wed', '', 'Fri', ''];
  const dayLabels = days.map((d, i) => (d ? `<text x="${left - 12}" y="${top + i * step + 9}" text-anchor="end" class="mono" fill="${c.faint}" style="font-size:10.5px">${d}</text>` : '')).join('');
  const gridW = cols * step;
  const legendX = DECK_W - 26 - 5 * 14 - 70;
  const legend = `<text x="${legendX}" y="${H - 14}" class="mono" fill="${c.faint}" style="font-size:10.5px">less</text>
    ${levels.map((l, i) => `<rect x="${legendX + 32 + i * 14}" y="${H - 23}" width="11" height="11" rx="2.5" fill="${l}"/>`).join('')}
    <text x="${legendX + 32 + 5 * 14 + 4}" y="${H - 14}" class="mono" fill="${c.faint}" style="font-size:10.5px">more</text>`;
  const right = `<text x="${DECK_W - 26}" y="36" text-anchor="end" class="mono" fill="${c.muted}" style="font-size:11.5px"><tspan fill="${c.text}" font-weight="700">${fmtNumber(data.total)}</tspan> in the last year · <tspan fill="${c.text}" font-weight="700">${active}</tspan> active days</text>`;

  return deckFrame({
    height: H,
    style,
    label: 'Contributions',
    sub: 'last 12 months',
    title: `${data.total} contributions in the last year`,
    right,
    defs: `<linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="${c.accent}" stop-opacity="0"/><stop offset=".5" stop-color="${c.accent}" stop-opacity=".35"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></linearGradient>
      <clipPath id="gridclip"><rect x="${left - 4}" y="${top - 4}" width="${gridW + 8}" height="${7 * step + 8}"/></clipPath>`,
    css: `.cl{transform-box:fill-box;transform-origin:center;animation:cl .45s cubic-bezier(.3,1.5,.5,1) both}@keyframes cl{from{transform:scale(0);opacity:0}}
      .beam{animation:beam 5.5s ease-in-out infinite}@keyframes beam{0%{transform:translateX(-60px)}70%,100%{transform:translateX(${gridW + 60}px)}}
      .ping{transform-box:fill-box;transform-origin:center;animation:ping 1.8s ease-out infinite}@keyframes ping{0%{transform:scale(1);opacity:1}100%{transform:scale(1.9);opacity:0}}`,
    body: `${months.join('')}${dayLabels}
    ${rects}
    <g clip-path="url(#gridclip)"><rect class="beam" x="${left - 40}" y="${top - 4}" width="40" height="${7 * step + 8}" fill="url(#beam)"/></g>
    ${callout}
    ${legend}`,
  });
}

/* ------------------------------------------------------------------------- */

export function heartbeatSvg(data: Contributions, style: CardStyle): string {
  if (!data.weeks.length) return noData('Heartbeat', 'Heartbeat', style);
  const c = deckColors(style);
  const H = 214;
  const days = data.weeks.flat().slice(-90);
  const total = days.reduce((s, d) => s + d.count, 0);
  const peak = days.reduce((a, b) => (b.count > a.count ? b : a), days[0]);
  const maxC = Math.max(1, peak.count);
  const x0 = 26;
  const x1 = 640;
  const base = 128;
  const dx = (x1 - x0) / days.length;
  // ECG-like beat per day: small P bump, QRS spike scaled by contributions, T wave.
  let d = `M${x0} ${base}`;
  days.forEach((day, i) => {
    const x = x0 + i * dx;
    const amp = day.count ? 10 + (day.count / maxC) * 58 : 2;
    d += ` L${(x + dx * 0.25).toFixed(1)} ${base} L${(x + dx * 0.35).toFixed(1)} ${(base - amp * 0.12).toFixed(1)} L${(x + dx * 0.45).toFixed(1)} ${base} L${(x + dx * 0.52).toFixed(1)} ${(base + amp * 0.18).toFixed(1)} L${(x + dx * 0.6).toFixed(1)} ${(base - amp).toFixed(1)} L${(x + dx * 0.68).toFixed(1)} ${(base + amp * 0.3).toFixed(1)} L${(x + dx * 0.76).toFixed(1)} ${base} L${(x + dx).toFixed(1)} ${base}`;
  });
  const grid = [
    ...Array.from({ length: 10 }, (_, i) => `<line x1="${(x0 + (i * (x1 - x0)) / 9).toFixed(1)}" y1="60" x2="${(x0 + (i * (x1 - x0)) / 9).toFixed(1)}" y2="${base + 44}" stroke="${c.border}" stroke-opacity=".6"/>`),
    ...[70, 99, 128, 157].map((y) => `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${c.border}" stroke-opacity=".6"/>`),
  ].join('');
  const bpm = total / (days.length / 7);
  const od = odometer({ id: 'bpm', value: bpm.toFixed(1), x: 682, y: 146, fontSize: 34, color: c.text, font: MONO, delay: 400 });
  const right = `<text x="${DECK_W - 26}" y="36" text-anchor="end" class="mono" fill="${c.muted}" style="font-size:11.5px">${fmtNumber(total)} contributions · peak ${peak.count} on ${shortDate(peak.date)}</text>`;
  const heart = `<g transform="translate(682 92)"><g class="heart"><g transform="scale(.62)" fill="${c.accent}"><path d="M12 21s-8.5-4.9-8.5-11A4.8 4.8 0 0 1 12 7a4.8 4.8 0 0 1 8.5 3c0 6.1-8.5 11-8.5 11Z"/></g></g></g>`;
  return deckFrame({
    height: H,
    style,
    label: 'Heartbeat',
    sub: 'last 90 days',
    title: `${total} contributions in the last 90 days`,
    right,
    defs: `<filter id="hb" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
    css: `${od.css}
      .ecg{stroke-dasharray:1;stroke-dashoffset:1;animation:ecg 3.2s cubic-bezier(.4,0,.2,1) .2s forwards}@keyframes ecg{to{stroke-dashoffset:0}}
      .heart{transform-box:fill-box;transform-origin:center;animation:beat 1.1s ease-in-out infinite}@keyframes beat{0%,40%,100%{transform:scale(1)}15%{transform:scale(1.22)}28%{transform:scale(1.08)}}`,
    body: `${grid}
    <path class="ecg" d="${d}" pathLength="1" fill="none" stroke="${c.accent}" stroke-width="1.8" stroke-linejoin="round" filter="url(#hb)"/>
    <circle r="3.5" fill="#fff"><animateMotion dur="6s" repeatCount="indefinite" begin="3.4s" path="${d}"/></circle>
    <text x="${x0}" y="${H - 18}" class="mono" fill="${c.faint}" style="font-size:10.5px">${shortDate(days[0].date)}</text>
    <text x="${x1}" y="${H - 18}" text-anchor="end" class="mono" fill="${c.faint}" style="font-size:10.5px">${shortDate(days[days.length - 1].date)} · today</text>
    ${deckTile(664, 62, 210, 124, c)}
    ${heart}
    <text x="702" y="104" class="mono" fill="${c.muted}" style="font-size:10.5px;letter-spacing:.14em">BPM*</text>
    ${od.svg}
    <text x="682" y="166" class="mono" fill="${c.faint}" style="font-size:9.5px">*contributions</text>
    <text x="682" y="178" class="mono" fill="${c.faint}" style="font-size:9.5px">per week, on average</text>`,
  });
}

