import type { ReactNode } from 'react';
import { Icon, type IconName } from '../icons/Icon';

export function SectionHeader({ icon, title, count, tip, children }: { icon: IconName; title: string; count?: number; tip?: string; children?: ReactNode }) {
  return (
    <div className="section-head">
      <span className="section-icon">
        <Icon name={icon} size={14} />
      </span>
      <h3>{title}</h3>
      {count !== undefined && (
        <span className="count-chip" key={count}>
          {count}
        </span>
      )}
      {tip && (
        <span className="tip-dot" data-tip={tip} tabIndex={0} aria-label={tip}>
          <Icon name="info" size={13} />
        </span>
      )}
      <span className="grow" />
      {children}
    </div>
  );
}
