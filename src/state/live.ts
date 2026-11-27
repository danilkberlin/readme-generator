import { create } from 'zustand';
import { StorageCache } from '../core/api/cache';
import { fetchLiveData, liveDataKey } from '../core/live';
import { sampleLiveData } from '../core/sample';
import type { LiveData, Tokens } from '../core/types';
import { KEYS, storage } from './storage';
import { useEditor } from './store';
import { hasEncryptedVault, loadSessionTokens, type VaultMode } from './vault';

export type LiveStatus = 'idle' | 'loading' | 'ready' | 'error';

interface Prefs {
  vaultMode: VaultMode;
  corsProxy: string;
}

function loadPrefs(): Prefs {
  try {
    const raw = storage.get(KEYS.prefs);
    const parsed = raw ? (JSON.parse(raw) as Partial<Prefs>) : {};
    return {
      vaultMode: parsed.vaultMode === 'session' || parsed.vaultMode === 'encrypted' ? parsed.vaultMode : 'memory',
      corsProxy: typeof parsed.corsProxy === 'string' ? parsed.corsProxy : '',
    };
  } catch {
    return { vaultMode: 'memory', corsProxy: '' };
  }
}

export interface LiveState {
  data: LiveData;
  status: LiveStatus;
  tokens: Tokens;
  vaultMode: VaultMode;
  vaultLocked: boolean;
  corsProxy: string;
  lastKey: string;
  setTokens: (tokens: Tokens) => void;
  setVaultMode: (mode: VaultMode) => void;
  setVaultLocked: (locked: boolean) => void;
  setCorsProxy: (proxy: string) => void;
  refresh: (force?: boolean) => Promise<void>;
}

const prefs = loadPrefs();
const savePrefs = (p: Prefs) => storage.set(KEYS.prefs, JSON.stringify(p));
const cache = new StorageCache(globalThis.sessionStorage, KEYS.cache);
let requestId = 0;

export const useLive = create<LiveState>((set, get) => ({
  data: sampleLiveData(useEditor.getState().history.present.username),
  status: 'idle',
  tokens: prefs.vaultMode === 'session' ? loadSessionTokens() : {},
  vaultMode: prefs.vaultMode,
  vaultLocked: prefs.vaultMode === 'encrypted' && hasEncryptedVault(),
  corsProxy: prefs.corsProxy,
  lastKey: '',

  setTokens: (tokens) => set({ tokens }),
  setVaultMode: (vaultMode) => {
    set({ vaultMode });
    savePrefs({ vaultMode, corsProxy: get().corsProxy });
  },
  setVaultLocked: (vaultLocked) => set({ vaultLocked }),
  setCorsProxy: (corsProxy) => {
    set({ corsProxy });
    savePrefs({ vaultMode: get().vaultMode, corsProxy });
  },

  refresh: async (force = false) => {
    const doc = useEditor.getState().history.present;
    const { tokens, corsProxy } = get();
    const key = liveDataKey(doc, tokens);
    const id = ++requestId;
    if (!doc.username) {
      set({ data: sampleLiveData(''), status: 'idle', lastKey: key });
      return;
    }
    set({ status: 'loading', lastKey: key });
    if (force) cache.clear();
    const data = await fetchLiveData(doc, tokens, { cache, force, corsProxy: corsProxy.trim() || undefined, env: 'browser' });
    if (id !== requestId) return; // a newer request superseded this one
    const githubFailed = data.source === 'sample';
    set({ data, status: githubFailed ? 'error' : 'ready' });
  },
}));

/* Refetch (debounced) when the username, tokens or data-related block props change. */
let timer: ReturnType<typeof setTimeout> | undefined;
function schedule() {
  const doc = useEditor.getState().history.present;
  const key = liveDataKey(doc, useLive.getState().tokens);
  if (key === useLive.getState().lastKey) return;
  clearTimeout(timer);
  timer = setTimeout(() => void useLive.getState().refresh(), 700);
}
useEditor.subscribe((s, prev) => {
  if (s.history.present !== prev.history.present) schedule();
});
useLive.subscribe((s, prev) => {
  if (s.tokens !== prev.tokens) schedule();
});
schedule();
