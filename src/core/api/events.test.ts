import { describe, expect, it } from 'vitest';
import { relativeTime } from '../svg/activity';
import { mapEvent } from './events';

const base = { repo: { name: 'octo/repo' }, created_at: '2026-11-27T08:00:00Z' };

describe('activity events', () => {
  it('maps the interesting event types', () => {
    expect(mapEvent({ ...base, type: 'PushEvent', payload: { size: 3 } })?.text).toBe('Pushed 3 commits to octo/repo');
    expect(mapEvent({ ...base, type: 'PullRequestEvent', payload: { action: 'closed', pull_request: { number: 5, title: 'Fix', merged: true } } })).toMatchObject({ kind: 'merge', text: 'Merged PR #5: Fix' });
    expect(mapEvent({ ...base, type: 'WatchEvent', payload: {} })?.kind).toBe('star');
    expect(mapEvent({ ...base, type: 'CreateEvent', payload: { ref_type: 'branch', ref: 'x' } })).toBeNull();
    expect(mapEvent({ ...base, type: 'GollumEvent', payload: {} })).toBeNull();
  });

  it('formats relative time', () => {
    const now = new Date('2026-11-27T10:00:00Z');
    expect(relativeTime('2026-11-27T09:30:00Z', now)).toBe('30m ago');
    expect(relativeTime('2026-11-26T10:00:00Z', now)).toBe('1d ago');
  });
});
