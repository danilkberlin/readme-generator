import { useEffect, useState } from 'react';
import { useLive } from '../state/live';
import { enterRaw, exitRaw } from '../state/raw';
import { useDoc, useEditor } from '../state/store';
import { Segmented } from './common/Segmented';
import { ThemeToggle } from './common/ThemeToggle';
import { useExport } from './export/exportState';
import { Logo } from './fx/Logo';
import { Icon } from './icons/Icon';
import { TemplateMenu } from './TemplateMenu';

export function TopBar({ onCommand }: { onCommand?: () => void }) {
  const doc = useDoc();
  const mode = useEditor((s) => s.mode);
  const canUndo = useEditor((s) => s.history.past.length > 0);
  const canRedo = useEditor((s) => s.history.future.length > 0);
  const loading = useLive((s) => s.status === 'loading');
  const { undo, redo, setUsername } = useEditor.getState();
  const [username, setLocal] = useState(doc.username);

  useEffect(() => setLocal(doc.username), [doc.username]);

  return (
    <header className="topbar">
      <a className="brand" href="#/" data-tip="Start page" aria-label="Back to the start page">
        <Logo />
        <div className="wordmark">
          <strong>README</strong>
          <span>dev·editor</span>
        </div>
      </a>
      <label className="username" data-tip="Your GitHub username">
        <Icon name="git" size={16} />
        <span className="username-prefix">github.com/</span>
        <input
          value={username}
          placeholder="username"
          aria-label="GitHub username"
          spellCheck={false}
          onChange={(e) => setLocal(e.target.value)}
          onBlur={() => username.trim() !== doc.username && setUsername(username)}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        />
        <span className="username-glow" />
      </label>
      <TemplateMenu />
      <div className="toolbar-group">
        <button type="button" className="btn ghost icon" data-tip="Undo  ⌘Z" aria-label="Undo" disabled={!canUndo || mode === 'raw'} onClick={undo}>
          <Icon name="undo" />
        </button>
        <button type="button" className="btn ghost icon" data-tip="Redo  ⇧⌘Z" aria-label="Redo" disabled={!canRedo || mode === 'raw'} onClick={redo}>
          <Icon name="redo" />
        </button>
      </div>
      <Segmented
        label="Editor mode"
        value={mode}
        onChange={(m) => (m === 'raw' ? enterRaw() : exitRaw())}
        options={[
          { value: 'visual', label: 'Visual', icon: 'layout' },
          { value: 'raw', label: 'Markdown', icon: 'code' },
        ]}
      />
      <span className="grow" />
      <LivePill />
      <a className="btn ghost icon docs-btn" href="#/docs" data-tip="Documentation" data-tip-pos="left" aria-label="Open the documentation">
        <Icon name="book" />
      </a>
      <ThemeToggle />
      {onCommand && (
        <button type="button" className="btn ghost cmdk-btn" onClick={onCommand} data-tip="Command palette" data-tip-pos="left" aria-label="Open command palette">
          <Icon name="search" size={16} />
          <kbd>⌘K</kbd>
        </button>
      )}
      <button type="button" className="btn primary export-btn" onClick={() => useExport.getState().set({ open: true })}>
        <Icon name="rocket" size={17} />
        <span>Export</span>
      </button>
      {loading && <div className="topbar-progress" />}
    </header>
  );
}

function LivePill() {
  const status = useLive((s) => s.status);
  const source = useLive((s) => s.data.source);
  const errors = useLive((s) => s.data.errors.length);
  const setLeftTab = useEditor((s) => s.setLeftTab);
  const tone = status === 'loading' ? 'busy' : status === 'error' ? 'err' : source === 'sample' ? 'idle' : errors ? 'warn' : 'ok';
  const label = status === 'loading' ? 'Syncing' : source === 'token' ? 'Live · token' : source === 'public' ? 'Live · public' : 'Sample data';
  return (
    <button type="button" className={`pill live-pill tone-${tone}`} onClick={() => setLeftTab('data')} data-tip={source === 'token' ? 'GraphQL with your token' : 'Add a token for full live data'}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
        <circle cx="9" cy="9" r="3.2" fill="currentColor" />
        {tone !== 'idle' && (
          <>
            <circle cx="9" cy="9" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.4">
              <animate attributeName="r" values="3.2;8.5" dur="1.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values=".9;0" dur="1.8s" repeatCount="indefinite" />
            </circle>
            <circle cx="9" cy="9" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.4">
              <animate attributeName="r" values="3.2;8.5" dur="1.8s" begin=".9s" repeatCount="indefinite" />
              <animate attributeName="opacity" values=".9;0" dur="1.8s" begin=".9s" repeatCount="indefinite" />
            </circle>
          </>
        )}
      </svg>
      <span>{label}</span>
    </button>
  );
}
