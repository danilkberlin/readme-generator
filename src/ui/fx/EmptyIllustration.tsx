/** Animated illustration for an empty README: retro ink blocks float into a dashed drop zone. */
export function EmptyIllustration() {
  return (
    <svg className="empty-art" viewBox="0 0 220 120" width="100%" height="120" aria-hidden>
      <rect x="40" y="18" width="140" height="88" rx="12" fill="none" stroke="currentColor" strokeOpacity=".35" strokeDasharray="5 6">
        <animate attributeName="stroke-dashoffset" values="0;-22" dur="1.6s" repeatCount="indefinite" />
      </rect>
      {['var(--orange)', 'var(--mustard)', 'var(--teal)'].map((ink, i) => (
        <g key={ink} className="ea-block" style={{ animationDelay: `${i * 0.8}s` }}>
          <rect x="64" y={36 + i * 22} width="96" height="14" rx="7" fill="var(--shadow-ink)" />
          <rect x="62" y={34 + i * 22} width="96" height="14" rx="7" fill={ink} stroke="var(--outline)" strokeWidth="1.5" />
          <rect x="70" y={39 + i * 22} width={36 - i * 8} height="4" rx="2" fill="var(--cream)" opacity=".85" />
        </g>
      ))}
      <g className="ea-cursor">
        <path d="M0 0l12 5-5 2-2 5Z" fill="var(--text)" stroke="var(--bg-solid)" strokeWidth="1" />
      </g>
    </svg>
  );
}
