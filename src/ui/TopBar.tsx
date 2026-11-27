import { useEffect, useState } from 'react';
import { useLive } from '../state/live';
import { useExport } from './export/exportState';
import { TemplateMenu } from './TemplateMenu';
import { enterRaw, exitRaw } from '../state/raw';
import { Icon } from './icons/Icon';
import { useDoc, useEditor } from '../state/store';

export function TopBar() {
  const doc = useDoc();
  const mode = useEditor((s) => s.mode);
  const canUndo = useEditor((s) => s.history.past.length > 0);
  const canRedo = useEditor((s) => s.history.future.length > 0);
  const { undo, redo, setUsername } = useEditor.getState();
  const [username, setLocal] = useState(doc.username);

  useEffect(() => setLocal(doc.username), [doc.username]);

  return (
    <header className="topbar">
      <div className="brand">
        <img className="brand-logo" src="./favicon.svg" alt="" />
        README Dev-Editor
      </div>
      <label className="username" title="Your GitHub username">
        <span>github.com/</span>
        <input
          value={username}
          placeholder="username"
          aria-label="GitHub username"
          spellCheck={false}
          onChange={(e) => setLocal(e.target.value)}
          onBlur={() => username.trim() !== doc.username && setUsername(username)}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        />
      </label>
      <TemplateMenu />
      <div className="row">
        <button type="button" className="btn ghost icon" title="Undo (⌘Z)" aria-label="Undo" disabled={!canUndo || mode === 'raw'} onClick={undo}>
          <Icon name="undo" />
        </button>
        <button type="button" className="btn ghost icon" title="Redo (⇧⌘Z)" aria-label="Redo" disabled={!canRedo || mode === 'raw'} onClick={redo}>
          <Icon name="redo" />
        </button>
      </div>
      <div className="segmented" role="group" aria-label="Editor mode">
        <button type="button" aria-pressed={mode === 'visual'} onClick={exitRaw}>
          Visual
        </button>
        <button type="button" aria-pressed={mode === 'raw'} onClick={enterRaw}>
          Markdown
        </button>
      </div>
      <span className="grow" />
      <LivePill />
      <button type="button" className="btn primary" onClick={() => useExport.getState().set({ open: true })}>
        Export & publish
      </button>
    </header>
  );
}

function LivePill() {
  const status = useLive((s) => s.status);
  const source = useLive((s) => s.data.source);
  const errors = useLive((s) => s.data.errors.length);
  const setLeftTab = useEditor((s) => s.setLeftTab);
  const label =
    status === 'loading' ? 'Loading live data…' : source === 'token' ? 'Live data · token' : source === 'public' ? 'Live data · public' : 'Sample data';
  const dot = status === 'loading' ? 'busy' : status === 'error' ? 'err' : source === 'sample' ? '' : errors ? 'warn' : 'ok';
  return (
    <button type="button" className="pill" onClick={() => setLeftTab('data')} title="Connect APIs and tokens">
      <span className={`dot ${dot}`} />
      {label}
      {source !== 'token' && <span className="faint">· add token</span>}
    </button>
  );
}
