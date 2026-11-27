import { navigate } from '../../state/route';
import { KEYS, storage } from '../../state/storage';
import { Backdrop } from '../fx/Backdrop';
import { Logo } from '../fx/Logo';
import { Icon } from '../icons/Icon';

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
        <button type="button" className="btn primary" onClick={() => navigate('editor')}>
          <Icon name="rocket" size={16} /> {hasWork ? 'Continue editing' : 'Open editor'}
        </button>
      </nav>

      <main className="land-main">
        <section className="land-hero">
          <span className="eyebrow">
            <Icon name="sparkles" size={14} /> Profile README studio
          </span>
          <h1>
            Your GitHub profile, <span className="grad-text">alive</span>.
          </h1>
          <p className="lead">
            Build an animated profile README from blocks, feed it live data with your own token, theme it from your avatar — and let a GitHub
            Action refresh it every night.
          </p>
          <div className="hero-ctas">
            <button type="button" className="btn primary lg" onClick={() => navigate('editor')}>
              <Icon name="rocket" size={18} /> {hasWork ? 'Continue editing' : 'Start building'}
            </button>
            <button type="button" className="btn lg" onClick={() => scrollToSection('templates')}>
              <Icon name="layers" size={18} /> Browse templates
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
