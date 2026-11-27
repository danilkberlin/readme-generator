/** Animated area sparkline (draws itself, then a dot pulses on the latest value). */
export function Sparkline({ values, height = 46 }: { values: number[]; height?: number }) {
  const w = 260;
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => [values.length > 1 ? (i / (values.length - 1)) * w : 0, height - 4 - (v / max) * (height - 10)] as const);
  if (!pts.length) return null;
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${line} L${w} ${height} L0 ${height} Z`;
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg className="sparkline" viewBox={`0 0 ${w} ${height}`} width="100%" height={height} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="spark-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--glow-1)" stopOpacity=".45" />
          <stop offset="1" stopColor="var(--glow-1)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="spark-l" x1="0" x2="1">
          <stop offset="0" stopColor="var(--glow-1)" />
          <stop offset="1" stopColor="var(--glow-2)" />
        </linearGradient>
      </defs>
      <path className="spark-area" d={area} fill="url(#spark-a)" />
      <path className="spark-line" d={line} pathLength={1} fill="none" stroke="url(#spark-l)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <circle cx={lx} cy={ly} r="3" fill="var(--glow-2)">
        <animate attributeName="r" values="2.5;4.5;2.5" dur="1.6s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}
