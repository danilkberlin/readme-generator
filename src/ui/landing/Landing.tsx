import { KEYS, storage } from '../../state/storage';
import { Backdrop } from '../fx/Backdrop';
import { Hero } from './Hero';
import { useReveal } from './useReveal';
import { Faq } from './Faq';
import { Gallery } from './Gallery';
import { HowTo } from './HowTo';
import { Marquee } from './Marquee';
import { SiteNav } from './SiteNav';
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
      <SiteNav hasWork={hasWork}>
        {NAV.map((n) => (
          <button key={n.href} type="button" className="land-link" onClick={() => scrollToSection(n.href.slice(1))}>
            {n.label}
          </button>
        ))}
        <a className="land-link" href="#/docs">
          Docs
        </a>
      </SiteNav>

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
