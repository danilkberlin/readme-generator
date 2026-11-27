import { contrastReport } from '../../core/palette';
import type { Palette } from '../../core/types';
import { Icon } from '../icons/Icon';

/** WCAG checks as animated gauge rings (ratio out of 7:1, the AAA threshold). */
export function ContrastReport({ palette, onFix }: { palette: Palette; onFix: () => void }) {
  const checks = contrastReport(palette);
  const failing = checks.filter((c) => !c.pass).length;
  const C = 2 * Math.PI * 16;
  return (
    <div className="contrast">
      <div className="gauges">
        {checks.map((c, i) => {
          const progress = Math.min(1, c.ratio / 7);
          return (
            <div key={c.id} className={`gauge ${c.pass ? 'pass' : 'fail'}`} data-tip={`${c.label}\n${c.ratio.toFixed(2)}:1 · needs ${c.target}:1`} style={{ '--i': i } as React.CSSProperties}>
              <svg viewBox="0 0 40 40" width="58" height="58" aria-hidden>
                <circle cx="20" cy="20" r="16" fill={c.bg} stroke="var(--border-strong)" strokeWidth="1" />
                <circle className="gauge-arc" cx="20" cy="20" r="16" fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(C * progress).toFixed(1)} ${C.toFixed(1)}`} transform="rotate(-90 20 20)" />
                <text x="20" y="24" textAnchor="middle" fill={c.fg} style={{ font: '800 11px var(--font)' }}>
                  Aa
                </text>
              </svg>
              <span className="gauge-level">{c.level}</span>
            </div>
          );
        })}
      </div>
      {failing > 0 ? (
        <button type="button" className="btn sm block fix-btn" onClick={onFix}>
          <Icon name="wand" size={15} /> Fix {failing} issue{failing > 1 ? 's' : ''}
        </button>
      ) : (
        <div className="contrast-ok">
          <Icon name="shield" size={14} /> Readable everywhere
        </div>
      )}
    </div>
  );
}
