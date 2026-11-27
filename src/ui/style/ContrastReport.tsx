import { contrastReport } from '../../core/palette';
import { Icon } from '../icons/Icon';
import type { Palette } from '../../core/types';

export function ContrastReport({ palette, onFix }: { palette: Palette; onFix: () => void }) {
  const checks = contrastReport(palette);
  const failing = checks.filter((c) => !c.pass).length;
  return (
    <div className="contrast">
      {checks.map((c) => (
        <div key={c.id} className="contrast-row">
          <span className="contrast-sample" style={{ background: c.bg, color: c.fg }}>
            Aa
          </span>
          <span className="contrast-label">{c.label}</span>
          <span className="mono faint">{c.ratio.toFixed(2)}:1</span>
          <span className={`level ${c.pass ? 'pass' : 'fail'}`} title={`Needs ${c.target}:1`}>
            {c.level}
          </span>
        </div>
      ))}
      {failing > 0 ? (
        <button type="button" className="btn sm block" onClick={onFix} style={{ marginTop: 6 }}>
          <Icon name="wand" size={15} /> Fix {failing} contrast issue{failing > 1 ? 's' : ''}
        </button>
      ) : (
        <div className="faint" style={{ fontSize: 12, marginTop: 6 }}>
          <Icon name="check" size={14} /> Readable — all checks pass
        </div>
      )}
    </div>
  );
}
