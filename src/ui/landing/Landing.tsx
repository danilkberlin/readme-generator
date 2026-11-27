import { navigate } from '../../state/route';
import { KEYS, storage } from '../../state/storage';
import { Backdrop } from '../fx/Backdrop';
import { Logo } from '../fx/Logo';
import { ThemeToggle } from '../common/ThemeToggle';
import { Icon } from '../icons/Icon';
import { Hero } from './Hero';
import { useReveal } from './useReveal';
import { Faq } from './Faq';
import { Gallery } from './Gallery';
import { HowTo } from './HowTo';
import { Marquee } from './Marquee';
import { Why } from './Why';

const NAV = [
  { href: '#why', label: 'Why it’s different' },
  { href: '#templates', label: 'Templates' },
  { href: '#how', label: 'How it works' },
  { href: '#faq', label: 'FAQ' },
];

export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function Landing() {
  const hasWork = storage.get(KEYS.doc) !== null;
  useReveal();
  return (
    <div className="landing">
      <Backdrop brand />
      <nav className="land-nav">
        <a className="brand" href="#/" aria-label="README dev·editor home">
          <Logo />
          <div className="wordmark">
            <strong>README</strong>
            <span>dev·editor</span>
          </div>
        </a>
        <div className="land-links">
          {NAV.map((n) => (
            <button key={n.href} type="button" className="land-link" onClick={() => scrollToSection(n.href.slice(1))}>
              {n.label}
            </button>
          ))}
        </div>
        <ThemeToggle />
        <button type="button" className="btn primary" onClick={() => navigate('editor')}>
          <Icon name="rocket" size={16} /> {hasWork ? 'Continue editing' : 'Open editor'}
        </button>
      </nav>

      <main className="land-main">
        <Hero hasWork={hasWork} />
        <Marquee />
        <Why />
        <Gallery />
        <HowTo />
        <Faq hasWork={hasWork} />
      </main>
    </div>
  );
}
