import { describe, expect, it } from 'vitest';
import { contrastRatio } from './color';
import { applyTheme, defaultStyle, getPalettePreset, getThemePreset } from './themes';

describe('vintage theme', () => {
  const vintage = getPalettePreset('vintage');

  it('is registered as a palette and a theme', () => {
    expect(vintage.id).toBe('vintage');
    expect(getThemePreset('vintage')?.paletteId).toBe('vintage');
  });

  it('keeps text and accents readable on paper and espresso', () => {
    for (const p of [vintage.light, vintage.dark]) {
      expect(contrastRatio(p.text, p.background)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(p.primary, p.background)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.accent, p.background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('applies its palette to a document style', () => {
    const style = applyTheme(defaultStyle(), 'vintage');
    expect(style.palettes.light.primary).toBe(vintage.light.primary);
    expect(style.palettes.dark.background).toBe(vintage.dark.background);
  });
});
