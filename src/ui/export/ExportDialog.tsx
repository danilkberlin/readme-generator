import { useEffect, useRef, useState } from 'react';
import { fetchViewer } from '../../core/api/github';
import { CONFIG_PATH, parseConfig, serializeConfig } from '../../core/config';
import { buildRepoFiles, WORKFLOW_PATH, zipFiles } from '../../core/export/files';
import { SCHEDULES } from '../../core/export/workflow';
import { commitToRepo, type CommitResult } from '../../core/publish/commit';
import { useGenerated } from '../../state/generated';
import { useLive } from '../../state/live';
import { exitRaw } from '../../state/raw';
import { useDoc, useEditor } from '../../state/store';
import { copyText, downloadFile } from '../common/download';
import { Modal } from '../common/Modal';
import { Icon } from '../icons/Icon';
import { burst } from '../fx/confetti';
import { Tabs, type TabOption } from '../common/Tabs';
import { currentWorkflow, type ExportState, useExport } from './exportState';

const TABS: TabOption<ExportState['tab']>[] = [
  { id: 'download', label: 'Download', icon: 'download' },
  { id: 'commit', label: 'Commit', icon: 'git' },
  { id: 'action', label: 'Action', icon: 'zap' },
  { id: 'config', label: 'Config', icon: 'settings' },
];

export function ExportDialog() {
  const state = useExport();
  if (!state.open) return null;
  return (
    <Modal title="Export & publish" onClose={() => state.set({ open: false })}>
      <Tabs value={state.tab} options={TABS} onChange={(tab) => state.set({ tab })} style={{ margin: '-6px -18px 16px', padding: '0 10px' }} />
      <div className="tab-content" key={state.tab}>
      {state.tab === 'download' && <DownloadTab />}
      {state.tab === 'commit' && <CommitTab />}
      {state.tab === 'action' && <ActionTab />}
      {state.tab === 'config' && <ConfigTab />}
      </div>
    </Modal>
  );
}

function useFiles() {
  const doc = useDoc();
  const result = useGenerated();
  const exp = useExport();
  const workflow = exp.includeWorkflow ? currentWorkflow(exp, doc.assetsDir).yaml : undefined;
  return { doc, result, workflow, files: (opts?: { includeAssets?: boolean; includeConfig?: boolean }) => buildRepoFiles(doc, result, { ...opts, workflow }) };
}

function DataWarnings() {
  const doc = useDoc();
  const { assets } = useGenerated();
  const source = useLive((s) => s.data.source);
  const setLeftTab = useEditor((s) => s.setLeftTab);
  const close = () => useExport.getState().set({ open: false });
  if (source !== 'sample' || assets.length === 0) return null;
  return (
    <div className="hint warn">
      <Icon name="alert" size={15} /> Generated SVG cards currently contain <strong>sample data</strong>.{' '}
      {doc.username ? 'Live data has not loaded yet.' : 'Enter your GitHub username first.'}{' '}
      <button
        type="button"
        className="btn ghost sm"
        onClick={() => {
          setLeftTab('data');
          close();
        }}
      >
        Open Data tab
      </button>
    </div>
  );
}

function DownloadTab() {
  const { doc, result, files } = useFiles();
  const { notify, updateStyle } = useEditor.getState();
  const svg = doc.style.cardMode === 'svg' && result.assets.length > 0;
  return (
    <>
      <DataWarnings />
      {svg && (
        <div className="hint">
          This README references {result.assets.length} generated SVG file{result.assets.length > 1 ? 's' : ''} in <code>{doc.assetsDir}/</code>. Use the
          bundle or <em>Commit to GitHub</em> so the images exist in your repo — or{' '}
          <button type="button" className="btn ghost sm" onClick={() => updateStyle({ cardMode: 'service' })}>
            switch cards to public services
          </button>{' '}
          for copy-paste-only Markdown.
        </div>
      )}
      <div className="export-actions">
        <button
          type="button"
          className="btn primary"
          onClick={async () => {
            await copyText(result.markdown);
            notify('Markdown copied to clipboard');
            burst();
          }}
        >
          <Icon name="clipboard" size={16} /> Copy Markdown
        </button>
        <button type="button" className="btn" onClick={() => downloadFile('README.md', result.markdown, 'text/markdown')}>
          <Icon name="download" size={16} /> README.md
        </button>
        <button type="button" className="btn" onClick={() => downloadFile(`${doc.username || 'profile'}-readme.zip`, zipFiles(files()), 'application/zip')}>
          <Icon name="layers" size={16} /> Bundle (.zip)
        </button>
      </div>
      <div className="bundle-map">
        {['README.md', 'assets/readme/', CONFIG_PATH, ...(useExport.getState().includeWorkflow ? [WORKFLOW_PATH] : [])].map((f, i) => (
          <span key={f} className="bundle-file" style={{ '--i': i } as React.CSSProperties}>
            <Icon name={f.endsWith('/') ? 'folder' : f.endsWith('.md') ? 'file' : f.endsWith('.yml') ? 'zap' : 'settings'} size={13} />
            {f}
          </span>
        ))}
      </div>
      <pre className="code-preview">{result.markdown}</pre>
    </>
  );
}

function CommitTab() {
  const { doc, result, files } = useFiles();
  const token = useLive((s) => s.tokens.github);
  const exp = useExport();
  const setLeftTab = useEditor((s) => s.setLeftTab);
  const notify = useEditor((s) => s.notify);
  const [viewer, setViewer] = useState<{ login: string; scopes: string[] } | null>(null);
  const [viewerError, setViewerError] = useState('');
  const [owner, setOwner] = useState(doc.username);
  const [repo, setRepo] = useState(doc.username);
  const [message, setMessage] = useState('docs: update profile README');
  const [includeConfig, setIncludeConfig] = useState(true);
  const [prune, setPrune] = useState(true);
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<CommitResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    fetchViewer(token)
      .then((v) => {
        if (cancelled) return;
        setViewer(v);
        setOwner((o) => o || v.login);
        setRepo((r) => r || v.login);
      })
      .catch((e: unknown) => !cancelled && setViewerError(e instanceof Error ? e.message : String(e)));
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (!token) {
    return (
      <div className="stack">
        <p>
          Sign in by adding a GitHub token: a <strong>fine-grained token</strong> with <em>Contents: Read and write</em> on your{' '}
          <code>&lt;username&gt;/&lt;username&gt;</code> repository (plus <em>Workflows: write</em> to add the Action).
        </p>
        <p className="faint small row">
          <Icon name="shield" size={14} /> The token never leaves your browser except to api.github.com
        </p>
        <button
          type="button"
          className="btn primary"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => {
            setLeftTab('data');
            exp.set({ open: false });
          }}
        >
          Add token in the Data tab
        </button>
      </div>
    );
  }

  const isProfileRepo = owner && owner.toLowerCase() === repo.toLowerCase();
  const toCommit = files({ includeConfig });

  const run = async () => {
    setBusy(true);
    setError('');
    setOutcome(null);
    try {
      const res = await commitToRepo({
        token,
        owner: owner.trim(),
        repo: repo.trim(),
        files: toCommit,
        message: message.trim() || 'docs: update profile README',
        pruneDir: prune ? doc.assetsDir : undefined,
        createIfMissing: !!viewer && viewer.login.toLowerCase() === owner.trim().toLowerCase(),
      });
      setOutcome(res);
      notify(res.status === 'committed' ? `Committed to ${owner}/${repo}` : 'Nothing changed — repository is up to date');
      if (res.status === 'committed') burst();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <DataWarnings />
      <div className="row" style={{ marginBottom: 12 }}>
        <span className={`dot ${viewer ? 'ok' : viewerError ? 'err' : 'busy'}`} />
        <span>{viewer ? `Signed in as @${viewer.login}` : viewerError ? `Token problem: ${viewerError}` : 'Checking token…'}</span>
      </div>
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <div className="field" style={{ flex: 1 }}>
          <label htmlFor="c-owner">Owner</label>
          <input id="c-owner" className="input" value={owner} onChange={(e) => setOwner(e.target.value.trim())} />
        </div>
        <span style={{ paddingBottom: 18 }}>/</span>
        <div className="field" style={{ flex: 1 }}>
          <label htmlFor="c-repo">Repository</label>
          <input id="c-repo" className="input" value={repo} onChange={(e) => setRepo(e.target.value.trim())} />
        </div>
      </div>
      {!isProfileRepo && (
        <p className="faint small row">
          <Icon name="info" size={14} /> Profile READMEs live in a repo named exactly like your username
        </p>
      )}
      <div className="field">
        <label htmlFor="c-msg">Commit message</label>
        <input id="c-msg" className="input" value={message} onChange={(e) => setMessage(e.target.value)} />
      </div>
      <label className="switch">
        <span>Save editor config ({CONFIG_PATH})</span>
        <input type="checkbox" checked={includeConfig} onChange={(e) => setIncludeConfig(e.target.checked)} />
      </label>
      <label className="switch">
        <span>Add GitHub Action ({WORKFLOW_PATH})</span>
        <input type="checkbox" checked={exp.includeWorkflow} onChange={(e) => exp.set({ includeWorkflow: e.target.checked })} />
      </label>
      <label className="switch">
        <span>Remove stale SVGs in {doc.assetsDir}/</span>
        <input type="checkbox" checked={prune} onChange={(e) => setPrune(e.target.checked)} />
      </label>
      <details className="files-list">
        <summary>{toCommit.length} files in one commit</summary>
        <ul>
          {toCommit.map((f) => (
            <li key={f.path}>
              <code>{f.path}</code>
            </li>
          ))}
        </ul>
      </details>
      {error && <div className="hint error"><Icon name="alert" size={15} /> {error}</div>}
      {outcome && (
        <div className="hint">
          <Icon name={outcome.status === 'committed' ? 'check' : 'info'} size={15} /> {outcome.status === 'committed' ? 'Committed' : 'No changes'}
          {outcome.createdRepo ? ' (repository created)' : ''} —{' '}
          <a href={outcome.url} target="_blank" rel="noreferrer">
            open on GitHub
          </a>
        </div>
      )}
      <button type="button" className="btn primary" disabled={busy || !owner || !repo || result.units.length === 0} onClick={run}>
        {busy ? 'Committing…' : `Commit to ${owner || '…'}/${repo || '…'}`}
      </button>
    </>
  );
}

function ActionTab() {
  const doc = useDoc();
  const exp = useExport();
  const notify = useEditor((s) => s.notify);
  const { yaml, error } = currentWorkflow(exp, doc.assetsDir);
  const preset = SCHEDULES.some((s) => s.value === exp.cron) ? exp.cron : 'custom';
  return (
    <>
      <div className="flow-diagram" aria-label="Nightly rebuild flow">
        {(
          [
            ['clock', 'Schedule'],
            ['database', 'Fetch APIs'],
            ['image', 'Render SVG & GIF'],
            ['git', 'Commit'],
          ] as const
        ).map(([icon, label], i) => (
          <span key={label} className="flow-step" style={{ '--i': i } as React.CSSProperties}>
            <span className="flow-icon">
              <Icon name={icon} size={16} />
            </span>
            {label}
          </span>
        ))}
      </div>
      <div className="row wrap" style={{ alignItems: 'flex-end' }}>
        <div className="field" style={{ flex: 1, minWidth: 180 }}>
          <label htmlFor="a-schedule">Schedule</label>
          <select id="a-schedule" className="select" value={preset} onChange={(e) => e.target.value !== 'custom' && exp.set({ cron: e.target.value })}>
            {SCHEDULES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
            <option value="custom">Custom cron…</option>
          </select>
        </div>
        <div className="field" style={{ flex: 1, minWidth: 140 }}>
          <label htmlFor="a-cron">Cron (UTC)</label>
          <input id="a-cron" className="input mono" value={exp.cron} onChange={(e) => exp.set({ cron: e.target.value })} />
        </div>
      </div>
      <div className="row wrap">
        <div className="field" style={{ flex: 2, minWidth: 200 }}>
          <label htmlFor="a-repo">Generator repository</label>
          <input id="a-repo" className="input mono" value={exp.generatorRepo} onChange={(e) => exp.set({ generatorRepo: e.target.value })} />
        </div>
        <div className="field" style={{ flex: 1, minWidth: 100 }}>
          <label htmlFor="a-ref">Ref</label>
          <input id="a-ref" className="input mono" value={exp.generatorRef} onChange={(e) => exp.set({ generatorRef: e.target.value })} />
        </div>
      </div>
      <label className="switch">
        <span>Also rebuild when the config changes</span>
        <input type="checkbox" checked={exp.rebuildOnConfigChange} onChange={(e) => exp.set({ rebuildOnConfigChange: e.target.checked })} />
      </label>
      <label className="switch">
        <span>Include in commit & bundle</span>
        <input type="checkbox" checked={exp.includeWorkflow} onChange={(e) => exp.set({ includeWorkflow: e.target.checked })} />
      </label>
      {error ? (
        <div className="hint error"><Icon name="alert" size={15} /> {error}</div>
      ) : (
        <>
          <div className="export-actions">
            <button
              type="button"
              className="btn"
              onClick={async () => {
                await copyText(yaml!);
                notify('Workflow copied');
              }}
            >
              <Icon name="clipboard" size={16} /> Copy YAML
            </button>
            <button type="button" className="btn" onClick={() => downloadFile('update-readme.yml', yaml!, 'text/yaml')}>
              <Icon name="download" size={16} /> update-readme.yml
            </button>
          </div>
          <div className="hint">
            <strong>Secrets</strong> (repo → Settings → Secrets and variables → Actions), all optional: <code>README_GITHUB_TOKEN</code> for private
            contributions, <code>WAKATIME_API_KEY</code>, <code>LASTFM_API_KEY</code>. Without them the built-in <code>GITHUB_TOKEN</code> is used.
          </div>
          <pre className="code-preview">{yaml}</pre>
        </>
      )}
    </>
  );
}

function ConfigTab() {
  const doc = useDoc();
  const token = useLive((s) => s.tokens.github);
  const { load, notify } = useEditor.getState();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const json = serializeConfig(doc);

  const apply = (text: string, from: string) => {
    try {
      exitRaw();
      const next = parseConfig(text);
      load(next);
      notify(`Loaded ${next.blocks.length} blocks from ${from}`);
      useExport.getState().set({ open: false });
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Invalid config', 'error');
    }
  };

  const loadFromRepo = async () => {
    if (!doc.username) return notify('Enter your GitHub username first', 'error');
    setBusy(true);
    try {
      const user = encodeURIComponent(doc.username);
      const res = token
        ? await fetch(`https://api.github.com/repos/${user}/${user}/contents/${CONFIG_PATH}`, {
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.raw+json' },
          })
        : await fetch(`https://raw.githubusercontent.com/${user}/${user}/HEAD/${CONFIG_PATH}`);
      if (!res.ok) throw new Error(res.status === 404 ? `No ${CONFIG_PATH} in ${doc.username}/${doc.username}` : `HTTP ${res.status}`);
      apply(await res.text(), `${doc.username}/${doc.username}`);
    } catch (e) {
      notify(e instanceof Error ? e.message : String(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <p className="faint small row" style={{ marginTop: 0 }}>
        <Icon name="shield" size={14} /> Blocks, style and palette — never tokens
      </p>
      <div className="export-actions">
        <button type="button" className="btn primary" onClick={() => downloadFile('readme.config.json', json, 'application/json')}>
          <Icon name="download" size={16} /> Download config
        </button>
        <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
          <Icon name="upload" size={16} /> Load from file
        </button>
        <button type="button" className="btn" disabled={busy || !doc.username} onClick={loadFromRepo}>
          {busy ? 'Loading…' : `Load from ${doc.username || '<user>'}/${doc.username || '<user>'}`}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) apply(await file.text(), file.name);
          }}
        />
      </div>
      <pre className="code-preview">{json}</pre>
    </>
  );
}
