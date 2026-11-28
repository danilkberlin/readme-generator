// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { deckHeroSvg, moonIcon } from './deckHero';

const style = { palette: { primary: '#e5484d', accent: '#ff8a65', background: '#141111', text: '#ece7e6' }, radius: 16, animations: true };
const valid = (xml: string) => new DOMParser().parseFromString(xml, 'image/svg+xml').getElementsByTagName('parsererror').length === 0;

describe('deck hero', () => {
  it('renders valid SVG with initials or an embedded avatar', () => {
    const base = { name: 'A <B> & C', roles: ['Dev'], now: new Date('2026-11-27T08:00:00Z'), timeZone: 'Europe/Berlin', initials: 'AB' };
    expect(valid(deckHeroSvg(base, style))).toBe(true);
    const withAvatar = deckHeroSvg({ ...base, avatar: 'data:image/png;base64,iVBORw0KGgo=' }, style);
    expect(withAvatar).toContain('<image href="data:image/png;base64');
    expect(valid(withAvatar)).toBe(true);
    expect(deckHeroSvg(base, style)).toContain('Good morning · Friday, 27 Nov 2026');
  });

  it('draws a mostly lit moon when gibbous', () => {
    // waning gibbous: outer arc on the left (sweep 0), terminator bulging right (sweep 0)
    expect(moonIcon(10, 10, 5, new Date('2026-11-27T00:00:00Z'), '#fff', '#000')).toMatch(/A5 5 0 0 0 10 15 A[\d.]+ 5 0 0 0 10 5Z/);
  });
});

describe('deck pills and board', () => {
  it('renders valid pills and a stats board', async () => {
    const { pillSvg, statsBoardSvg } = await import('./deckStats');
    expect(valid(pillSvg({ label: 'Web <site>', handle: 'a&b.dev', glyph: 'globe', index: 0 }, style))).toBe(true);
    const board = statsBoardSvg([{ icon: 'star', label: 'Stars', value: 1207 }, { icon: 'flame', label: 'Streak', unit: 'd', dots: [true, false] }], new Date('2026-11-27T00:00:00Z'), style);
    expect(valid(board)).toBe(true);
    expect(board).toContain('DAY 331/365');
  });
});

describe('deck graphs', () => {
  it('renders the heatmap with a best-day callout and the heartbeat', async () => {
    const { deckHeatmapSvg, heartbeatSvg } = await import('./deckGraphs');
    const { sampleContributions } = await import('../sample');
    const data = sampleContributions('octocat', new Date('2026-11-27T00:00:00Z'));
    const heat = deckHeatmapSvg(data, style);
    expect(valid(heat)).toBe(true);
    expect(heat).toContain('best day ·');
    const beat = heartbeatSvg(data, style);
    expect(valid(beat)).toBe(true);
    expect(beat).toContain('BPM*');
    expect(heartbeatSvg({ total: 0, weeks: [] }, style)).toContain('Add a GitHub token');
  });
});

describe('deck misc', () => {
  it('renders the clock, footer and terminal status bar', async () => {
    const { clockSvg, barcodeFooterSvg, barcodeBars } = await import('./deckMisc');
    const { terminalSvg } = await import('./terminal');
    const now = new Date('2026-11-27T08:15:00Z');
    const clock = clockSvg({ now, timeZone: 'Europe/Berlin', place: 'Berlin', workStart: 9, workEnd: 18 }, style);
    expect(valid(clock)).toBe(true);
    expect(clock).toContain('09:15');
    expect(clock).toContain('within working hours');
    expect(valid(barcodeFooterSvg({ now, title: 'rebuilt <nightly>', detail: 'x' }, style))).toBe(true);
    expect(barcodeBars('2026-11-27')).toEqual(barcodeBars('2026-11-27'));
    const term = terminalSvg({ title: 't', lines: [{ kind: 'cmd', text: 'ls' }], loop: true, statusBar: { left: '[me] 0:zsh*', right: 'git:main' } }, style);
    expect(valid(term)).toBe(true);
    expect(term).toContain('[me] 0:zsh*');
  });
});

describe('deck languages', () => {
  it('renders a valid donut with labelled bars', async () => {
    const { deckLanguagesSvg } = await import('./deckMisc');
    const svg = deckLanguagesSvg([{ name: 'C++', color: '#f34b7d', percent: 60 }, { name: 'Go<', color: '#00ADD8', percent: 40 }], 'by bytes', style);
    expect(valid(svg)).toBe(true);
    expect(svg).toContain('60%');
  });
});
