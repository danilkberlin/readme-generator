import { describe, expect, it } from 'vitest';
import { sampleContributions } from '../sample';
import { defaultStyle } from '../themes';
import { snakeGif } from './snake';

describe('snake gif', () => {
  const data = sampleContributions('octocat', new Date('2026-11-27T00:00:00Z'));
  const palette = defaultStyle().palettes.dark;

  it('encodes an animated GIF of reasonable size', () => {
    const bytes = snakeGif(data, palette);
    expect(new TextDecoder().decode(bytes.slice(0, 6))).toBe('GIF89a');
    expect(new TextDecoder('latin1').decode(bytes)).toContain('NETSCAPE2.0');
    expect(bytes.length).toBeLessThan(900_000);
  });

  it('memoizes identical renders', () => {
    expect(snakeGif(data, palette)).toBe(snakeGif(data, palette));
  });
});
