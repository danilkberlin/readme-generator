import { useEffect, useState } from 'react';

const KEY = 'rg-ui-theme';
type UiTheme = 'light' | 'dark';

const systemTheme = (): UiTheme => (globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

function readStored(): UiTheme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

/** Applies the stored UI theme before the first paint (call once at startup). */
export function applyStoredUiTheme() {
  const stored = readStored();
  if (stored) document.documentElement.dataset.theme = stored;
}

/** Paper ⇄ espresso switch for the editor UI. A sun that sets into a crescent moon. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<UiTheme>(() => readStored() ?? systemTheme());

  useEffect(() => {
    if (readStored()) return;
    const mq = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
    const on = () => setTheme(mq.matches ? 'dark' : 'light');
    mq?.addEventListener('change', on);
    return () => mq?.removeEventListener('change', on);
  }, []);

  const toggle = () => {
    const next: UiTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* private mode: the choice simply isn't remembered */
    }
  };

  const dark = theme === 'dark';
  return (
    <button type="button" className={`btn icon theme-toggle ${dark ? 'is-dark' : ''}`} onClick={toggle} data-tip={dark ? 'Paper theme' : 'Espresso theme'} data-tip-pos="left" aria-label={dark ? 'Switch to the light theme' : 'Switch to the dark theme'}>
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
        <mask id="tt-moon">
          <rect width="24" height="24" fill="#fff" />
          <circle className="tt-bite" cx="24" cy="4" r="7" fill="#000" />
        </mask>
        <g className="tt-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="2.2" x2="12" y2="4.4" transform={`rotate(${a} 12 12)`} />
          ))}
        </g>
        <circle className="tt-disc" cx="12" cy="12" r="5" fill="currentColor" mask="url(#tt-moon)" />
      </svg>
    </button>
  );
}
