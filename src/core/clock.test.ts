import { describe, expect, it } from 'vitest';
import { greeting, localTime, moonPhase, validTimeZone } from './clock';

describe('clock helpers', () => {
  it('formats local time in a time zone', () => {
    const t = localTime(new Date('2026-11-27T03:05:00Z'), 'Europe/Berlin');
    expect(t.timeText).toBe('04:05');
    expect(t.dateText).toBe('Friday, 27 Nov 2026');
    expect(t.offsetText).toBe('UTC+1');
  });

  it('falls back to UTC for unknown zones', () => {
    expect(validTimeZone('Mars/Olympus')).toBe('UTC');
  });

  it('greets by hour', () => {
    expect(greeting(3)).toBe('Good night');
    expect(greeting(9)).toBe('Good morning');
    expect(greeting(14)).toBe('Good afternoon');
    expect(greeting(20)).toBe('Good evening');
  });

  it('computes moon phases', () => {
    expect(moonPhase(new Date('2026-11-24T00:00:00Z')).name).toBe('full moon');
    expect(moonPhase(new Date('2000-01-06T18:14:00Z')).name).toBe('new moon');
    expect(moonPhase(new Date('2026-11-27T00:00:00Z')).waxing).toBe(false);
  });
});
