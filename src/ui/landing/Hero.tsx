import { BLOCKS } from '../../core/blocks/definitions';
import { TEMPLATES } from '../../core/templates';
import { THEME_PRESETS } from '../../core/themes';
import { navigate } from '../../state/route';
import { RetroSun } from '../fx/Backdrop';
import { CountUp } from '../fx/CountUp';
import { Icon } from '../icons/Icon';
import { scrollToSection } from './Landing';
import { useShowcase } from './useShowcase';

export function Hero({ hasWork }: { hasWork: boolean }) {
  const asset = useShowcase();
  const stats = [
    { value: BLOCKS.length, label: 'blocks' },
    { value: THEME_PRESETS.length, label: 'themes' },
    { value: TEMPLATES.length, label: 'templates' },
    { value: 5, label: 'heading effects' },
    { value: 0, label: 'servers needed' },
  ];
  return (
    <section className="land-hero">
      <span className="eyebrow">
        <Icon name="sparkles" size={14} /> Profile README studio
      </span>
      <h1>
        Your GitHub profile,{' '}
        <span className="hero-accent">
          <span className="grad-text">alive</span>
          <svg className="swoosh" viewBox="0 0 220 26" preserveAspectRatio="none" aria-hidden>
            <path d="M4 18 C 50 4, 110 4, 150 12 S 200 22, 216 8" pathLength="1" />
          </svg>
        </span>
        .
        <SpinBadge />
      </h1>
      <p className="lead">
        Build an animated profile README from blocks, feed it live data with your own token, theme it from your avatar — and let a GitHub Action
        refresh it every night.
      </p>
      <div className="hero-ctas">
        <button type="button" className="btn primary lg" onClick={() => navigate('editor')}>
          <Icon name="rocket" size={18} /> {hasWork ? 'Continue editing' : 'Start building'}
        </button>
        <button type="button" className="btn lg" onClick={() => scrollToSection('templates')}>
          <Icon name="layers" size={18} /> Browse templates
        </button>
      </div>

      <div className="hero-stage" aria-label="Example of a generated README">
        <RetroSun id="hero-sun" className="hero-sun" from={58} />
        <div className="hero-window">
          <div className="browser-bar">
            <span className="lights">
              <i />
              <i />
              <i />
            </span>
            <div className="address">
              <Icon name="lock" size={12} />
              <span>
                github.com/<b>octocat</b>
              </span>
            </div>
            <span className="browser-tools">
              <Icon name="refresh" size={14} />
            </span>
          </div>
          <div className="hero-readme">
            {['hero', 'year', 'contrib'].map((k) => {
              const src = asset(k);
              return src ? <img key={k} src={src} alt="" /> : null;
            })}
          </div>
        </div>
        {[
          { k: 'trophies', cls: 'float-a' },
          { k: 'terminal', cls: 'float-b' },
          { k: 'languages', cls: 'float-c' },
          { k: 'level', cls: 'float-d' },
        ].map(({ k, cls }) => {
          const src = asset(k);
          return src ? <img key={k} className={`float-card ${cls}`} src={src} alt="" /> : null;
        })}
      </div>

      <div className="hero-stats">
        {stats.map((s, i) => (
          <div key={s.label} className="hero-stat" style={{ '--i': i } as React.CSSProperties}>
            <strong>
              <CountUp value={s.value} duration={1400} />
            </strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Circular retro badge with text running around a turning ring and a star in the middle. */
function SpinBadge() {
  const text = 'open source · nightly refresh · no server · ';
  return (
    <svg className="spin-badge" viewBox="0 0 120 120" aria-hidden>
      <defs>
        <path id="spin-path" d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0" />
      </defs>
      <circle cx="63" cy="63" r="56" fill="var(--shadow-ink)" />
      <circle cx="60" cy="60" r="56" fill="var(--mustard)" stroke="var(--outline)" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="33" fill="var(--orange)" stroke="var(--outline)" strokeWidth="2.5" />
      <g className="spin-ring">
        <text>
          <textPath href="#spin-path" textLength="268">
            {text.toUpperCase()}
          </textPath>
        </text>
      </g>
      <path className="spin-star" d="M60 41l4.6 14.4L79 60l-14.4 4.6L60 79l-4.6-14.4L41 60l14.4-4.6Z" fill="var(--cream)" stroke="var(--outline)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
