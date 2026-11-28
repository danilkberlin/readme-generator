import { contrastRatio, mix, safeColor } from '../color';
import type { Align, Contributions, GitHubStats, LanguageStat, NowPlaying, RepoInfo, WakaTimeStats } from '../types';
import {
  type CardStyle,
  delay,
  escapeXml,
  FONT,
  fadeClass,
  fmt,
  frame,
  growClass,
  icon,
  truncate,
  wrap,
} from './common';

/* ------------------------------------------------------------------------- */
/* Banner                                                                     */
/* ------------------------------------------------------------------------- */

export interface BannerOptions {
  greeting: string;
  name: string;
  subtitle: string;
  shape: 'wave' | 'gradient' | 'minimal';
  align: Align;
}

/** Picks white or near-black, whichever reads better on both gradient ends. */
function onColor(a: string, b: string): string {
  const score = (c: string) => Math.min(contrastRatio(c, a), contrastRatio(c, b));
  return score('#ffffff') >= score('#111111') ? '#ffffff' : '#111111';
}

export function bannerSvg(o: BannerOptions, style: CardStyle): string {
  const { palette, animations, radius } = style;
  const w = 1200;
  const h = o.shape === 'minimal' ? 200 : o.shape === 'wave' ? 260 : 240;
  const x = o.align === 'left' ? 70 : o.align === 'right' ? w - 70 : w / 2;
  const anchor = o.align === 'left' ? 'start' : o.align === 'right' ? 'end' : 'middle';
  const minimal = o.shape === 'minimal';
  const fg = minimal ? palette.primary : onColor(palette.primary, palette.accent);
  const sub = minimal ? palette.text : fg;
  const nameText = truncate(o.name, 34);

  let background: string;
  if (o.shape === 'wave') {
    background = `
  <path fill="url(#g)" d="M0 0H1200V200C1080 245 960 252 840 228S600 186 480 194 240 248 120 242 0 212 0 212Z">
    ${animations ? '<animate attributeName="d" dur="8s" repeatCount="indefinite" values="M0 0H1200V200C1080 245 960 252 840 228S600 186 480 194 240 248 120 242 0 212 0 212Z;M0 0H1200V218C1080 200 960 186 840 200S600 236 480 230 240 190 120 200 0 226 0 226Z;M0 0H1200V200C1080 245 960 252 840 228S600 186 480 194 240 248 120 242 0 212 0 212Z"/>' : ''}
  </path>`;
  } else if (o.shape === 'gradient') {
    background = `<rect x="0" y="0" width="${w}" height="${h}" rx="${radius * 2}" fill="url(#g)" />`;
  } else {
    background = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${radius * 2}" fill="${palette.background}" stroke="${mix(palette.background, palette.text, 0.14)}" stroke-width="2" />
  <rect x="${anchor === 'middle' ? w / 2 - 60 : anchor === 'start' ? x : x - 120}" y="${h - 46}" width="120" height="5" rx="2.5" fill="${palette.accent}" />`;
  }

  const textY = o.shape === 'wave' ? 62 : minimal ? 64 : 82;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeXml(`${o.greeting} ${o.name}`)}">
  <title>${escapeXml(`${o.greeting} ${o.name}`.trim())}</title>
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${palette.primary}" />
      <stop offset="1" stop-color="${palette.accent}" />
    </linearGradient>
  </defs>
  <style>
    text { font-family: ${FONT}; }
    ${animations ? '.in { opacity: 0; animation: up .8s ease-out forwards; } @keyframes up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } } @media (prefers-reduced-motion: reduce) { .in { animation: none; opacity: 1; } }' : ''}
  </style>
  ${background}
  <text x="${x}" y="${textY}" text-anchor="${anchor}" font-size="24" fill="${sub}" opacity="0.9" class="in">${escapeXml(o.greeting)}</text>
  <text x="${x}" y="${textY + 58}" text-anchor="${anchor}" font-size="54" font-weight="800" fill="${fg}" class="in"${animations ? ' style="animation-delay:150ms"' : ''}>${escapeXml(nameText)}</text>
  <text x="${x}" y="${textY + 96}" text-anchor="${anchor}" font-size="22" fill="${sub}" opacity="0.85" class="in"${animations ? ' style="animation-delay:300ms"' : ''}>${escapeXml(truncate(o.subtitle, 80))}</text>
</svg>`;
}

/* ------------------------------------------------------------------------- */
/* GitHub stats                                                               */
/* ------------------------------------------------------------------------- */

export interface StatsOptions {
  title: string;
  rows: { key: 'stars' | 'commits' | 'prs' | 'issues' | 'contributedTo' | 'followers'; label: string }[];
}

const STAT_ICONS = {
  stars: 'star',
  commits: 'commit',
  prs: 'pr',
  issues: 'issue',
  contributedTo: 'repo',
  followers: 'people',
} as const;

/** A playful grade from weighted activity, similar in spirit to github-readme-stats. */
export function grade(stats: GitHubStats): { letter: string; progress: number } {
  const score =
    (stats.commits ?? 0) * 1 + (stats.prs ?? 0) * 3 + (stats.issues ?? 0) * 1 + stats.stars * 4 + stats.followers * 2;
  const levels: [number, string][] = [
    [6000, 'S'],
    [3000, 'A+'],
    [1500, 'A'],
    [700, 'A-'],
    [300, 'B+'],
    [100, 'B'],
    [0, 'C'],
  ];
  const index = levels.findIndex(([min]) => score >= min);
  const [min, letter] = levels[index];
  const next = index > 0 ? levels[index - 1][0] : min * 1.5;
  const progress = Math.min(1, Math.max(0.08, (score - min) / Math.max(1, next - min)));
  return { letter, progress };
}

export function statsSvg(o: StatsOptions, stats: GitHubStats, style: CardStyle): string {
  const { palette } = style;
  const width = 495;
  const rows = o.rows;
  const height = Math.max(160, 62 + rows.length * 26 + 18);
  const body = rows
    .map((row, i) => {
      const y = 62 + i * 26;
      const value = stats[row.key];
      return `<g class="${fadeClass(style).trim()}"${delay(style, 150 + i * 120)}>
    ${icon(STAT_ICONS[row.key], 25, y - 12, palette.accent)}
    <text x="50" y="${y}" class="text">${escapeXml(row.label)}:</text>
    <text x="275" y="${y}" class="text bold">${value === undefined ? '—' : fmt(value)}</text>
  </g>`;
    })
    .join('\n  ');

  const { letter, progress } = grade(stats);
  const r = 40;
  const circumference = 2 * Math.PI * r;
  const cy = height / 2 + 8;
  const ring = `<g transform="translate(400 ${cy})">
    <circle r="${r}" fill="none" stroke="${mix(palette.background, palette.primary, 0.2)}" stroke-width="6" />
    <circle r="${r}" fill="none" stroke="${palette.primary}" stroke-width="6" stroke-linecap="round" transform="rotate(-90)"
      stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${(circumference * (1 - progress)).toFixed(1)}">
      ${style.animations ? `<animate attributeName="stroke-dashoffset" from="${circumference.toFixed(1)}" to="${(circumference * (1 - progress)).toFixed(1)}" dur="1.2s" fill="freeze" />` : ''}
    </circle>
    <text y="9" text-anchor="middle" style="font: 800 26px ${FONT}" fill="${palette.text}">${letter}</text>
  </g>`;

  return frame({ width, height, style, title: o.title, body: `${body}\n  ${ring}`, label: o.title });
}

/* ------------------------------------------------------------------------- */
/* Top languages                                                              */
/* ------------------------------------------------------------------------- */

export function languagesSvg(
  title: string,
  langs: LanguageStat[],
  layout: 'compact' | 'bars',
  style: CardStyle,
): string {
  const { palette } = style;
  const width = 350;
  const track = mix(palette.background, palette.text, 0.1);

  if (layout === 'bars') {
    const height = 55 + langs.length * 40 + 5;
    const body = langs
      .map((l, i) => {
        const y = 60 + i * 40;
        const w = Math.max(2, (l.percent / 100) * 300);
        return `<g class="${fadeClass(style).trim()}"${delay(style, 100 + i * 120)}>
    <text x="25" y="${y}" class="text">${escapeXml(truncate(l.name, 26))}</text>
    <text x="325" y="${y}" class="muted" text-anchor="end">${l.percent.toFixed(1)}%</text>
    <rect x="25" y="${y + 8}" width="300" height="8" rx="4" fill="${track}" />
    <rect x="25" y="${y + 8}" width="${w.toFixed(1)}" height="8" rx="4" fill="${l.color}" class="${growClass(style).trim()}"${delay(style, 200 + i * 120)} />
  </g>`;
      })
      .join('\n  ');
    return frame({ width, height, style, title, body, label: title });
  }

  const rows = Math.ceil(langs.length / 2);
  const height = 80 + rows * 24 + 10;
  let offset = 0;
  const segments = langs
    .map((l) => {
      const w = (l.percent / 100) * 300;
      const seg = `<rect x="${(25 + offset).toFixed(2)}" y="50" width="${Math.max(0, w).toFixed(2)}" height="10" fill="${l.color}" />`;
      offset += w;
      return seg;
    })
    .join('');
  const legend = langs
    .map((l, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 25 + col * 155;
      const y = 92 + row * 24;
      return `<g class="${fadeClass(style).trim()}"${delay(style, 200 + i * 80)}>
    <circle cx="${x + 5}" cy="${y - 4}" r="5" fill="${l.color}" />
    <text x="${x + 16}" y="${y}" class="text" style="font-size:12px">${escapeXml(truncate(l.name, 13))} <tspan class="muted">${l.percent.toFixed(1)}%</tspan></text>
  </g>`;
    })
    .join('\n  ');
  const body = `<defs><clipPath id="bar"><rect x="25" y="50" width="300" height="10" rx="5" /></clipPath></defs>
  <rect x="25" y="50" width="300" height="10" rx="5" fill="${track}" />
  <g clip-path="url(#bar)" class="${growClass(style).trim()}">${segments}</g>
  ${legend}`;
  return frame({ width, height, style, title, body, label: title });
}

/* ------------------------------------------------------------------------- */
/* Contribution heatmap                                                       */
/* ------------------------------------------------------------------------- */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function heatmapSvg(title: string, data: Contributions, style: CardStyle): string {
  const { palette } = style;
  if (data.weeks.length === 0) {
    const label = title || 'Contribution graph';
    return frame({
      width: 800,
      height: 120,
      style,
      title: label,
      label,
      body: `<text x="25" y="78" class="muted" style="font-size:14px">Add a GitHub token to load your contribution calendar (GraphQL API).</text>`,
    });
  }
  const cell = 11;
  const gap = 3;
  const left = 40;
  const top = 62;
  const weeks = data.weeks.slice(-53);
  const width = left + weeks.length * (cell + gap) + 22;
  const height = top + 7 * (cell + gap) + 34;
  const levels = [
    mix(palette.background, palette.text, 0.09),
    mix(palette.background, palette.primary, 0.35),
    mix(palette.background, palette.primary, 0.6),
    mix(palette.background, palette.primary, 0.82),
    palette.primary,
  ];

  const cells: string[] = [];
  const monthLabels: string[] = [];
  let lastMonth = -1;
  weeks.forEach((week, wi) => {
    const x = left + wi * (cell + gap);
    const first = week[0];
    if (first) {
      const month = new Date(`${first.date}T00:00:00Z`).getUTCMonth();
      if (month !== lastMonth && wi < weeks.length - 2) {
        monthLabels.push(`<text x="${x}" y="${top - 8}" class="muted">${MONTHS[month]}</text>`);
        lastMonth = month;
      }
    }
    week.forEach((day) => {
      const dow = new Date(`${day.date}T00:00:00Z`).getUTCDay();
      const y = top + dow * (cell + gap);
      const anim = style.animations ? ` class="fade" style="animation-delay:${wi * 18}ms"` : '';
      cells.push(
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${levels[Math.max(0, Math.min(4, day.level))]}"${anim}><title>${day.count} on ${day.date}</title></rect>`,
      );
    });
  });

  const dayLabels = [
    [1, 'Mon'],
    [3, 'Wed'],
    [5, 'Fri'],
  ]
    .map(([d, label]) => `<text x="${left - 8}" y="${top + (d as number) * (cell + gap) + 9}" class="muted" text-anchor="end">${label}</text>`)
    .join('');
  const legendX = width - 22 - 5 * (cell + 3) - 60;
  const legend = `<text x="${legendX}" y="${height - 12}" class="muted">Less</text>
  ${levels.map((c, i) => `<rect x="${legendX + 30 + i * (cell + 3)}" y="${height - 22}" width="${cell}" height="${cell}" rx="2.5" fill="${c}" />`).join('')}
  <text x="${legendX + 30 + 5 * (cell + 3) + 4}" y="${height - 12}" class="muted">More</text>`;

  const label = title || `${data.total.toLocaleString('en-US')} contributions in the last year`;
  const body = `${monthLabels.join('')}${dayLabels}
  ${cells.join('\n  ')}
  ${legend}`;
  return frame({ width, height, style, title: label, body, label });
}

/* ------------------------------------------------------------------------- */
/* Quote                                                                      */
/* ------------------------------------------------------------------------- */

export function quoteSvg(text: string, author: string, style: CardStyle, caption?: string): string {
  const { palette } = style;
  const width = 495;
  const lines = wrap(text, 48, 6);
  const offset = caption ? 22 : 0;
  const height = 50 + offset + lines.length * 24 + (author ? 40 : 14);
  const body = `${caption ? `<text x="${width - 24}" y="26" text-anchor="end" style="font:700 10.5px ${FONT};letter-spacing:.12em" fill="${palette.accent}">${escapeXml(caption.toUpperCase())}</text>` : ''}
  <g transform="translate(0 ${offset})">
  <text x="22" y="62" style="font: 700 64px Georgia,serif" fill="${palette.accent}" opacity="0.35">“</text>
  <g class="${fadeClass(style).trim()}">
  ${lines.map((line, i) => `<text x="60" y="${48 + i * 24}" class="text" style="font-size:16px;font-style:italic">${escapeXml(line)}</text>`).join('\n  ')}
  </g>
  ${author ? `<text x="${width - 28}" y="${48 + lines.length * 24 + 14}" text-anchor="end" class="text bold${fadeClass(style)}" style="fill:${palette.primary}${style.animations ? ';animation-delay:300ms' : ''}">— ${escapeXml(author)}</text>` : ''}
  </g>`;
  return frame({ width, height, style, body, label: `Quote by ${author || 'unknown'}` });
}

/* ------------------------------------------------------------------------- */
/* WakaTime                                                                   */
/* ------------------------------------------------------------------------- */

export function wakatimeSvg(title: string, data: WakaTimeStats, count: number, style: CardStyle): string {
  const { palette } = style;
  const width = 495;
  const langs = data.languages.slice(0, count);
  const height = 70 + langs.length * 30 + 10;
  const track = mix(palette.background, palette.text, 0.1);
  const body = `${icon('clock', width - 41, 21, palette.accent)}
  <text x="${width - 50}" y="35" text-anchor="end" class="muted">${escapeXml(data.totalText)}</text>
  ${langs
    .map((l, i) => {
      const y = 70 + i * 30;
      const color = mix(palette.primary, palette.accent, langs.length > 1 ? i / (langs.length - 1) : 0);
      return `<g class="${fadeClass(style).trim()}"${delay(style, 100 + i * 100)}>
    <text x="25" y="${y}" class="text">${escapeXml(truncate(l.name, 16))}</text>
    <rect x="150" y="${y - 10}" width="200" height="10" rx="5" fill="${track}" />
    <rect x="150" y="${y - 10}" width="${Math.max(3, (l.percent / 100) * 200).toFixed(1)}" height="10" rx="5" fill="${color}" class="${growClass(style).trim()}"${delay(style, 200 + i * 100)} />
    <text x="365" y="${y}" class="muted">${escapeXml(truncate(l.text, 16))}</text>
  </g>`;
    })
    .join('\n  ')}`;
  return frame({ width, height, style, title, body, label: title });
}

/* ------------------------------------------------------------------------- */
/* Now playing                                                                */
/* ------------------------------------------------------------------------- */

export function nowPlayingSvg(track: NowPlaying, style: CardStyle): string {
  const { palette } = style;
  const width = 495;
  const height = 104;
  const bars = [0, 1, 2, 3, 4]
    .map((i) => {
      const x = 28 + i * 9;
      const h = [18, 30, 22, 34, 14][i];
      const anim =
        style.animations && track.playing
          ? `<animate attributeName="height" values="${h};${Math.max(6, h - 16)};${h}" dur="${0.8 + i * 0.15}s" repeatCount="indefinite" /><animate attributeName="y" values="${70 - h};${70 - Math.max(6, h - 16)};${70 - h}" dur="${0.8 + i * 0.15}s" repeatCount="indefinite" />`
          : '';
      return `<rect x="${x}" y="${70 - h}" width="6" height="${h}" rx="3" fill="${i % 2 ? palette.accent : palette.primary}">${anim}</rect>`;
    })
    .join('');
  const body = `${bars}
  <text x="90" y="34" class="muted">${track.playing ? 'NOW PLAYING' : 'LAST PLAYED'}</text>
  <text x="90" y="58" class="text bold" style="font-size:17px">${escapeXml(truncate(track.track, 40))}</text>
  <text x="90" y="80" class="text">${escapeXml(truncate([track.artist, track.album].filter(Boolean).join(' · '), 52))}</text>
  ${icon('music', width - 40, 22, palette.accent)}`;
  return frame({ width, height, style, body, label: `${track.track} by ${track.artist}` });
}

/* ------------------------------------------------------------------------- */
/* Repository card                                                            */
/* ------------------------------------------------------------------------- */

export function repoSvg(repo: RepoInfo, description: string, style: CardStyle): string {
  const { palette } = style;
  const width = 400;
  const height = 130;
  const lines = wrap(description || 'No description provided.', 50, 2);
  const footerY = height - 20;
  let x = 25;
  const footer: string[] = [];
  if (repo.language) {
    footer.push(`<circle cx="${x + 6}" cy="${footerY - 4}" r="6" fill="${safeColor(repo.languageColor, '#8b949e')}" /><text x="${x + 18}" y="${footerY}" class="muted">${escapeXml(repo.language)}</text>`);
    x += 30 + repo.language.length * 7;
  }
  footer.push(`${icon('star', x, footerY - 13, palette.accent)}<text x="${x + 20}" y="${footerY}" class="muted">${fmt(repo.stars)}</text>`);
  x += 30 + String(fmt(repo.stars)).length * 7;
  footer.push(`${icon('fork', x, footerY - 13, palette.accent)}<text x="${x + 20}" y="${footerY}" class="muted">${fmt(repo.forks)}</text>`);
  const body = `${icon('repo', 25, 22, palette.accent)}
  <text x="50" y="35" class="title" style="font-size:16px">${escapeXml(truncate(repo.name, 38))}</text>
  ${lines.map((line, i) => `<text x="25" y="${62 + i * 20}" class="text" style="font-size:13px">${escapeXml(line)}</text>`).join('\n  ')}
  ${footer.join('\n  ')}`;
  return frame({ width, height, style, body, label: repo.name });
}

/* ------------------------------------------------------------------------- */
/* Divider                                                                    */
/* ------------------------------------------------------------------------- */

export function dividerSvg(style: CardStyle): string {
  const { palette, animations } = style;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="16" viewBox="0 0 1200 16" role="img" aria-label="divider">
  <defs><linearGradient id="d" x1="0" x2="1"><stop offset="0" stop-color="${palette.primary}" stop-opacity="0" /><stop offset=".5" stop-color="${palette.primary}" /><stop offset="1" stop-color="${palette.accent}" stop-opacity="0" /></linearGradient></defs>
  <rect x="0" y="6" width="1200" height="4" rx="2" fill="url(#d)">${animations ? '<animate attributeName="opacity" values=".5;1;.5" dur="3s" repeatCount="indefinite" />' : ''}</rect>
</svg>`;
}
