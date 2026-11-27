/** Animated language charts: donut and planetary orbit. */
import { mix } from '../color';
import type { LanguageStat } from '../types';
import { glowFilter, MONO, svgDoc } from './anim';
import { type CardStyle, escapeXml, truncate } from './common';

function legend(langs: LanguageStat[], x: number, y0: number, style: CardStyle, rowH = 30): string {
  const { palette } = style;
  const muted = mix(palette.text, palette.background, 0.38);
  return langs
    .map((l, i) => {
      const y = y0 + i * rowH;
      return `<g class="lg" style="animation-delay:${300 + i * 120}ms">
    <circle cx="${x + 6}" cy="${y - 4}" r="6" fill="${l.color}"/>
    <text x="${x + 20}" y="${y}" fill="${palette.text}" style="font-size:14px;font-weight:600">${escapeXml(truncate(l.name, 18))}</text>
    <rect x="${x + 170}" y="${y - 9}" width="200" height="8" rx="4" fill="${mix(palette.background, palette.text, 0.1)}"/>
    <rect class="bar" x="${x + 170}" y="${y - 9}" width="${Math.max(3, (l.percent / 100) * 200).toFixed(1)}" height="8" rx="4" fill="${l.color}" style="animation-delay:${400 + i * 120}ms"/>
    <text x="${x + 420}" y="${y}" text-anchor="end" fill="${muted}" style="font:600 13px ${MONO}">${l.percent.toFixed(1)}%</text>
  </g>`;
    })
    .join('');
}

const legendCss = `.lg{animation:lg .6s ease-out both}@keyframes lg{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:none}}
  .bar{transform-box:fill-box;transform-origin:0 50%;animation:bar 1.2s cubic-bezier(.2,.8,.2,1) both}@keyframes bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}`;

const frame = (W: number, H: number, style: CardStyle) =>
  `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="${style.radius}" fill="${style.palette.background}" stroke="${mix(style.palette.background, style.palette.text, 0.14)}"/>`;

export function donutSvg(title: string, langs: LanguageStat[], style: CardStyle): string {
  const { palette } = style;
  const W = 860;
  const rowH = 30;
  const H = Math.max(270, 70 + langs.length * rowH);
  const cx = 150;
  const cy = H / 2 + 10;
  const r = 82;
  const C = 2 * Math.PI * r;
  let offset = 0;
  const css: string[] = [legendCss];
  const segs = langs
    .map((l, i) => {
      const len = (l.percent / 100) * C;
      const gap = langs.length > 1 ? Math.min(3, len * 0.3) : 0;
      const seg = `<circle class="g${i}" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${l.color}" stroke-width="28" stroke-dasharray="0 ${C.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>`;
      css.push(`@keyframes g${i}{from{stroke-dasharray:0 ${C.toFixed(1)}}to{stroke-dasharray:${Math.max(0.5, len - gap).toFixed(1)} ${C.toFixed(1)}}}.g${i}{animation:g${i} .9s cubic-bezier(.2,.8,.2,1) ${i * 220}ms both}`);
      offset += len;
      return seg;
    })
    .join('');
  const top = langs[0];
  return svgDoc({
    width: W,
    height: H,
    label: `${title}: ${langs.map((l) => `${l.name} ${l.percent.toFixed(1)}%`).join(', ')}`,
    defs: glowFilter('gl', 2),
    css: `${css.join('\n')} .spin{transform-box:view-box;transform-origin:${cx}px ${cy}px;animation:spin 40s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`,
    body: `${frame(W, H, style)}
  <text x="300" y="42" fill="${palette.primary}" style="font-size:18px;font-weight:700">${escapeXml(title)}</text>
  <circle cx="${cx}" cy="${cy}" r="${r + 22}" fill="none" stroke="${mix(palette.background, palette.text, 0.12)}" stroke-dasharray="2 8" class="spin"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${mix(palette.background, palette.text, 0.08)}" stroke-width="28"/>
  <g filter="url(#gl)">${segs}</g>
  ${top ? `<text x="${cx}" y="${cy - 2}" text-anchor="middle" fill="${palette.text}" style="font-size:18px;font-weight:800">${escapeXml(truncate(top.name, 12))}</text>
  <text x="${cx}" y="${cy + 20}" text-anchor="middle" fill="${mix(palette.text, palette.background, 0.38)}" style="font:600 13px ${MONO}">${top.percent.toFixed(1)}%</text>` : ''}
  ${legend(langs, 300, 82, style, rowH)}`,
  });
}

export function orbitSvg(title: string, langs: LanguageStat[], style: CardStyle): string {
  const { palette } = style;
  const W = 860;
  const H = 400;
  const cx = 200;
  const cy = 205;
  const shown = langs.slice(0, 7);
  const orbits = shown
    .map((l, i) => {
      const r = 58 + i * 21;
      const size = 5 + Math.sqrt(l.percent) * 1.6;
      const dur = 7 + i * 3.5;
      const start = (i * 137) % 360;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${mix(palette.background, palette.text, 0.12)}" stroke-dasharray="3 6"/>
    <g><animateTransform attributeName="transform" type="rotate" from="${start} ${cx} ${cy}" to="${start + 360} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>
      <circle cx="${cx + r}" cy="${cy}" r="${size.toFixed(1)}" fill="${l.color}" filter="url(#gl)"/>
    </g>`;
    })
    .join('\n  ');
  return svgDoc({
    width: W,
    height: H,
    label: `${title}: ${shown.map((l) => `${l.name} ${l.percent.toFixed(1)}%`).join(', ')}`,
    defs: `${glowFilter('gl', 2.5)}<radialGradient id="sun"><stop offset="0" stop-color="${palette.accent}"/><stop offset="1" stop-color="${palette.primary}"/></radialGradient>`,
    css: `${legendCss} .core{transform-box:fill-box;transform-origin:center;animation:core 3s ease-in-out infinite}@keyframes core{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}`,
    body: `${frame(W, H, style)}
  ${orbits}
  <circle class="core" cx="${cx}" cy="${cy}" r="34" fill="url(#sun)" filter="url(#gl)"/>
  <text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="#fff" style="font:800 17px ${MONO}">&lt;/&gt;</text>
  <text x="430" y="52" fill="${palette.primary}" style="font-size:18px;font-weight:700">${escapeXml(title)}</text>
  ${legend(shown, 420, 96, style, 38)}`,
  });
}
