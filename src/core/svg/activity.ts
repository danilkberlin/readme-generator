/** Animated timeline of recent GitHub activity. */
import { mix } from '../color';
import type { ActivityEvent } from '../types';
import { svgDoc } from './anim';
import { type CardStyle, escapeXml, truncate } from './common';

const ICONS: Record<ActivityEvent['kind'], string> = {
  push: '⬆️',
  pr: '🔀',
  merge: '🟣',
  issue: '🐛',
  star: '⭐',
  create: '✨',
  release: '🚀',
  fork: '🍴',
  review: '👀',
  comment: '💬',
};

export function relativeTime(iso: string, now: Date): string {
  const diff = Math.max(0, now.getTime() - new Date(iso).getTime());
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${Math.max(1, m)}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

export function activitySvg(events: ActivityEvent[], style: CardStyle, now: Date, title = 'Recent activity'): string {
  const { palette } = style;
  const W = 860;
  const row = 46;
  const list = events.slice(0, 10);
  const top = 64;
  const H = top + Math.max(1, list.length) * row + 18;
  const muted = mix(palette.text, palette.background, 0.38);
  const rows = list
    .map((e, i) => {
      const y = top + i * row;
      return `<g class="r" style="animation-delay:${200 + i * 140}ms">
    <circle cx="40" cy="${y + 18}" r="15" fill="${mix(palette.background, palette.primary, 0.14)}" stroke="${mix(palette.background, palette.primary, 0.5)}"/>
    <text x="40" y="${y + 23}" text-anchor="middle" style="font-size:14px">${ICONS[e.kind]}</text>
    <text x="70" y="${y + 23}" fill="${palette.text}" style="font-size:14.5px">${escapeXml(truncate(e.text, 82))}</text>
    <text x="${W - 26}" y="${y + 23}" text-anchor="end" fill="${muted}" style="font-size:12.5px">${relativeTime(e.date, now)}</text>
  </g>`;
    })
    .join('\n  ');
  return svgDoc({
    width: W,
    height: H,
    label: title,
    css: `.r{animation:r .6s cubic-bezier(.2,.8,.2,1) both}@keyframes r{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}
      .line{stroke-dasharray:1;stroke-dashoffset:1;animation:line 1.6s ease-out forwards}@keyframes line{to{stroke-dashoffset:0}}`,
    body: `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="${style.radius}" fill="${palette.background}" stroke="${mix(palette.background, palette.text, 0.14)}"/>
  <text x="26" y="38" fill="${palette.primary}" style="font-size:18px;font-weight:700">${escapeXml(title)}</text>
  <g transform="translate(${W - 26} 33)"><circle r="5" fill="${palette.accent}"><animate attributeName="r" values="4;7;4" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.4;1" dur="1.6s" repeatCount="indefinite"/></circle>
    <text x="-14" y="5" text-anchor="end" fill="${muted}" style="font-size:12px;font-weight:600">LIVE · updated nightly</text></g>
  ${list.length > 1 ? `<line class="line" x1="40" y1="${top + 18}" x2="40" y2="${top + (list.length - 1) * row + 18}" pathLength="1" stroke="${mix(palette.background, palette.primary, 0.35)}" stroke-width="2"/>` : ''}
  ${rows || `<text x="26" y="${top + 22}" fill="${muted}" style="font-size:14px">No public activity in the last 90 days.</text>`}`,
  });
}
