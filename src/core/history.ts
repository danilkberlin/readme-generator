/** Generic undo/redo history with coalescing of rapid edits (e.g. typing). */
export interface History<T> {
  past: T[];
  present: T;
  future: T[];
  /** Key + timestamp of the last commit, used to merge consecutive edits. */
  lastKey?: string;
  lastAt?: number;
}

export const HISTORY_LIMIT = 100;
export const COALESCE_MS = 800;

export function createHistory<T>(present: T): History<T> {
  return { past: [], present, future: [] };
}

export interface CommitOptions {
  /** Edits sharing a key within COALESCE_MS are merged into one undo step. */
  coalesceKey?: string;
  now?: number;
}

export function commit<T>(h: History<T>, next: T, opts: CommitOptions = {}): History<T> {
  if (Object.is(next, h.present)) return h;
  const now = opts.now ?? Date.now();
  const merge =
    opts.coalesceKey !== undefined &&
    opts.coalesceKey === h.lastKey &&
    h.lastAt !== undefined &&
    now - h.lastAt < COALESCE_MS;
  const past = merge ? h.past : [...h.past, h.present].slice(-HISTORY_LIMIT);
  return { past, present: next, future: [], lastKey: opts.coalesceKey, lastAt: now };
}

export function undo<T>(h: History<T>): History<T> {
  if (h.past.length === 0) return h;
  const previous = h.past[h.past.length - 1];
  return { past: h.past.slice(0, -1), present: previous, future: [h.present, ...h.future] };
}

export function redo<T>(h: History<T>): History<T> {
  if (h.future.length === 0) return h;
  const [next, ...rest] = h.future;
  return { past: [...h.past, h.present], present: next, future: rest };
}

export const canUndo = <T>(h: History<T>) => h.past.length > 0;
export const canRedo = <T>(h: History<T>) => h.future.length > 0;
