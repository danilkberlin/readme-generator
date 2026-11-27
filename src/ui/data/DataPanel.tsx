import { useState } from 'react';
import { updateBlockProps } from '../../core/document';
import type { Tokens } from '../../core/types';
import { useLive } from '../../state/live';
import { useDoc, useEditor } from '../../state/store';
import { Icon } from '../icons/Icon';
import { forgetAllTokens, hasEncryptedVault, persistTokens, unlockVault, type VaultMode } from '../../state/vault';

const TOKEN_URL =
  'https://github.com/settings/personal-access-tokens/new?name=README%20Dev-Editor&description=Live%20data%20and%20profile%20README%20commits';

function SecretInput({ id, label, value, placeholder, onChange, help }: { id: string; label: string; value: string; placeholder: string; onChange: (v: string) => void; help?: React.ReactNode }) {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="row">
        <input
          id={id}
          className="input mono"
          type={show ? 'text' : 'password'}
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => onChange(e.target.value.trim())}
        />
        <button type="button" className="btn icon" aria-label={show ? 'Hide' : 'Show'} onClick={() => setShow(!show)}>
          <Icon name={show ? 'eyeOff' : 'eye'} size={16} />
        </button>
      </div>
      {help && <span className="help">{help}</span>}
    </div>
  );
}

const VAULT_MODES: { value: VaultMode; label: string; help: string }[] = [
  { value: 'memory', label: 'Memory', help: 'Forgotten when you reload the page. Safest.' },
  { value: 'session', label: 'This tab', help: 'Kept in sessionStorage until the tab is closed.' },
  { value: 'encrypted', label: 'Encrypted', help: 'Saved on this device, encrypted with your passphrase (AES-GCM + PBKDF2).' },
];

export function DataPanel() {
  const doc = useDoc();
  const live = useLive();
  const { notify, change } = useEditor.getState();
  const [draft, setDraft] = useState<Tokens>(live.tokens);
  const [passphrase, setPassphrase] = useState('');
  const [busy, setBusy] = useState(false);
  const data = live.data;
  const dirty = JSON.stringify(draft) !== JSON.stringify(live.tokens);

  const apply = async () => {
    setBusy(true);
    try {
      await persistTokens(draft, live.vaultMode, passphrase || undefined);
      live.setTokens({ ...draft });
      notify(draft.github ? 'Token saved — loading live data…' : 'Tokens updated');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Could not save tokens', 'error');
    } finally {
      setBusy(false);
    }
  };

  const unlock = async () => {
    setBusy(true);
    try {
      const tokens = await unlockVault(passphrase);
      setDraft(tokens);
      live.setTokens(tokens);
      live.setVaultLocked(false);
      notify('Vault unlocked');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Could not unlock', 'error');
    } finally {
      setBusy(false);
    }
  };

  const importProfile = () => {
    const profile = data.profile;
    if (!profile || data.source === 'sample') return;
    change((d) => {
      let next = d;
      for (const block of d.blocks) {
        if (block.type === 'header' && !String(block.props.name ?? '').trim()) next = updateBlockProps(next, block.id, { name: profile.name });
        if (block.type === 'about' && !String(block.props.bio ?? '').trim() && profile.bio) next = updateBlockProps(next, block.id, { bio: profile.bio });
        if (block.type === 'socials') {
          const links = Array.isArray(block.props.links) ? [...(block.props.links as { network: string; value: string }[])] : [];
          const fill = (network: string, value: string) => {
            if (!value) return;
            const slot = links.find((l) => l.network === network);
            if (slot && !slot.value) slot.value = value;
            else if (!slot) links.push({ network, value });
          };
          fill('x', profile.twitter);
          fill('website', profile.blog);
          next = updateBlockProps(next, block.id, { links });
        }
      }
      return next;
    });
    notify('Imported name, bio and links from your GitHub profile');
  };

  const sourceLabel = data.source === 'token' ? 'Live · token' : data.source === 'public' ? 'Live · public API' : 'Sample data';

  return (
    <>
      <section className="section">
        <h3 className="section-title">Live data</h3>
        <div className="live-card">
          <div className="row between">
            <span className="row">
              <span className={`dot ${live.status === 'loading' ? 'busy' : live.status === 'error' ? 'err' : data.source === 'sample' ? '' : 'ok'}`} />
              <strong>{live.status === 'loading' ? 'Loading…' : sourceLabel}</strong>
            </span>
            <button type="button" className="btn sm" disabled={!doc.username || live.status === 'loading'} onClick={() => live.refresh(true)}>
              <Icon name="refresh" size={15} className={live.status === 'loading' ? 'spin' : ''} /> Refresh
            </button>
          </div>
          {!doc.username && <p className="faint small">Enter your GitHub username in the top bar to load your real profile.</p>}
          {data.profile && data.source !== 'sample' && (
            <div className="profile">
              <img src={`${data.profile.avatarUrl}${data.profile.avatarUrl.includes('?') ? '&' : '?'}s=80`} alt="" width={40} height={40} />
              <div style={{ minWidth: 0 }}>
                <strong>{data.profile.name}</strong>
                <div className="faint small" style={{ margin: 0 }}>
                  @{data.profile.login} · {data.stats?.repos ?? 0} repos · {data.stats?.stars ?? 0} stars · {data.profile.followers} followers
                </div>
              </div>
            </div>
          )}
          {data.rateLimit && (
            <div className="faint small">
              API budget: {data.rateLimit.remaining}/{data.rateLimit.limit} · resets {new Date(data.rateLimit.reset * 1000).toLocaleTimeString()}
            </div>
          )}
          {data.fetchedAt && <div className="faint small">Fetched {new Date(data.fetchedAt).toLocaleTimeString()} · cached for 10 min</div>}
          {data.profile && data.source !== 'sample' && (
            <button type="button" className="btn sm block" style={{ marginTop: 8 }} onClick={importProfile}>
              Import name, bio & links into blocks
            </button>
          )}
        </div>
        {data.errors.length > 0 && (
          <div className="hint warn">
            {data.errors.map((e) => (
              <div key={e} className="row"><Icon name="alert" size={14} /> {e}</div>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <h3 className="section-title">API tokens</h3>
        <p className="hint">
          <Icon name="lock" size={15} /> Tokens stay in your browser. They are sent only to the API they belong to (api.github.com, wakatime.com, last.fm) and are
          never written into the README or the config file.
        </p>
        {live.vaultLocked ? (
          <div className="field">
            <label htmlFor="unlock">Passphrase to unlock saved tokens</label>
            <div className="row">
              <input id="unlock" className="input" type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && unlock()} />
              <button type="button" className="btn primary" disabled={!passphrase || busy} onClick={unlock}>
                Unlock
              </button>
            </div>
            <button
              type="button"
              className="btn ghost sm danger"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => {
                forgetAllTokens();
                live.setVaultLocked(false);
              }}
            >
              Forget saved tokens
            </button>
          </div>
        ) : (
          <>
            <SecretInput
              id="token-github"
              label="GitHub token"
              value={draft.github ?? ''}
              placeholder="github_pat_… or ghp_…"
              onChange={(github) => setDraft({ ...draft, github })}
              help={
                <>
                  Unlocks GraphQL: contribution calendar, commits, language bytes, 5000 req/h.{' '}
                  <a href={TOKEN_URL} target="_blank" rel="noreferrer">
                    Create a fine-grained token
                  </a>{' '}
                  — public read access is enough; add <em>Contents: write</em> on your profile repo to commit.
                </>
              }
            />
            <SecretInput
              id="token-wakatime"
              label="WakaTime API key (optional)"
              value={draft.wakatime ?? ''}
              placeholder="waka_…"
              onChange={(wakatime) => setDraft({ ...draft, wakatime })}
            />
            <SecretInput
              id="token-lastfm"
              label="Last.fm API key (optional)"
              value={draft.lastfm ?? ''}
              placeholder="32-character key"
              onChange={(lastfm) => setDraft({ ...draft, lastfm })}
            />
            <div className="field">
              <span className="field-label">Remember tokens</span>
              <div className="segmented full">
                {VAULT_MODES.map((m) => (
                  <button key={m.value} type="button" aria-pressed={live.vaultMode === m.value} onClick={() => live.setVaultMode(m.value)}>
                    {m.label}
                  </button>
                ))}
              </div>
              <span className="help">{VAULT_MODES.find((m) => m.value === live.vaultMode)?.help}</span>
            </div>
            {live.vaultMode === 'encrypted' && (
              <div className="field">
                <label htmlFor="passphrase">Passphrase</label>
                <input id="passphrase" className="input" type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} placeholder={hasEncryptedVault() ? 'Re-enter to update' : 'Choose a passphrase'} />
              </div>
            )}
            <div className="row">
              <button type="button" className="btn primary" disabled={busy || (!dirty && live.vaultMode !== 'encrypted') || (live.vaultMode === 'encrypted' && !passphrase)} onClick={apply}>
                {busy ? 'Saving…' : 'Use tokens'}
              </button>
              {Object.keys(live.tokens).length > 0 && (
                <button
                  type="button"
                  className="btn ghost danger"
                  onClick={() => {
                    forgetAllTokens();
                    setDraft({});
                    live.setTokens({});
                    notify('Tokens removed from this browser');
                  }}
                >
                  Remove all
                </button>
              )}
            </div>
          </>
        )}
      </section>

      <section className="section">
        <h3 className="section-title">CORS proxy (optional)</h3>
        <div className="field">
          <input className="input mono" value={live.corsProxy} placeholder="https://corsproxy.io/?url={url}" onChange={(e) => live.setCorsProxy(e.target.value)} spellCheck={false} />
          <span className="help">
            Used only for keyless requests (RSS feeds, Custom API) that browsers block. Requests with tokens never go through it. The GitHub
            Action fetches server-side and needs no proxy.
          </span>
        </div>
      </section>
    </>
  );
}
