/** Animated illustration for an empty README: blocks float into a dashed drop zone. */
export function EmptyIllustration() {
  return (
    <svg className="empty-art" viewBox="0 0 220 120" width="100%" height="120" aria-hidden>
      <defs>
        <linearGradient id="ea-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--glow-1)" />
          <stop offset="1" stopColor="var(--glow-2)" />
        </linearGradient>
      </defs>
      <rect x="40" y="18" width="140" height="88" rx="12" fill="none" stroke="currentColor" strokeOpacity=".35" strokeDasharray="5 6">
        <animate attributeName="stroke-dashoffset" values="0;-22" dur="1.6s" repeatCount="indefinite" />
      </rect>
      {[0, 1, 2].map((i) => (
        <g key={i} className="ea-block" style={{ animationDelay: `${i * 0.8}s` }}>
          <rect x="62" y={34 + i * 22} width="96" height="14" rx="5" fill="url(#ea-g)" opacity={0.9 - i * 0.22} />
          <rect x="68" y={39 + i * 22} width={36 - i * 8} height="4" rx="2" fill="#fff" opacity=".7" />
        </g>
      ))}
      <g className="ea-cursor">
        <path d="M0 0l12 5-5 2-2 5Z" fill="var(--text)" stroke="var(--bg-solid)" strokeWidth="1" />
      </g>
    </svg>
  );
}
