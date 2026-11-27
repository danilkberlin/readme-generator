import { describe, expect, it } from 'vitest';
import { contrastLevel, contrastRatio, ensureContrast, hexToRgb, normalizeHex, rgbToHex } from './color';

describe('color', () => {
  it('normalizes hex values', () => {
    expect(normalizeHex('#ABC')).toBe('#aabbcc');
    expect(normalizeHex('123456')).toBe('#123456');
    expect(normalizeHex('nope')).toBe('#000000');
    expect(rgbToHex(hexToRgb('#0969da'))).toBe('#0969da');
  });

  it('computes WCAG contrast', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0);
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 1);
    expect(contrastLevel(7.1)).toBe('AAA');
    expect(contrastLevel(4.6)).toBe('AA');
    expect(contrastLevel(3.2)).toBe('AA Large');
    expect(contrastLevel(1.5)).toBe('Fail');
  });

  it('fixes low contrast colors', () => {
    const fixed = ensureContrast('#7fbfff', '#ffffff', 4.5);
    expect(contrastRatio(fixed, '#ffffff')).toBeGreaterThanOrEqual(4.5);
    const fixedDark = ensureContrast('#203040', '#0d1117', 4.5);
    expect(contrastRatio(fixedDark, '#0d1117')).toBeGreaterThanOrEqual(4.5);
  });
});
