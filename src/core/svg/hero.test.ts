// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { quoteOfTheDay } from '../quotes';
import { defaultStyle } from '../themes';
import { currentSeason, footerSvg, heroSvg, type HeroShape, seasonalOverlay } from './hero';

const style = { palette: defaultStyle().palettes.dark, radius: 10, animations: true };
const valid = (xml: string) => new DOMParser().parseFromString(xml, 'image/svg+xml').getElementsByTagName('parsererror').length === 0;

describe('hero banners', () => {
  it.each(['aurora', 'particles', 'glitch', 'typewriter', 'matrix'] as HeroShape[])('%s renders valid SVG', (shape) => {
    const svg = heroSvg({ shape, greeting: 'Hi <3', name: 'A & B', subtitle: 'x', typingLines: ['a</>b'], align: 'left', seed: 's' }, style);
    expect(valid(svg)).toBe(true);
  });

  it('picks seasons from the build date', () => {
    expect(currentSeason(new Date('2026-12-24T00:00:00Z'))?.id).toBe('winter');
    expect(currentSeason(new Date('2026-10-31T00:00:00Z'))?.id).toBe('halloween');
    expect(currentSeason(new Date('2026-02-14T00:00:00Z'))?.id).toBe('valentine');
    expect(currentSeason(new Date('2026-06-01T00:00:00Z'))).toBeNull();
    expect(currentSeason(new Date('2026-06-01T00:00:00Z'), '2016-06-01T10:00:00Z')).toMatchObject({ id: 'anniversary', label: '10 years on GitHub' });
    expect(seasonalOverlay(null, 100, 100, 's')).toBe('');
    expect(valid(`<svg xmlns="http://www.w3.org/2000/svg">${seasonalOverlay(currentSeason(new Date('2026-12-24')), 100, 100, 's')}</svg>`)).toBe(true);
  });

  it('renders the footer and rotates the daily quote', () => {
    expect(valid(footerSvg({ text: 'Thanks', updated: 'today' }, style))).toBe(true);
    expect(quoteOfTheDay(new Date('2026-11-27'))).not.toEqual(quoteOfTheDay(new Date('2026-11-28')));
  });
});

describe('quote card', () => {
  it('stays valid XML with animations and a caption', async () => {
    const { quoteSvg } = await import('./cards');
    expect(valid(quoteSvg('Ship it.', 'Someone', { ...style, animations: true }, 'Quote of the day'))).toBe(true);
  });
});
