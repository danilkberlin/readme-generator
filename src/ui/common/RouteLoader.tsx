/** Shown for the split second while a page's code loads: a small turning retro sun. */
export function RouteLoader() {
  return (
    <div className="route-loader" role="status" aria-label="Loading">
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden>
        <g className="route-loader-rays" stroke="var(--mustard)" strokeWidth="3" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="28" y1="3" x2="28" y2="9" transform={`rotate(${i * 30} 28 28)`} />
          ))}
        </g>
        <circle cx="28" cy="28" r="13" fill="var(--orange)" stroke="var(--outline)" strokeWidth="2" />
      </svg>
    </div>
  );
}
