/** Showcase cards: tech marquee & icon grid. */
import { ensureContrast, mix } from '../color';
import { svgDoc } from './anim';
import { type CardStyle, escapeXml, textWidth } from './common';

export interface TechIcon {
  label: string;
  /** Brand color, hex with or without #. */
  color: string;
  /** simple-icons path (24×24 viewBox). */
  path?: string;
}

const brand = (t: TechIcon, bg: string) => ensureContrast(t.color.startsWith('#') ? t.color : `#${t.color}`, bg, 3);

function chip(t: TechIcon, x: number, y: number, style: CardStyle): { svg: string; width: number } {
  const { palette } = style;
  const color = brand(t, palette.background);
  const labelW = textWidth(t.label, 14);
  const width = Math.round(labelW + (t.path ? 62 : 44));
  const icon = t.path
    ? `<path transform="translate(${x + 16} ${y + 11}) scale(0.92)" d="${t.path}" fill="${color}"/>`
    : `<circle cx="${x + 24}" cy="${y + 22}" r="7" fill="${color}"/>`;
  return {
    width,
    svg: `<g><rect x="${x}" y="${y}" width="${width}" height="44" rx="22" fill="${mix(palette.background, color, 0.1)}" stroke="${mix(palette.background, color, 0.45)}"/>${icon}
      <text x="${x + (t.path ? 48 : 38)}" y="${y + 27}" fill="${palette.text}" style="font-size:14px;font-weight:600">${escapeXml(t.label)}</text></g>`,
  };
}

/** Two rows of tech chips scrolling in opposite directions, with faded edges. */
export function marqueeSvg(techs: TechIcon[], style: CardStyle): string {
  const W = 860;
  const rowsData = techs.length > 5 ? [techs.filter((_, i) => i % 2 === 0), techs.filter((_, i) => i % 2 === 1)] : [techs];
  const H = 24 + rowsData.length * 58;
  const css: string[] = [];
  const rows = rowsData.map((row, r) => {
    let x = 0;
    const parts: string[] = [];
    // Repeat until the row is wider than the card, then duplicate once for a seamless loop.
    const unit: string[] = [];
    let unitW = 0;
    while (unitW < W || unit.length === 0) {
      for (const t of row) {
        const c = chip(t, unitW, 0, style);
        unit.push(c.svg);
        unitW += c.width + 12;
      }
      if (!row.length) break;
    }
    parts.push(`<g>${unit.join('')}</g><g transform="translate(${unitW} 0)">${unit.join('')}</g>`);
    x = unitW;
    const dur = Math.max(12, x / 45);
    const dir = r % 2 === 0;
    css.push(`@keyframes m${r}{from{transform:translateX(${dir ? 0 : -x}px)}to{transform:translateX(${dir ? -x : 0}px)}}.m${r}{animation:m${r} ${dur.toFixed(1)}s linear infinite}`);
    return `<g transform="translate(0 ${12 + r * 58})"><g class="m${r}">${parts.join('')}</g></g>`;
  });
  return svgDoc({
    width: W,
    height: H,
    label: `Tech stack: ${techs.map((t) => t.label).join(', ')}`,
    defs: `<linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="edges"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>`,
    css: css.join('\n'),
    body: `<g mask="url(#edges)">${rows.join('')}</g>`,
  });
}

/** Grid of floating icon tiles that pop in one after another. */
export function techGridSvg(techs: TechIcon[], style: CardStyle): string {
  const { palette } = style;
  const cols = Math.min(8, Math.max(4, techs.length));
  const size = 96;
  const gap = 10;
  const W = cols * size + (cols - 1) * gap + 20;
  const rows = Math.ceil(techs.length / cols);
  const H = rows * (size + gap) + 14;
  const tiles = techs
    .map((t, i) => {
      const x = 10 + (i % cols) * (size + gap);
      const y = 10 + Math.floor(i / cols) * (size + gap);
      const color = brand(t, palette.background);
      const icon = t.path
        ? `<path transform="translate(${x + size / 2 - 18} ${y + 18}) scale(1.5)" d="${t.path}" fill="${color}"/>`
        : `<circle cx="${x + size / 2}" cy="${y + 36}" r="15" fill="${color}"/>`;
      return `<g class="t" style="animation-delay:${i * 70}ms"><g class="b" style="animation-delay:${(i % 5) * 400}ms">
      <rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${Math.min(style.radius + 6, 24)}" fill="${mix(palette.background, color, 0.08)}" stroke="${mix(palette.background, color, 0.35)}"/>
      ${icon}
      <text x="${x + size / 2}" y="${y + 80}" text-anchor="middle" fill="${palette.text}" style="font-size:12px;font-weight:600">${escapeXml(t.label.length > 13 ? `${t.label.slice(0, 12)}…` : t.label)}</text></g></g>`;
    })
    .join('');
  return svgDoc({
    width: W,
    height: H,
    label: `Tech stack: ${techs.map((t) => t.label).join(', ')}`,
    css: `.t{transform-box:fill-box;transform-origin:center;animation:pop .5s cubic-bezier(.3,1.6,.5,1) both}
      .b{animation:bob 3s ease-in-out infinite}
      @keyframes pop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:scale(1)}}
      @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`,
    body: tiles,
  });
}
