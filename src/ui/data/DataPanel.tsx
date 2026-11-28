import { useState } from 'react';
import { updateBlockProps } from '../../core/document';
import type { Tokens } from '../../core/types';
import { useLive } from '../../state/live';
import { useDoc, useEditor } from '../../state/store';
import { Segmented, type SegmentOption } from '../common/Segmented';
import { SectionHeader } from '../common/SectionHeader';
import { CountUp } from '../fx/CountUp';
import { Sparkline } from '../fx/Sparkline';
import { Icon, type IconName } from '../icons/Icon';
import { forgetAllTokens, hasEncryptedVault, MIN_PASSPHRASE, persistTokens, type VaultMode, unlockVault } from '../../state/vault';

const TOKEN_URL =
  'https://github.com/settings/personal-access-tokens/new?name=README%20Dev-Editor&description=Live%20data%20and%20profile%20README%20commits';

function SecretInput({ id, label, icon, value, placeholder, onChange, help }: { id: string; label: string; icon: IconName; value: string; placeholder: string; onChange: (v: string) => void; help?: string }) {
  const [show, setShow] = useState(false);
  const filled = value.length > 0;
  return (
    <div className={`secret${filled ? ' filled' : ''}`}>
      <div className="secret-head">
        <span className="secret-icon">
          <Icon name={icon} size={15} />
        </span>
        <label htmlFor={id}>{label}</label>
        {help && (
          <span className="tip-dot" data-tip={help} data-tip-pos="left" tabIndex={0} aria-label={help}>
            <Icon name="info" size={12} />
          </span>
        )}
        <span className="secret-state" data-tip={filled ? 'Token set' : 'Empty'}>
          <Icon name={filled ? 'lock' : 'unlock'} size={13} />
        </span>
      </div>
      <div className="secret-input">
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
        <button type="button" className="btn ghost icon" aria-label={show ? 'Hide' : 'Show'} data-tip={show ? 'Hide' : 'Reveal'} onClick={() => setShow(!show)}>
          <Icon name={show ? 'eyeOff' : 'eye'} size={15} />
        </button>
      </div>
    </div>
  );
}

const VAULT_MODES: SegmentOption<VaultMode>[] = [
  { value: 'memory', label: 'Memory', icon: 'zap' },
  { value: 'session', label: 'Tab', icon: 'clock' },
  { value: 'encrypted', label: 'Encrypted', icon: 'shield' },
];
const VAULT_HELP: Record<VaultMode, string> = {
  memory: 'Forgotten on reload — safest',
  session: 'Kept until this tab is closed',
  encrypted: 'Saved on this device, AES-GCM + PBKDF2 with your passphrase',
};

function BudgetRing({ remaining, limit }: { remaining: number; limit: number }) {
  const C = 2 * Math.PI * 15;
  const p = limit ? remaining / limit : 0;
  const color = p > 0.5 ? 'var(--success)' : p > 0.15 ? 'var(--warning)' : 'var(--danger)';
  return (
    <svg className="budget-ring" width="40" height="40" viewBox="0 0 40 40" aria-hidden>
      <circle cx="20" cy="20" r="15" fill="none" stroke="var(--border-strong)" strokeWidth="4" />
      <circle className="budget-arc" cx="20" cy="20" r="15" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(C * p).toFixed(1)} ${C.toFixed(1)}`} transform="rotate(-90 20 20)" />
    </svg>
  );
}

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

  const sourceLabel = data.source === 'token' ? 'GraphQL · token' : data.source === 'public' ? 'Public API' : 'Sample data';
  const weekly = (data.contributions?.weeks ?? []).slice(-26).map((w) => w.reduce((sum, d) => sum + d.count, 0));
  const stats: { icon: IconName; label: string; value?: number }[] = [
    { icon: 'star', label: 'Stars', value: data.stats?.stars },
    { icon: 'folder', label: 'Repos', value: data.stats?.repos },
    { icon: 'user', label: 'Followers', value: data.profile?.followers },
    { icon: 'activity', label: 'Contribs', value: data.contributions?.total },
  ];
  const isLive = data.source !== 'sample';

  return (
    <>
      <section className="section">
        <SectionHeader icon="radio" title="Live data">
          <button type="button" className="btn ghost icon" data-tip="Refresh" aria-label="Refresh live data" disabled={!doc.username || live.status === 'loading'} onClick={() => live.refresh(true)}>
            <Icon name="refresh" size={15} className={live.status === 'loading' ? 'spin' : ''} />
          </button>
        </SectionHeader>
        <div className={`hud${isLive ? ' live' : ''}${live.status === 'loading' ? ' loading' : ''}`}>
          <div className="hud-top">
            <div className="hud-avatar">
              {isLive && data.profile ? <img src={`${data.profile.avatarUrl}${data.profile.avatarUrl.includes('?') ? '&' : '?'}s=96`} alt="" /> : <Icon name="user" size={22} />}
              <svg className="hud-ring" viewBox="0 0 60 60" aria-hidden>
                <circle cx="30" cy="30" r="28" fill="none" stroke="url(#hud-g)" strokeWidth="2" strokeDasharray="30 12" />
                <defs>
                  <linearGradient id="hud-g">
                    <stop offset="0" stopColor="var(--glow-1)" />
                    <stop offset="1" stopColor="var(--glow-2)" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div className="hud-id">
              <strong>{isLive && data.profile ? data.profile.name : doc.username ? 'Connecting…' : 'No profile yet'}</strong>
              <span className="hud-source">
                <span className={`dot ${live.status === 'loading' ? 'busy' : live.status === 'error' ? 'err' : isLive ? 'ok' : ''}`} />
                {live.status === 'loading' ? 'Syncing' : sourceLabel}
              </span>
            </div>
            {data.rateLimit && (
              <div className="hud-budget" data-tip={`API budget ${data.rateLimit.remaining}/${data.rateLimit.limit}\nResets ${new Date(data.rateLimit.reset * 1000).toLocaleTimeString()}`}>
                <BudgetRing remaining={data.rateLimit.remaining} limit={data.rateLimit.limit} />
              </div>
            )}
          </div>
          <div className="hud-stats">
            {stats.map((st) => (
              <div key={st.label} className="hud-stat">
                <Icon name={st.icon} size={14} />
                <strong>{st.value === undefined ? '—' : <CountUp value={st.value} />}</strong>
                <span>{st.label}</span>
              </div>
            ))}
          </div>
          {weekly.length > 1 && <Sparkline values={weekly} />}
          {!doc.username && (
            <button type="button" className="btn sm block" onClick={() => document.querySelector<HTMLInputElement>('.username input')?.focus()}>
              <Icon name="git" size={14} /> Enter your GitHub username
            </button>
          )}
          {isLive && data.profile && (
            <button type="button" className="btn sm block" onClick={importProfile}>
              <Icon name="download" size={14} /> Import name, bio & links
            </button>
          )}
        </div>
        {data.errors.length > 0 && (
          <div className="alerts">
            {data.errors.map((e, i) => (
              <div key={e} className="alert-card" style={{ '--i': i } as React.CSSProperties}>
                <Icon name="alert" size={14} />
                <span>{e}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <SectionHeader icon="key" title="Tokens" tip={'Tokens stay in your browser and go only to their own API.\nNever written into the README or config.'} />
        {live.vaultLocked ? (
          <div className="vault-locked">
            <div className="vault-art">
              <Icon name="lock" size={30} />
            </div>
            <input className="input" type="password" value={passphrase} placeholder="Passphrase" aria-label="Passphrase to unlock saved tokens" onChange={(e) => setPassphrase(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && unlock()} />
            <button type="button" className="btn primary block" disabled={!passphrase || busy} onClick={unlock}>
              <Icon name="unlock" size={15} /> Unlock vault
            </button>
            <button
              type="button"
              className="btn ghost sm danger"
              onClick={() => {
                forgetAllTokens();
                live.setVaultLocked(false);
              }}
            >
              <Icon name="trash" size={14} /> Forget saved tokens
            </button>
          </div>
        ) : (
          <>
            <SecretInput
              id="token-github"
              label="GitHub"
              icon="git"
              value={draft.github ?? ''}
              placeholder="github_pat_… or ghp_…"
              onChange={(github) => setDraft({ ...draft, github })}
              help="Unlocks GraphQL: calendar, commits, language bytes, 5000 req/h. Add Contents: write on your profile repo to commit."
            />
            <a className="token-link" href={TOKEN_URL} target="_blank" rel="noreferrer">
              <Icon name="external" size={13} /> Create a fine-grained token
            </a>
            <SecretInput id="token-wakatime" label="WakaTime" icon="clock" value={draft.wakatime ?? ''} placeholder="waka_…" onChange={(wakatime) => setDraft({ ...draft, wakatime })} />
            <SecretInput id="token-lastfm" label="Last.fm" icon="music" value={draft.lastfm ?? ''} placeholder="32-character key" onChange={(lastfm) => setDraft({ ...draft, lastfm })} />
            <div className="field">
              <span className="control-label">
                <Icon name="shield" size={13} /> Remember
                <span className="tip-dot" data-tip={VAULT_HELP[live.vaultMode]} tabIndex={0}>
                  <Icon name="info" size={12} />
                </span>
              </span>
              <Segmented label="Remember tokens" size="sm" full value={live.vaultMode} options={VAULT_MODES} onChange={live.setVaultMode} />
            </div>
            {live.vaultMode === 'encrypted' && (
              <>
                <input className="input" type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} aria-label="Passphrase" aria-describedby="passphrase-hint" placeholder={hasEncryptedVault() ? 'Re-enter passphrase to update' : 'Choose a passphrase'} style={{ marginBottom: 6 }} />
                <p id="passphrase-hint" className="faint small" style={{ margin: '0 0 10px' }}>
                  At least {MIN_PASSPHRASE} characters. It never leaves this device and cannot be recovered.
                </p>
              </>
            )}
            <div className="row">
              <button type="button" className="btn primary" style={{ flex: 1 }} disabled={busy || (!dirty && live.vaultMode !== 'encrypted') || (live.vaultMode === 'encrypted' && passphrase.length < MIN_PASSPHRASE)} onClick={apply}>
                <Icon name="zap" size={15} /> {busy ? 'Saving…' : 'Connect'}
              </button>
              {Object.keys(live.tokens).length > 0 && (
                <button
                  type="button"
                  className="btn ghost icon danger"
                  data-tip="Remove all tokens"
                  aria-label="Remove all tokens"
                  onClick={() => {
                    forgetAllTokens();
                    setDraft({});
                    live.setTokens({});
                    notify('Tokens removed from this browser');
                  }}
                >
                  <Icon name="trash" size={15} />
                </button>
              )}
            </div>
          </>
        )}
      </section>

      <section className="section">
        <SectionHeader icon="globe" title="CORS proxy" tip={'Optional. Used only for keyless requests (RSS, Custom API).\nRequests with tokens never go through it.'} />
        <input className="input mono" value={live.corsProxy} placeholder="https://corsproxy.io/?url={url}" aria-label="CORS proxy" onChange={(e) => live.setCorsProxy(e.target.value)} spellCheck={false} />
      </section>
    </>
  );
}
