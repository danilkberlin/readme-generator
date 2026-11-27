import { describe, expect, it } from 'vitest';
import { level, monthTotals, streaks, trophies, weekdayTotals } from './metrics';
import { sampleLiveData } from './sample';
import type { Contributions } from './types';

const cal = (counts: number[], end = '2026-11-27'): Contributions => {
  const endDate = new Date(`${end}T00:00:00Z`);
  const daysList = counts.map((count, i) => {
    const d = new Date(endDate);
    d.setUTCDate(d.getUTCDate() - (counts.length - 1 - i));
    return { date: d.toISOString().slice(0, 10), count, level: count ? 2 : 0 };
  });
  return { total: counts.reduce((a, b) => a + b, 0), weeks: [daysList] };
};

describe('metrics', () => {
  const now = new Date('2026-11-27T12:00:00Z');

  it('computes current and longest streaks', () => {
    const s = streaks(cal([1, 1, 1, 0, 2, 2, 0, 1, 1]), now);
    expect(s).toMatchObject({ current: 2, longest: 3, activeDays: 7, total: 9 });
  });

  it('keeps the current streak when today is still empty', () => {
    expect(streaks(cal([3, 3, 0]), now).current).toBe(2);
    expect(streaks(cal([3, 0, 0]), now).current).toBe(0);
  });

  it('sums by weekday and month', () => {
    const c = cal([1, 2, 3, 4, 5, 6, 7]);
    expect(weekdayTotals(c).reduce((a, b) => a + b, 0)).toBe(28);
    expect(monthTotals(c)).toEqual([{ label: 'Nov', total: 28 }]);
  });

  it('ranks trophies and computes a level', () => {
    const t = trophies(sampleLiveData('octocat'), now);
    expect(t.find((x) => x.id === 'stars')).toMatchObject({ rank: 'SS', value: 2769 });
    expect(t.find((x) => x.id === 'prs')?.rank).toBe('S');
    const l = level(sampleLiveData('octocat'));
    expect(l.level).toBeGreaterThan(1);
    expect(l.xp).toBeGreaterThanOrEqual(l.floor);
    expect(l.xp).toBeLessThan(l.next);
  });
});
