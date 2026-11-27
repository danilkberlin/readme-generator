import { describe, expect, it } from 'vitest';
import { contrastRatio } from './color';
import { contrastReport, derivePalettes, extractColors, fixPalette, palettesFromColors } from './palette';

function image(colors: [number, number, number, number][], repeat: number[]): Uint8ClampedArray {
  const out: number[] = [];
  colors.forEach((c, i) => {
    for (let n = 0; n < repeat[i]; n++) out.push(...c);
  });
  return new Uint8ClampedArray(out);
}

describe('palette', () => {
  it('extracts dominant colors and ignores transparent pixels', () => {
    const data = image(
      [
        [230, 57, 70, 255],
        [29, 53, 87, 255],
        [0, 255, 0, 0],
      ],
      [600, 300, 900],
    );
    const clusters = extractColors(data, 2);
    expect(clusters).toHaveLength(2);
    expect(clusters[0].hex).toBe('#e63946');
    expect(clusters[0].weight).toBeCloseTo(2 / 3, 1);
  });

  it('builds readable light and dark palettes from an avatar', () => {
    const palettes = palettesFromColors([
      { hex: '#e63946', weight: 0.5 },
      { hex: '#457b9d', weight: 0.3 },
      { hex: '#f1faee', weight: 0.2 },
    ]);
    expect(palettes).not.toBeNull();
    for (const p of [palettes!.light, palettes!.dark]) {
      expect(contrastRatio(p.text, p.background)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.primary, p.background)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.accent, p.background)).toBeGreaterThanOrEqual(3);
    }
  });

  it('falls back to a colorful primary for greyscale avatars', () => {
    const palettes = palettesFromColors([{ hex: '#777777', weight: 1 }]);
    expect(palettes!.light.primary).not.toBe('#777777');
  });

  it('reports and fixes failing contrast', () => {
    const bad = { primary: '#ffe066', accent: '#fff3bf', background: '#ffffff', text: '#cccccc' };
    expect(contrastReport(bad).filter((c) => !c.pass).length).toBeGreaterThan(0);
    const fixed = fixPalette(bad);
    expect(contrastReport(fixed).filter((c) => !c.pass)).toEqual([]);
    expect(derivePalettes('#0969da', '#8250df').dark.background).toMatch(/^#/);
  });
});
