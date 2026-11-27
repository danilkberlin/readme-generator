import type { ReactNode } from 'react';
import { navigate } from '../../state/route';
import { ThemeToggle } from '../common/ThemeToggle';
import { Logo } from '../fx/Logo';
import { Icon } from '../icons/Icon';

/** Sticky site navigation shared by the start page and the docs. */
export function SiteNav({ hasWork, children }: { hasWork: boolean; children?: ReactNode }) {
  return (
    <nav className="land-nav">
      <a className="brand" href="#/" aria-label="README dev·editor home">
        <Logo />
        <div className="wordmark">
          <strong>README</strong>
          <span>dev·editor</span>
        </div>
      </a>
      <div className="land-links">{children}</div>
      <ThemeToggle />
      <button type="button" className="btn primary" onClick={() => navigate('editor')}>
        <Icon name="rocket" size={16} /> {hasWork ? 'Continue editing' : 'Open editor'}
      </button>
    </nav>
  );
}
