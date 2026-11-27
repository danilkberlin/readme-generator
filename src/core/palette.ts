/** Palette extraction (from avatar pixels), derivation and contrast checks. */
import {
  contrastLevel,
  contrastRatio,
  type ContrastLevel,
  ensureContrast,
  hexToHsl,
  hslToHex,
  mix,
  rgbToHex,
  rgbToHsl,
  type RGB,
} from './color';
import type { Palette } from './types';

export interface ColorCluster {
  hex: string;
  /** Share of sampled pixels, 0..1. */
  weight: number;
}

/**
 * K-means over RGBA pixel data. Transparent pixels are ignored and large
 * images are sub-sampled, so this runs in a few milliseconds.
 */
export function extractColors(data: ArrayLike<number>, k = 6, maxSamples = 4000): ColorCluster[] {
  const pixels: RGB[] = [];
  const total = Math.floor(data.length / 4);
  const step = Math.max(1, Math.floor(total / maxSamples));
  for (let i = 0; i < total; i += step) {
    const o = i * 4;
    if (data[o + 3] < 128) continue;
    pixels.push({ r: data[o], g: data[o + 1], b: data[o + 2] });
  }
  if (pixels.length === 0) return [];

  // Deterministic init: spread seeds across the sorted-by-luma pixel list.
  const sorted = [...pixels].sort((a, b) => a.r * 0.3 + a.g * 0.59 + a.b * 0.11 - (b.r * 0.3 + b.g * 0.59 + b.b * 0.11));
  const count = Math.min(k, pixels.length);
  let centers: RGB[] = Array.from({ length: count }, (_, i) => ({ ...sorted[Math.floor(((i + 0.5) / count) * sorted.length)] }));
  const assignment = new Array<number>(pixels.length).fill(0);

  for (let iter = 0; iter < 12; iter++) {
    let moved = false;
    pixels.forEach((p, i) => {
      let best = 0;
      let bestDist = Infinity;
      centers.forEach((c, j) => {
        const d = (p.r - c.r) ** 2 + (p.g - c.g) ** 2 + (p.b - c.b) ** 2;
        if (d < bestDist) {
          bestDist = d;
          best = j;
        }
      });
      if (assignment[i] !== best) {
        assignment[i] = best;
        moved = true;
      }
    });
    const sums = centers.map(() => ({ r: 0, g: 0, b: 0, n: 0 }));
    pixels.forEach((p, i) => {
      const s = sums[assignment[i]];
      s.r += p.r;
      s.g += p.g;
      s.b += p.b;
      s.n++;
    });
    centers = sums.map((s, j) => (s.n ? { r: s.r / s.n, g: s.g / s.n, b: s.b / s.n } : centers[j]));
    if (!moved && iter > 0) break;
  }

  const counts = centers.map(() => 0);
  assignment.forEach((a) => counts[a]++);
  return centers
    .map((c, i) => ({ hex: rgbToHex(c), weight: counts[i] / pixels.length }))
    .filter((c) => c.weight > 0)
    .sort((a, b) => b.weight - a.weight);
}

const hueDistance = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

/** Light + dark palettes from a primary/accent pair, tuned for readability. */
export function derivePalettes(primary: string, accent: string): { light: Palette; dark: Palette } {
  const p = hexToHsl(primary);
  const lightBg = mix('#ffffff', primary, 0.03);
  const darkBg = hslToHex({ h: p.h, s: Math.min(0.35, p.s * 0.5), l: 0.075 });
  const lightText = hslToHex({ h: p.h, s: Math.min(0.3, p.s), l: 0.14 });
  const darkText = hslToHex({ h: p.h, s: Math.min(0.2, p.s), l: 0.92 });
  return {
    light: {
      primary: ensureContrast(primary, lightBg, 4.5),
      accent: ensureContrast(accent, lightBg, 3),
      background: lightBg,
      text: lightText,
    },
    dark: {
      primary: ensureContrast(primary, darkBg, 4.5),
      accent: ensureContrast(accent, darkBg, 3),
      background: darkBg,
      text: darkText,
    },
  };
}

/** Chooses a vivid primary and a distinct accent from extracted clusters. */
export function palettesFromColors(clusters: ColorCluster[]): { light: Palette; dark: Palette } | null {
  if (!clusters.length) return null;
  const scored = clusters
    .map((c) => {
      const hsl = rgbToHsl(hexToRgbSafe(c.hex));
      // Prefer saturated, mid-lightness, reasonably frequent colors.
      const lightnessFit = 1 - Math.min(1, Math.abs(hsl.l - 0.5) * 2);
      return { ...c, hsl, score: hsl.s * 0.6 + lightnessFit * 0.25 + Math.sqrt(c.weight) * 0.35 };
    })
    .sort((a, b) => b.score - a.score);

  const primary = scored[0];
  let primaryHex = primary.hex;
  // Greyscale avatars: fall back to a pleasant blue-violet.
  if (primary.hsl.s < 0.12) primaryHex = hslToHex({ h: 250, s: 0.65, l: 0.55 });
  const primaryHsl = hexToHsl(primaryHex);
  const accentCandidate = scored.slice(1).find((c) => c.hsl.s > 0.2 && hueDistance(c.hsl.h, primaryHsl.h) > 35);
  const accentHex = accentCandidate
    ? accentCandidate.hex
    : hslToHex({ h: primaryHsl.h + 40, s: Math.max(0.45, primaryHsl.s), l: Math.min(0.6, Math.max(0.45, primaryHsl.l)) });
  return derivePalettes(primaryHex, accentHex);
}

function hexToRgbSafe(hex: string): RGB {
  const n = parseInt(hex.replace('#', ''), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/* ------------------------------------------------------------------------- */
/* Contrast report                                                            */
/* ------------------------------------------------------------------------- */

export interface ContrastCheck {
  id: string;
  label: string;
  fg: string;
  bg: string;
  ratio: number;
  level: ContrastLevel;
  /** Minimum ratio this pair needs. */
  target: number;
  pass: boolean;
}

function check(id: string, label: string, fg: string, bg: string, target: number): ContrastCheck {
  const ratio = contrastRatio(fg, bg);
  return { id, label, fg, bg, ratio, level: contrastLevel(ratio), target, pass: ratio >= target };
}

/** Checks text (4.5:1), titles (4.5:1) and icons/accents (3:1, WCAG non-text).
 *  Badge label colors are picked automatically by shields.io, so they need no check. */
export function contrastReport(palette: Palette): ContrastCheck[] {
  return [
    check('text', 'Body text', palette.text, palette.background, 4.5),
    check('primary', 'Titles (primary)', palette.primary, palette.background, 4.5),
    check('accent', 'Icons & bars (accent)', palette.accent, palette.background, 3),
  ];
}

/** Adjusts lightness of failing colors until every check passes. */
export function fixPalette(palette: Palette): Palette {
  return {
    ...palette,
    text: ensureContrast(palette.text, palette.background, 4.5),
    primary: ensureContrast(palette.primary, palette.background, 4.5),
    accent: ensureContrast(palette.accent, palette.background, 3),
  };
}
