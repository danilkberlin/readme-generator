import { describe, expect, it } from 'vitest';
import { canRedo, canUndo, commit, createHistory, redo, undo } from './history';

describe('history', () => {
  it('undoes and redoes commits', () => {
    let h = createHistory(1);
    h = commit(h, 2);
    h = commit(h, 3);
    expect(h.present).toBe(3);
    h = undo(h);
    expect(h.present).toBe(2);
    h = undo(h);
    expect(h.present).toBe(1);
    expect(canUndo(h)).toBe(false);
    h = redo(h);
    expect(h.present).toBe(2);
    expect(canRedo(h)).toBe(true);
  });

  it('clears the redo stack on a new commit', () => {
    let h = commit(commit(createHistory('a'), 'b'), 'c');
    h = commit(undo(h), 'd');
    expect(h.future).toEqual([]);
    expect(undo(h).present).toBe('b');
  });

  it('coalesces rapid edits with the same key', () => {
    let h = createHistory('');
    h = commit(h, 'h', { coalesceKey: 'title', now: 0 });
    h = commit(h, 'he', { coalesceKey: 'title', now: 100 });
    h = commit(h, 'hey', { coalesceKey: 'title', now: 200 });
    expect(h.past).toEqual(['']);
    h = commit(h, 'hey!', { coalesceKey: 'title', now: 5000 });
    expect(h.past).toEqual(['', 'hey']);
    h = commit(h, 'x', { coalesceKey: 'other', now: 5100 });
    expect(h.past).toEqual(['', 'hey', 'hey!']);
  });
});
