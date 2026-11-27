import type { Palette } from '../../core/types';

/** Miniature README rendered in a theme's palette: banner wave, stat ring and language bars. */
export function ThemeThumb({ palette, radius }: { palette: Palette; radius: number }) {
  const id = `${palette.primary}${palette.accent}`.replace(/#/g, '');
  const r = Math.min(8, radius / 2);
  return (
    <svg className="theme-thumb" viewBox="0 0 96 60" width="100%" aria-hidden>
      <defs>
        <linearGradient id={`tg${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={palette.primary} />
          <stop offset="1" stopColor={palette.accent} />
        </linearGradient>
      </defs>
      <rect width="96" height="60" rx="6" fill={palette.background} />
      <path className="thumb-wave" d="M0 0H96V14C84 20 72 10 60 15S36 22 24 16 6 12 0 16Z" fill={`url(#tg${id})`} />
      <rect x="8" y="24" width="30" height="3" rx="1.5" fill={palette.text} opacity=".85" />
      <rect x="8" y="30" width="22" height="2.4" rx="1.2" fill={palette.text} opacity=".45" />
      <rect x="8" y="38" width="40" height="16" rx={r} fill="none" stroke={palette.text} strokeOpacity=".18" />
      <rect x="12" y="43" width="24" height="2" rx="1" fill={palette.primary} />
      <rect className="thumb-bar" x="12" y="48" width="18" height="2" rx="1" fill={palette.accent} />
      <circle cx="74" cy="40" r="10" fill="none" stroke={palette.text} strokeOpacity=".15" strokeWidth="3" />
      <circle className="thumb-ring" cx="74" cy="40" r="10" fill="none" stroke={palette.primary} strokeWidth="3" strokeLinecap="round" strokeDasharray="44 63" transform="rotate(-90 74 40)" />
    </svg>
  );
}
