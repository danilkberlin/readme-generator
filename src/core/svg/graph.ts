/** Animated contribution graphs: diagonal wave, snake that eats contributions, isometric 3D city. */
import { mix } from '../color';
import type { ContributionDay, Contributions } from '../types';
import { fmtNumber, odometer, svgDoc } from './anim';
import { type CardStyle, escapeXml } from './common';

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;

export interface GridCell extends ContributionDay {
  col: number;
  row: number;
}

/** Flattens the calendar into grid cells (column = week, row = weekday). */
export function toGrid(data: Contributions): { cells: GridCell[]; cols: number } {
  const weeks = data.weeks.slice(-53);
  const cells: GridCell[] = [];
  weeks.forEach((week, col) =>
    week.forEach((day) => cells.push({ ...day, col, row: new Date(`${day.date}T00:00:00Z`).getUTCDay() })),
  );
  return { cells, cols: weeks.length };
}

export const levelColors = (style: CardStyle) => [
  mix(style.palette.background, style.palette.text, 0.09),
  mix(style.palette.background, style.palette.primary, 0.35),
  mix(style.palette.background, style.palette.primary, 0.6),
  mix(style.palette.background, style.palette.primary, 0.82),
  style.palette.primary,
];

function emptyCard(title: string, style: CardStyle): string {
  return svgDoc({
    width: 800,
    height: 110,
    label: title,
    body: `<rect x="0.5" y="0.5" width="799" height="109" rx="${style.radius}" fill="${style.palette.background}" stroke="${mix(style.palette.background, style.palette.text, 0.14)}"/>
  <text x="25" y="42" fill="${style.palette.primary}" style="font-size:18px;font-weight:600">${escapeXml(title)}</text>
  <text x="25" y="76" fill="${mix(style.palette.text, style.palette.background, 0.35)}" style="font-size:14px">Add a GitHub token to load your contribution calendar (GraphQL API).</text>`,
  });
}

function frameRect(w: number, h: number, style: CardStyle): string {
  return `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${style.radius}" fill="${style.palette.background}" stroke="${mix(style.palette.background, style.palette.text, 0.14)}"/>`;
}

/* ------------------------------------------------------------------------- */
/* Wave heatmap                                                               */
/* ------------------------------------------------------------------------- */

export function waveHeatmapSvg(title: string, data: Contributions, style: CardStyle): string {
  if (!data.weeks.length) return emptyCard(title || 'Contribution graph', style);
  const { cells, cols } = toGrid(data);
  const colors = levelColors(style);
  const left = 24;
  const top = 64;
  const w = left + cols * STEP + 20;
  const h = top + 7 * STEP + 22;
  const total = odometer({ id: 'tot', value: fmtNumber(data.total), x: w - 24, y: 40, fontSize: 22, color: style.palette.primary, anchor: 'end' });
  const rects = cells
    .map((c) => {
      const d = (c.col + c.row) * 22;
      return `<rect class="c" x="${left + c.col * STEP}" y="${top + c.row * STEP}" width="${CELL}" height="${CELL}" rx="2.5" fill="${colors[Math.max(0, Math.min(4, c.level))]}" style="animation-delay:${d}ms,${1400 + d}ms"><title>${c.count} on ${c.date}</title></rect>`;
    })
    .join('');
  return svgDoc({
    width: w,
    height: h,
    label: `${data.total} contributions in the last year`,
    css: `.c{transform-box:fill-box;transform-origin:center;animation:pop .5s cubic-bezier(.3,1.6,.5,1) both,shimmer 5s ease-in-out infinite}
      @keyframes pop{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
      @keyframes shimmer{0%,12%,100%{opacity:1}6%{opacity:.45}}
      ${total.css}`,
    body: `${frameRect(w, h, style)}
  <text x="24" y="38" fill="${style.palette.primary}" style="font-size:18px;font-weight:600">${escapeXml(title || 'Contributions in the last year')}</text>
  ${total.svg}
  ${rects}`,
  });
}

/* ------------------------------------------------------------------------- */
/* Snake                                                                      */
/* ------------------------------------------------------------------------- */

interface Point {
  col: number;
  row: number;
}

/** Boustrophedon tour over all non-empty cells using Manhattan moves (one cell per step). */
export function snakePath(cells: GridCell[], cols: number): Point[] {
  const targets = cells
    .filter((c) => c.level > 0)
    .sort((a, b) => a.col - b.col || (a.col % 2 === 0 ? a.row - b.row : b.row - a.row));
  const path: Point[] = [{ col: -1, row: 0 }];
  let cur = path[0];
  const stepTo = (to: Point) => {
    while (cur.col !== to.col) {
      cur = { col: cur.col + Math.sign(to.col - cur.col), row: cur.row };
      path.push(cur);
    }
    while (cur.row !== to.row) {
      cur = { col: cur.col, row: cur.row + Math.sign(to.row - cur.row) };
      path.push(cur);
    }
  };
  for (const t of targets) stepTo(t);
  stepTo({ col: cols + 6, row: cur.row });
  return path;
}

export function snakeSvg(title: string, data: Contributions, style: CardStyle, snakeLength = 6, stepMs = 70): string {
  if (!data.weeks.length) return emptyCard(title || 'Contribution snake', style);
  const { cells, cols } = toGrid(data);
  const colors = levelColors(style);
  const left = 24;
  const top = 56;
  const w = left + cols * STEP + 20;
  const h = top + 7 * STEP + 20;
  const path = snakePath(cells, cols);
  const n = path.length;
  const totalMs = (n - 1) * stepMs + 1500;
  const moveMs = (n - 1) * stepMs;
  const pct = (ms: number) => ((ms / totalMs) * 100).toFixed(3);
  const center = (p: Point) => `${left + p.col * STEP + CELL / 2},${top + p.row * STEP + CELL / 2}`;

  const firstVisit = new Map<string, number>();
  path.forEach((p, i) => {
    const key = `${p.col}:${p.row}`;
    if (!firstVisit.has(key)) firstVisit.set(key, i);
  });

  const css: string[] = [];
  const rects = cells
    .map((c, idx) => {
      const color = colors[Math.max(0, Math.min(4, c.level))];
      const visit = c.level > 0 ? firstVisit.get(`${c.col}:${c.row}`) : undefined;
      let cls = '';
      if (visit !== undefined) {
        const t = visit * stepMs;
        css.push(`@keyframes e${idx}{0%,${pct(t)}%{fill:${color}}${pct(t + 60)}%,${pct(moveMs + 200)}%{fill:${colors[0]}}100%{fill:${color}}}.e${idx}{animation:e${idx} ${totalMs}ms linear infinite}`);
        cls = ` class="e${idx}"`;
      }
      return `<rect${cls} x="${left + c.col * STEP}" y="${top + c.row * STEP}" width="${CELL}" height="${CELL}" rx="2.5" fill="${color}"/>`;
    })
    .join('');

  // Each segment follows the same route, delayed by its index (equal time per step).
  const segments = Array.from({ length: snakeLength }, (_, i) => {
    const values = [...Array(i).fill(path[0]), ...path.slice(0, n - i), ...Array(Math.max(0, i - (n - i))).fill(path[n - 1])].slice(0, n);
    const size = CELL + 2 - i * 0.9;
    const color = mix(style.palette.accent, style.palette.primary, i / Math.max(1, snakeLength - 1));
    const keyTimes = values.map((_, k) => ((k * stepMs) / totalMs).toFixed(4));
    return `<rect x="${-size / 2}" y="${-size / 2}" width="${size.toFixed(1)}" height="${size.toFixed(1)}" rx="${(size / 2.6).toFixed(1)}" fill="${color}">
      <animateMotion dur="${totalMs}ms" repeatCount="indefinite" calcMode="linear" values="${values.map(center).join(';')};${center(path[n - 1])}" keyTimes="${keyTimes.join(';')};1"/>
    </rect>`;
  }).reverse();

  return svgDoc({
    width: w,
    height: h,
    label: `Snake eating ${data.total} contributions`,
    css: css.join('\n'),
    body: `${frameRect(w, h, style)}
  <text x="24" y="36" fill="${style.palette.primary}" style="font-size:18px;font-weight:600">${escapeXml(title || `🐍 ${fmtNumber(data.total)} contributions eaten this year`)}</text>
  ${rects}
  ${segments.join('\n  ')}`,
  });
}

/* ------------------------------------------------------------------------- */
/* Isometric 3D city                                                          */
/* ------------------------------------------------------------------------- */

export function citySvg(title: string, data: Contributions, style: CardStyle): string {
  if (!data.weeks.length) return emptyCard(title || 'Contribution city', style);
  const { cells } = toGrid(data);
  const colors = levelColors(style);
  const a = 6.4;
  const b = 3.7;
  const maxCount = Math.max(1, ...cells.map((c) => c.count));
  const maxH = 64;
  const w = 820;
  const ox = 120;
  const oy = 120;
  const h = Math.round(oy + (53 + 7) * b + 40);
  const shade = (c: string, k: number) => mix(c, '#000000', k);

  const prisms = [...cells]
    .sort((p, q) => p.col + p.row - (q.col + q.row) || p.col - q.col)
    .map((c) => {
      const X = ox + (c.col - c.row) * a + 6 * a;
      const Y = oy + (c.col + c.row) * b;
      const height = c.count === 0 ? 1.5 : 3 + Math.pow(c.count / maxCount, 0.6) * maxH;
      const color = colors[Math.max(0, Math.min(4, c.level))];
      const pt = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;
      const top = [pt(X, Y - height), pt(X + a, Y + b - height), pt(X, Y + 2 * b - height), pt(X - a, Y + b - height)].join(' ');
      const leftFace = [pt(X - a, Y + b - height), pt(X, Y + 2 * b - height), pt(X, Y + 2 * b), pt(X - a, Y + b)].join(' ');
      const rightFace = [pt(X, Y + 2 * b - height), pt(X + a, Y + b - height), pt(X + a, Y + b), pt(X, Y + 2 * b)].join(' ');
      const delay = (c.col + c.row) * 16;
      return `<g class="p" style="animation-delay:${delay}ms"><polygon points="${leftFace}" fill="${shade(color, 0.18)}"/><polygon points="${rightFace}" fill="${shade(color, 0.32)}"/><polygon points="${top}" fill="${color}"/><title>${c.count} on ${c.date}</title></g>`;
    })
    .join('');

  const best = [...cells].sort((p, q) => q.count - p.count)[0];
  const total = odometer({ id: 'ct', value: fmtNumber(data.total), x: 28, y: 76, fontSize: 30, color: style.palette.primary });
  const muted = mix(style.palette.text, style.palette.background, 0.35);
  return svgDoc({
    width: w,
    height: h,
    label: `3D contribution city: ${data.total} contributions`,
    css: `.p{transform-box:fill-box;transform-origin:50% 100%;animation:rise .9s cubic-bezier(.2,.9,.3,1.2) both}
      @keyframes rise{from{transform:scaleY(0);opacity:0}to{transform:scaleY(1);opacity:1}}
      ${total.css}`,
    body: `${frameRect(w, h, style)}
  <text x="28" y="38" fill="${style.palette.text}" style="font-size:16px;font-weight:600">${escapeXml(title || 'Contribution city')}</text>
  ${total.svg}
  <text x="28" y="100" fill="${muted}" style="font-size:13px">contributions in the last year</text>
  ${best && best.count > 0 ? `<text x="28" y="124" fill="${muted}" style="font-size:13px">Busiest day: <tspan fill="${style.palette.accent}" font-weight="700">${best.count}</tspan> on ${best.date}</text>` : ''}
  <g transform="translate(225 0)">${prisms}</g>`,
  });
}
