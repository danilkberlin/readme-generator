/** Response cache used to stay under API rate limits. */
export interface Cache {
  get<T>(key: string): T | undefined;
  set<T>(key: string, value: T, ttlMs: number): void;
  clear(): void;
}

interface Entry {
  value: unknown;
  expires: number;
}

export class MemoryCache implements Cache {
  private map = new Map<string, Entry>();
  get<T>(key: string): T | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    if (entry.expires < Date.now()) {
      this.map.delete(key);
      return undefined;
    }
    return entry.value as T;
  }
  set<T>(key: string, value: T, ttlMs: number) {
    this.map.set(key, { value, expires: Date.now() + ttlMs });
  }
  clear() {
    this.map.clear();
  }
}

/** Web Storage backed cache (sessionStorage by default: cleared with the tab). */
export class StorageCache implements Cache {
  private memory = new MemoryCache();
  constructor(
    private storage: Storage | undefined,
    private prefix = 'rg:cache:',
  ) {}
  get<T>(key: string): T | undefined {
    const hit = this.memory.get<T>(key);
    if (hit !== undefined) return hit;
    try {
      const raw = this.storage?.getItem(this.prefix + key);
      if (!raw) return undefined;
      const entry = JSON.parse(raw) as Entry;
      if (entry.expires < Date.now()) {
        this.storage?.removeItem(this.prefix + key);
        return undefined;
      }
      this.memory.set(key, entry.value, entry.expires - Date.now());
      return entry.value as T;
    } catch {
      return undefined;
    }
  }
  set<T>(key: string, value: T, ttlMs: number) {
    this.memory.set(key, value, ttlMs);
    try {
      this.storage?.setItem(this.prefix + key, JSON.stringify({ value, expires: Date.now() + ttlMs }));
    } catch {
      /* quota exceeded: memory cache still works */
    }
  }
  clear() {
    this.memory.clear();
    try {
      if (!this.storage) return;
      for (let i = this.storage.length - 1; i >= 0; i--) {
        const key = this.storage.key(i);
        if (key?.startsWith(this.prefix)) this.storage.removeItem(key);
      }
    } catch {
      /* ignore */
    }
  }
}

/** Non-reversible short fingerprint so cache keys never contain secrets. */
export function fingerprint(secret: string | undefined): string {
  if (!secret) return 'anon';
  let h = 2166136261;
  for (let i = 0; i < secret.length; i++) h = Math.imul(h ^ secret.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
