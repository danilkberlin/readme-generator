/** Animated skills radar with a matching bar list. */
import { mix } from '../color';
import { glowFilter, MONO, svgDoc } from './anim';
import { type CardStyle, escapeXml, truncate } from './common';

export interface Skill {
  name: string;
  level: number;
}

export function radarSvg(title: string, skills: Skill[], style: CardStyle): string {
  const { palette } = style;
  const W = 860;
  const H = 400;
  const cx = 215;
  const cy = 210;
  const R = 135;
  const list = skills.slice(0, 10);
  const n = Math.max(3, list.length);
  const angle = (i: number) => -Math.PI / 2 + (i / n) * Math.PI * 2;
  const point = (i: number, r: number) => [cx + Math.cos(angle(i)) * r, cy + Math.sin(angle(i)) * r] as const;
  const poly = (r: (i: number) => number) =>
    Array.from({ length: n }, (_, i) => point(i, r(i)).map((v) => v.toFixed(1)).join(',')).join(' ');
  const grid = [0.2, 0.4, 0.6, 0.8, 1]
    .map((f) => `<polygon points="${poly(() => R * f)}" fill="none" stroke="${mix(palette.background, palette.text, f === 1 ? 0.22 : 0.1)}"/>`)
    .join('');
  const axes = Array.from({ length: n }, (_, i) => {
    const [x, y] = point(i, R);
    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${mix(palette.background, palette.text, 0.1)}"/>`;
  }).join('');
  const level = (i: number) => Math.max(0.05, Math.min(1, (list[i]?.level ?? 0) / 100));
  const labels = list
    .map((s, i) => {
      const [x, y] = point(i, R + 26);
      const anchor = Math.abs(x - cx) < 10 ? 'middle' : x > cx ? 'start' : 'end';
      return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anchor}" fill="${palette.text}" style="font-size:12.5px;font-weight:600">${escapeXml(truncate(s.name, 16))}</text>`;
    })
    .join('');
  const dots = list
    .map((_, i) => {
      const [x, y] = point(i, R * level(i));
      return `<circle class="dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${palette.accent}" style="animation-delay:${900 + i * 80}ms"/>`;
    })
    .join('');
  const muted = mix(palette.text, palette.background, 0.38);
  const bars = list
    .map((s, i) => {
      const y = 92 + i * 30;
      const color = mix(palette.primary, palette.accent, list.length > 1 ? i / (list.length - 1) : 0);
      return `<text x="470" y="${y}" fill="${palette.text}" style="font-size:14px;font-weight:600">${escapeXml(truncate(s.name, 18))}</text>
    <rect x="620" y="${y - 10}" width="180" height="9" rx="4.5" fill="${mix(palette.background, palette.text, 0.1)}"/>
    <rect class="bar" x="620" y="${y - 10}" width="${(1.8 * Math.max(0, Math.min(100, s.level))).toFixed(1)}" height="9" rx="4.5" fill="${color}" style="animation-delay:${300 + i * 110}ms"/>
    <text x="830" y="${y}" text-anchor="end" fill="${muted}" style="font:600 12.5px ${MONO}">${Math.round(s.level)}</text>`;
    })
    .join('');
  return svgDoc({
    width: W,
    height: H,
    label: `${title}: ${list.map((s) => `${s.name} ${s.level}`).join(', ')}`,
    defs: glowFilter('gl', 3),
    css: `.shape{transform-box:view-box;transform-origin:${cx}px ${cy}px;animation:grow 1.2s cubic-bezier(.2,.9,.3,1.2) both,breathe 4s ease-in-out 1.4s infinite}
      @keyframes grow{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
      @keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
      .dot{transform-box:fill-box;transform-origin:center;animation:pop .4s cubic-bezier(.3,1.6,.5,1) both}@keyframes pop{from{transform:scale(0)}to{transform:scale(1)}}
      .bar{transform-box:fill-box;transform-origin:0 50%;animation:bar 1.2s cubic-bezier(.2,.8,.2,1) both}@keyframes bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
      .sweep{transform-box:view-box;transform-origin:${cx}px ${cy}px;animation:sweep 6s linear infinite}@keyframes sweep{to{transform:rotate(360deg)}}`,
    body: `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="${style.radius}" fill="${palette.background}" stroke="${mix(palette.background, palette.text, 0.14)}"/>
  ${grid}${axes}
  <path class="sweep" d="M${cx} ${cy} L${cx} ${cy - R} A${R} ${R} 0 0 1 ${(cx + Math.sin(Math.PI / 6) * R).toFixed(1)} ${(cy - Math.cos(Math.PI / 6) * R).toFixed(1)} Z" fill="${palette.primary}" opacity=".1"/>
  <polygon class="shape" points="${poly((i) => R * level(i))}" fill="${palette.primary}" fill-opacity=".28" stroke="${palette.primary}" stroke-width="2.5" filter="url(#gl)"/>
  ${dots}${labels}
  <text x="470" y="52" fill="${palette.primary}" style="font-size:18px;font-weight:700">${escapeXml(title)}</text>
  ${bars}`,
  });
}
