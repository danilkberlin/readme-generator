import type { ReactNode } from 'react';
import { Icon, type IconName } from '../icons/Icon';
import { SectionTitle } from './SectionTitle';

const Mock = ({ children }: { children: ReactNode }) => (
  <div className="step-mock" aria-hidden>
    {children}
  </div>
);

const STEPS: { icon: IconName; title: string; text: ReactNode; mock: ReactNode }[] = [
  {
    icon: 'git',
    title: 'Connect your profile',
    text: (
      <>
        Type your GitHub username in the top bar — the preview switches to your real profile. Add a token in <b>Data → Tokens</b> to unlock the
        contribution calendar, commits and 5,000 requests an hour. Tokens never leave your browser.
      </>
    ),
    mock: (
      <Mock>
        <span className="mock-pill">
          <Icon name="git" size={14} /> github.com/<b>you</b>
        </span>
        <span className="mock-pill live">
          <span className="dot ok" /> Live · token
        </span>
      </Mock>
    ),
  },
  {
    icon: 'blocks',
    title: 'Pick a template or build from blocks',
    text: (
      <>
        Start from <b>Templates</b>, or click / drag tiles from the <b>Library</b>. Reorder with the grip, hide or duplicate blocks, and click any
        block — in the list or right in the preview — to open its settings.
      </>
    ),
    mock: (
      <Mock>
        {(
          [
            ['banner', 'Header', 'cat-Intro'],
            ['grid', 'Contribution graph', 'cat-GitHub'],
            ['trophy', 'Trophies', 'cat-GitHub'],
          ] as const
        ).map(([icon, label, cat]) => (
          <span key={label} className={`mock-tile ${cat}`}>
            <span className="tile-icon">
              <Icon name={icon} size={14} />
            </span>
            {label}
          </span>
        ))}
      </Mock>
    ),
  },
  {
    icon: 'palette',
    title: 'Make it yours',
    text: (
      <>
        In <b>Style</b>, choose a theme and layout, switch to <b>Images only</b> with an animated heading effect, extract a palette from your
        avatar and let the contrast check fix anything unreadable.
      </>
    ),
    mock: (
      <Mock>
        <span className="mock-orbs">
          {['#f0641e', '#eba535', '#1f150e', '#f6ead6'].map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
        </span>
        <span className="effect-chip fx-gradient" aria-pressed="true">
          <span>Gradient</span>
        </span>
      </Mock>
    ),
  },
  {
    icon: 'monitor',
    title: 'Preview & fine-tune',
    text: (
      <>
        Check the README in a light or dark viewer, inside a browser or a phone frame, and zoom in. Switch to <b>Markdown</b> for raw edits — your
        untouched blocks keep their settings.
      </>
    ),
    mock: (
      <Mock>
        <span className="mock-seg">
          <Icon name="sun" size={14} />
          <Icon name="moon" size={14} className="on" />
        </span>
        <span className="mock-seg">
          <Icon name="monitor" size={14} className="on" />
          <Icon name="phone" size={14} />
        </span>
        <span className="mock-seg">
          <Icon name="layout" size={14} className="on" />
          <Icon name="code" size={14} />
        </span>
      </Mock>
    ),
  },
  {
    icon: 'rocket',
    title: 'Publish & automate',
    text: (
      <>
        <b>Export</b> commits the README, SVG & GIF assets and config to <code>&lt;you&gt;/&lt;you&gt;</code> in one commit. Add the nightly GitHub
        Action and your profile refreshes itself — or download everything as a zip.
      </>
    ),
    mock: (
      <Mock>
        <span className="btn primary sm">
          <Icon name="rocket" size={14} /> Export
        </span>
        <span className="mock-pill">
          <Icon name="clock" size={14} /> nightly · 03:00 UTC
        </span>
      </Mock>
    ),
  },
];

const SHORTCUTS: [string[], string][] = [
  [['⌘', 'K'], 'Command palette — actions, blocks, templates, themes'],
  [['⌘', 'Z'], 'Undo'],
  [['⇧', '⌘', 'Z'], 'Redo'],
  [['↑', '↓'], 'Move through menus and the palette'],
  [['Esc'], 'Close menus and dialogs'],
  [['Click'], 'Select a section in the preview to edit it'],
  [['⌘', 'Click'], 'Open a link inside the preview'],
];

export function HowTo() {
  return (
    <section id="how" className="land-section">
      <SectionTitle index={3} icon="sliders" kicker="How it works" title={<>From zero to a <em>living profile</em> in five steps</>}>
        Everything happens in your browser. GitHub Actions takes over afterwards to keep it fresh.
      </SectionTitle>
      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className="step reveal" style={{ '--i': i } as React.CSSProperties}>
            <span className="step-num">
              <Icon name={s.icon} size={18} />
              <em>{i + 1}</em>
            </span>
            <div className="step-body">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              {s.mock}
            </div>
          </li>
        ))}
      </ol>
      <div className="shortcuts reveal">
        <h3>
          <Icon name="keyboard" size={18} /> Keyboard shortcuts
        </h3>
        <div className="shortcut-grid">
          {SHORTCUTS.map(([keys, label]) => (
            <div key={label} className="shortcut">
              <span className="keys">
                {keys.map((k) => (
                  <kbd key={k}>{k}</kbd>
                ))}
              </span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="docs-cta reveal">
        <div>
          <h3>Want the details?</h3>
          <p>Nine short guides cover every panel, token permissions, the GitHub Action, the CLI and the config format.</p>
        </div>
        <a className="btn primary lg" href="#/docs">
          <Icon name="book" size={18} /> Read the docs
        </a>
      </div>
    </section>
  );
}
