import { tiltHandlers } from '../fx/useTilt';
import { Icon, type IconName } from '../icons/Icon';
import { SectionTitle } from './SectionTitle';

const FEATURES: { icon: IconName; title: string; text: string; c1: string; c2: string }[] = [
  {
    icon: 'zap',
    title: 'Live data, your token',
    text: 'Real numbers from GitHub GraphQL with your own token, fetched straight from your browser. No backend, no shared rate limits.',
    c1: 'var(--orange)',
    c2: 'var(--espresso)',
  },
  {
    icon: 'sparkles',
    title: 'Animated, image-only',
    text: 'Aurora banners, a 3D contribution city, a snake GIF, trophies and odometers — every section can be an animated SVG or GIF.',
    c1: 'var(--mustard)',
    c2: 'var(--espresso)',
  },
  {
    icon: 'clock',
    title: 'Refreshes every night',
    text: 'One click adds a GitHub Action that re-fetches data and re-renders the cards nightly. Quote of the day and seasonal effects included.',
    c1: 'var(--teal)',
    c2: 'var(--cream)',
  },
  {
    icon: 'palette',
    title: 'Palette from your avatar',
    text: 'K-means pulls colours from your profile picture; the WCAG check fixes anything unreadable in light and dark mode.',
    c1: 'var(--cherry)',
    c2: 'var(--cream)',
  },
  {
    icon: 'image',
    title: 'Cards you own',
    text: 'SVG cards are generated here and committed to your repo — no hot-linked services that rate-limit or go down.',
    c1: 'var(--olive)',
    c2: 'var(--cream)',
  },
  {
    icon: 'code',
    title: 'Visual ⇄ Markdown',
    text: 'Switch to raw Markdown at any time. Untouched blocks keep their settings, your edits become custom blocks — nothing is lost.',
    c1: 'var(--orange-deep)',
    c2: 'var(--cream)',
  },
  {
    icon: 'git',
    title: 'One-commit publishing',
    text: 'README, SVG & GIF assets, config and the workflow land in your <user>/<user> repository in a single commit.',
    c1: 'var(--teal)',
    c2: 'var(--cream)',
  },
  {
    icon: 'shield',
    title: 'Private by design',
    text: 'Tokens stay in your browser — in memory, the tab, or AES-GCM encrypted — and are never written into the README or config.',
    c1: 'var(--espresso)',
    c2: 'var(--cream)',
  },
];

const ROWS: { label: string; typical: boolean | 'partial' }[] = [
  { label: 'Copy-paste Markdown', typical: true },
  { label: 'Live data with your own token', typical: false },
  { label: 'Cards generated into your repo (no rate-limited services)', typical: false },
  { label: 'Animated SVG and GIF sections', typical: 'partial' },
  { label: 'Nightly auto-refresh via GitHub Action', typical: 'partial' },
  { label: 'Palette from your avatar + contrast fixes', typical: false },
  { label: 'Visual editor ⇄ raw Markdown round-trip', typical: false },
  { label: 'Publish to your profile repo in one commit', typical: false },
];

function Mark({ value }: { value: boolean | 'partial' }) {
  if (value === 'partial') return <span className="mark partial" data-tip="Usually via separate tools">~</span>;
  return (
    <span className={`mark ${value ? 'yes' : 'no'}`}>
      <Icon name={value ? 'check' : 'close'} size={14} strokeWidth={2.6} />
    </span>
  );
}

export function Why() {
  return (
    <section id="why" className="land-section">
      <SectionTitle index={1} icon="star" kicker="Why it’s different" title={<>Not another <em>badge generator</em></>}>
        Most README generators paste static Markdown and hot-link third-party cards. This one is a studio: it renders the cards itself, from your
        live data, in your colours — and keeps them fresh.
      </SectionTitle>
      <div className="feature-grid">
        {FEATURES.map((f, i) => {
          const tilt = tiltHandlers(6);
          return (
            <article
              key={f.title}
              className="feature reveal"
              style={{ '--i': i, '--c1': f.c1, '--c2': f.c2 } as React.CSSProperties}
              onPointerMove={tilt.onPointerMove}
              onPointerLeave={tilt.onPointerLeave}
            >
              <span className="feature-icon">
                <Icon name={f.icon} size={22} />
              </span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          );
        })}
      </div>

      <div className="compare reveal">
        <div className="compare-head">
          <span />
          <span>Typical generators</span>
          <span className="compare-us">README dev·editor</span>
        </div>
        {ROWS.map((r) => (
          <div key={r.label} className="compare-row">
            <span>{r.label}</span>
            <Mark value={r.typical} />
            <Mark value />
          </div>
        ))}
      </div>
    </section>
  );
}
