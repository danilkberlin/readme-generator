/** localStorage wrapper that never throws (private mode, blocked storage, SSR/Node). */
export const storage = {
  get(key: string): string | null {
    try {
      return globalThis.localStorage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      globalThis.localStorage?.setItem(key, value);
    } catch {
      /* quota exceeded or storage disabled */
    }
  },
  remove(key: string): void {
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

export const KEYS = {
  doc: 'rg:doc',
  prefs: 'rg:prefs',
  vault: 'rg:vault',
  cache: 'rg:cache:',
} as const;
