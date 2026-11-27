import type { ReactNode } from 'react';
import { Icon, type IconName } from '../icons/Icon';

export function SectionTitle({ icon, kicker, title, children }: { icon: IconName; kicker: string; title: ReactNode; children?: ReactNode }) {
  return (
    <header className="land-section-title reveal">
      <span className="eyebrow">
        <Icon name={icon} size={14} /> {kicker}
      </span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </header>
  );
}
