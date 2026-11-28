/** One image that cycles through featured repositories. */
import { mix, safeColor } from '../color';
import type { RepoInfo } from '../types';
import { MONO, svgDoc } from './anim';
import { type CardStyle, escapeXml, fmt, icon, truncate, wrap } from './common';

export function carouselSvg(slides: { repo: RepoInfo; description: string }[], style: CardStyle, slideMs = 4500): string {
  const { palette } = style;
  const W = 860;
  const H = 214;
  const n = Math.max(1, slides.length);
  const total = n * slideMs;
  const pct = (ms: number) => ((ms / total) * 100).toFixed(3);
  const muted = mix(palette.text, palette.background, 0.38);
  const css: string[] = [];

  const body = slides
    .map(({ repo, description }, i) => {
      const s = i * slideMs;
      const e = s + slideMs;
      if (n > 1) {
        css.push(`@keyframes s${i}{0%{opacity:0;transform:translateX(40px)}${i === 0 ? '0%' : `${pct(s)}%`}{opacity:0;transform:translateX(40px)}${pct(s + 450)}%{opacity:1;transform:none}${pct(e - 450)}%{opacity:1;transform:none}${pct(e)}%,100%{opacity:0;transform:translateX(-40px)}}.s${i}{animation:s${i} ${total}ms cubic-bezier(.2,.8,.2,1) infinite}`);
        css.push(`@keyframes d${i}{0%,${pct(s)}%{fill:${mix(palette.background, palette.text, 0.2)};width:8px}${pct(s + 1)}%,${pct(e - 1)}%{fill:${palette.accent};width:22px}${pct(e)}%,100%{fill:${mix(palette.background, palette.text, 0.2)};width:8px}}`);
      }
      const lines = wrap(description || 'No description provided.', 74, 2);
      const topics = repo.topics.slice(0, 4);
      let tx = 36;
      const chips = topics
        .map((t) => {
          const w = t.length * 7 + 20;
          const chip = `<rect x="${tx}" y="128" width="${w}" height="22" rx="11" fill="${mix(palette.background, palette.primary, 0.14)}"/><text x="${tx + w / 2}" y="143" text-anchor="middle" fill="${palette.primary}" style="font-size:11.5px;font-weight:600">${escapeXml(t)}</text>`;
          tx += w + 8;
          return chip;
        })
        .join('');
      const fy = 182;
      return `<g class="s${i}"${n > 1 ? ' opacity="0"' : ''}>
    ${icon('repo', 36, 30, palette.accent)}
    <text x="62" y="44" fill="${palette.primary}" style="font-size:24px;font-weight:800">${escapeXml(truncate(repo.name, 40))}</text>
    <text x="${W - 36}" y="44" text-anchor="end" fill="${muted}" style="font:700 14px ${MONO}">${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</text>
    ${lines.map((l, k) => `<text x="36" y="${80 + k * 22}" fill="${palette.text}" style="font-size:15px">${escapeXml(l)}</text>`).join('')}
    ${chips}
    ${repo.language ? `<circle cx="42" cy="${fy - 5}" r="6" fill="${safeColor(repo.languageColor, '#8b949e')}"/><text x="54" y="${fy}" fill="${muted}" style="font-size:13px">${escapeXml(repo.language)}</text>` : ''}
    ${icon('star', 180, fy - 13, palette.accent)}<text x="200" y="${fy}" fill="${palette.text}" style="font-size:13px;font-weight:700">${fmt(repo.stars)}</text>
    ${icon('fork', 260, fy - 13, palette.accent)}<text x="280" y="${fy}" fill="${palette.text}" style="font-size:13px;font-weight:700">${fmt(repo.forks)}</text>
  </g>`;
    })
    .join('\n  ');

  const dots =
    n > 1
      ? slides
          .map((_, i) => `<rect x="${W - 36 - (n - i) * 30}" y="${H - 22}" width="8" height="8" rx="4" style="animation:d${i} ${total}ms linear infinite"/>`)
          .join('')
      : '';
  return svgDoc({
    width: W,
    height: H,
    label: `Featured projects: ${slides.map((s) => s.repo.name).join(', ')}`,
    css: `${css.join('\n')}
      .prog{transform-box:fill-box;transform-origin:0 50%;animation:prog ${slideMs}ms linear infinite}@keyframes prog{from{transform:scaleX(0)}to{transform:scaleX(1)}}`,
    body: `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="${style.radius}" fill="${palette.background}" stroke="${mix(palette.background, palette.text, 0.14)}"/>
  ${body}
  ${n > 1 ? `<rect class="prog" x="0" y="${H - 3}" width="${W}" height="3" fill="${palette.accent}" opacity=".7"/>` : ''}
  ${dots}`,
  });
}
