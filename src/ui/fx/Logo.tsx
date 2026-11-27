/** Animated brand mark: a document whose markdown glyph sketches itself, with an orbiting spark. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--glow-1)" />
          <stop offset="1" stopColor="var(--glow-2)" />
          <animateTransform attributeName="gradientTransform" type="rotate" values="0 .5 .5;360 .5 .5" dur="8s" repeatCount="indefinite" />
        </linearGradient>
        <filter id="logo-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>
      <rect x="3" y="3" width="34" height="34" rx="10" fill="url(#logo-g)" />
      <rect x="3" y="3" width="34" height="34" rx="10" fill="none" stroke="rgba(255,255,255,.35)" />
      <g className="logo-glyph" fill="none" stroke="var(--on-grad, #fff)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.5 27V13.5l5 6 5-6V27" pathLength="1" />
        <path d="M27.5 13v13M23.5 22.5l4 4 4-4" pathLength="1" />
      </g>
      <g className="logo-orbit">
        <circle cx="20" cy="1.6" r="2.2" fill="#fff" filter="url(#logo-glow)" />
        <circle cx="20" cy="1.6" r="1.3" fill="#fff" />
      </g>
    </svg>
  );
}
