import type { ReactNode } from 'react';
import { Icon, type IconName } from '../icons/Icon';

export function SectionTitle({ icon, kicker, title, index, children }: { icon: IconName; kicker: string; title: ReactNode; index?: number; children?: ReactNode }) {
  return (
    <header className="land-section-title reveal">
      <span className="eyebrow">
        {index !== undefined && <b className="eyebrow-no">No.{String(index).padStart(2, '0')}</b>}
        <Icon name={icon} size={14} /> {kicker}
      </span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </header>
  );
}
