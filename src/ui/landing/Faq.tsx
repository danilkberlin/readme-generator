import { navigate } from '../../state/route';
import { Logo } from '../fx/Logo';
import { Icon } from '../icons/Icon';
import { scrollToSection } from './Landing';
import { SectionTitle } from './SectionTitle';

const FAQ: [string, string][] = [
  ['Do my tokens leave the browser?', 'Only to the API they belong to — api.github.com, wakatime.com or last.fm. They are kept in memory by default (or in the tab session, or encrypted with your passphrase) and are never written into the README or the config file.'],
  ['Why images instead of Markdown text?', 'GitHub strips CSS and JavaScript from READMEs. SVG and GIF files keep animations, gradients, fonts and your palette, and they render identically for every visitor in light and dark mode.'],
  ['Will my README really update by itself?', 'Yes. The generated GitHub Action runs nightly (03:00 UTC by default), fetches fresh data with the repository’s built-in token, re-renders the cards and commits only when something changed.'],
  ['Do I need a server or an account here?', 'No. The editor is a static app. Your GitHub repository stores the result, and GitHub Actions does the nightly work.'],
  ['Does it work without a token?', 'Yes — the public API covers your profile, repositories, stars and languages. Cards that need the contribution calendar (snake, 3D city, streak, rhythm) light up once you add a token.'],
  ['Can I come back and edit later?', 'Your work autosaves in the browser, and every commit includes .readme/config.json. Load it from your profile repository or a file to continue where you left off.'],
];

export function Faq({ hasWork }: { hasWork: boolean }) {
  return (
    <>
      <section id="faq" className="land-section">
        <SectionTitle index={4} icon="info" kicker="FAQ" title={<>Good <em>questions</em></>} />
        <div className="faq">
          {FAQ.map(([q, a], i) => (
            <details key={q} className="faq-item reveal" style={{ '--i': i } as React.CSSProperties}>
              <summary>
                <span>{q}</span>
                <Icon name="plus" size={18} className="faq-toggle" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cta-band reveal">
        <div className="cta-glow" aria-hidden />
        <h2>Ready to bring your profile to life?</h2>
        <p>Pick a template, connect your data, publish in one commit.</p>
        <div className="hero-ctas">
          <button type="button" className="btn primary lg" onClick={() => navigate('editor')}>
            <Icon name="rocket" size={18} /> {hasWork ? 'Continue editing' : 'Start building'}
          </button>
          <button type="button" className="btn lg" onClick={() => scrollToSection('templates')}>
            <Icon name="layers" size={18} /> Browse templates
          </button>
        </div>
      </section>

      <footer className="land-footer">
        <div className="brand">
          <Logo size={24} />
          <div className="wordmark">
            <strong>README</strong>
            <span>dev·editor</span>
          </div>
        </div>
        <span className="faint">Built with React, SVG and a lot of keyframes.</span>
        <div className="row">
          <button type="button" className="land-link" onClick={() => navigate('editor')}>
            Editor
          </button>
          <a className="land-link" href="#/docs">
            <Icon name="book" size={14} /> Docs
          </a>
          <a className="land-link" href="https://github.com/danilkberlin/readme-generator" target="_blank" rel="noreferrer">
            <Icon name="git" size={14} /> Source
          </a>
        </div>
      </footer>
    </>
  );
}
