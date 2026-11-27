/**
 * Retro brand badge: an orange disc with turning sunburst rays, an ink outline,
 * a markdown glyph that sketches itself and a twinkling four-point star.
 */
export function Logo({ size = 30 }: { size?: number }) {
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <defs>
        <clipPath id="logo-clip">
          <circle cx="20" cy="20" r="16.5" />
        </clipPath>
      </defs>
      <circle cx="21.5" cy="21.5" r="17" fill="var(--shadow-ink)" />
      <circle cx="20" cy="20" r="17" fill="var(--orange)" stroke="var(--outline)" strokeWidth="2" />
      <g clipPath="url(#logo-clip)">
        <g className="logo-rays" fill="var(--mustard)" opacity=".75">
          {rays.map((a) => (
            <path key={a} d="M20 20 L18.6 0 L21.4 0 Z" transform={`rotate(${a} 20 20)`} />
          ))}
        </g>
        <circle cx="20" cy="20" r="10.5" fill="var(--orange)" />
      </g>
      <g className="logo-glyph" fill="none" stroke="var(--espresso)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11.5 25.5V14.5l4.25 5 4.25-5v11" pathLength="1" />
        <path d="M26.5 14v11M23 21.5l3.5 3.5 3.5-3.5" pathLength="1" />
      </g>
      <path className="logo-star" d="M34 1.5l1.1 3.4 3.4 1.1-3.4 1.1L34 10.5l-1.1-3.4-3.4-1.1 3.4-1.1Z" fill="var(--cream)" stroke="var(--outline)" strokeWidth="1.1" strokeLinejoin="round" />
    </svg>
  );
}
