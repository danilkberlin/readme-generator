import type { BadgeStyle, Palette, StyleSettings } from './types';

export interface PalettePair {
  id: string;
  name: string;
  light: Palette;
  dark: Palette;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  paletteId: string;
  badgeStyle: BadgeStyle;
  radius: number;
  animations: boolean;
}

const p = (primary: string, accent: string, background: string, text: string): Palette => ({
  primary,
  accent,
  background,
  text,
});

export const PALETTE_PRESETS: PalettePair[] = [
  { id: 'github', name: 'GitHub', light: p('#0969da', '#8250df', '#ffffff', '#1f2328'), dark: p('#58a6ff', '#bc8cff', '#0d1117', '#e6edf3') },
  { id: 'mono', name: 'Mono', light: p('#24292f', '#57606a', '#ffffff', '#24292f'), dark: p('#f0f6fc', '#8b949e', '#0d1117', '#e6edf3') },
  { id: 'midnight', name: 'Midnight', light: p('#58a6ff', '#f778ba', '#161b22', '#c9d1d9'), dark: p('#58a6ff', '#f778ba', '#161b22', '#c9d1d9') },
  { id: 'retro', name: 'Retro', light: p('#c0392b', '#16a085', '#fdf6e3', '#3b2f2f'), dark: p('#f39c12', '#1abc9c', '#2b2118', '#fdf6e3') },
  { id: 'vintage', name: 'Vintage', light: p('#b8430f', '#236b64', '#f6ead6', '#2a1a10'), dark: p('#ff7a2f', '#f2b544', '#1f150e', '#f6ead6') },
  { id: 'neon', name: 'Neon', light: p('#ff2bd6', '#00e5ff', '#0b0221', '#e0e0ff'), dark: p('#ff2bd6', '#00e5ff', '#0b0221', '#e0e0ff') },
  { id: 'ocean', name: 'Ocean', light: p('#0077b6', '#0096c7', '#f0f9ff', '#03045e'), dark: p('#48cae4', '#90e0ef', '#03111f', '#caf0f8') },
  { id: 'forest', name: 'Forest', light: p('#2d6a4f', '#40916c', '#f4faf6', '#1b4332'), dark: p('#74c69d', '#b7e4c7', '#0b1f16', '#d8f3dc') },
  { id: 'sunset', name: 'Sunset', light: p('#d94f04', '#9d0208', '#fff8f0', '#370617'), dark: p('#faa307', '#f48c06', '#1a0b0b', '#ffe8d6') },
  { id: 'dracula', name: 'Dracula', light: p('#bd93f9', '#ff79c6', '#282a36', '#f8f8f2'), dark: p('#bd93f9', '#ff79c6', '#282a36', '#f8f8f2') },
  { id: 'nord', name: 'Nord', light: p('#5e81ac', '#bf616a', '#eceff4', '#2e3440'), dark: p('#88c0d0', '#b48ead', '#2e3440', '#eceff4') },
  { id: 'pastel', name: 'Pastel', light: p('#7b61c9', '#e0699b', '#fbf7ff', '#3d3553'), dark: p('#cbb7ff', '#ffb3cf', '#1f1b2b', '#ece6ff') },
  { id: 'crimson', name: 'Crimson', light: p('#c4262e', '#d9482f', '#fbf6f4', '#2a1f1d'), dark: p('#e5484d', '#ff8a65', '#141111', '#ece7e6') },
  { id: 'amber', name: 'Amber CRT', light: p('#a15c07', '#c2410c', '#fffbeb', '#292524'), dark: p('#f5b83d', '#ffcf70', '#120f08', '#f3e9d2') },
  { id: 'sakura', name: 'Sakura', light: p('#c2417a', '#d0558f', '#fff7fa', '#3b2730'), dark: p('#f472b6', '#f9a8d4', '#1a1216', '#f5e9ef') },
];

export const THEME_PRESETS: ThemePreset[] = [
  { id: 'minimal', name: 'Minimal', description: 'Monochrome, square badges, no borders', paletteId: 'mono', badgeStyle: 'flat-square', radius: 6, animations: false },
  { id: 'github', name: 'GitHub', description: 'Looks native in light and dark mode', paletteId: 'github', badgeStyle: 'flat', radius: 10, animations: false },
  { id: 'dark', name: 'Dark', description: 'Always-dark cards with pink accents', paletteId: 'midnight', badgeStyle: 'for-the-badge', radius: 10, animations: true },
  { id: 'retro', name: 'Retro', description: 'Warm paper tones and plastic badges', paletteId: 'retro', badgeStyle: 'plastic', radius: 2, animations: false },
  { id: 'vintage', name: 'Vintage', description: 'Burnt orange on paper, like the editor', paletteId: 'vintage', badgeStyle: 'for-the-badge', radius: 14, animations: true },
  { id: 'neon', name: 'Neon', description: 'Glowing synthwave colors', paletteId: 'neon', badgeStyle: 'for-the-badge', radius: 14, animations: true },
  { id: 'ocean', name: 'Ocean', description: 'Calm blues', paletteId: 'ocean', badgeStyle: 'flat', radius: 12, animations: true },
  { id: 'forest', name: 'Forest', description: 'Greens and soft contrast', paletteId: 'forest', badgeStyle: 'flat', radius: 12, animations: false },
  { id: 'sunset', name: 'Sunset', description: 'Orange to red warmth', paletteId: 'sunset', badgeStyle: 'for-the-badge', radius: 12, animations: true },
  { id: 'dracula', name: 'Dracula', description: 'The classic purple dark theme', paletteId: 'dracula', badgeStyle: 'for-the-badge', radius: 8, animations: false },
  { id: 'nord', name: 'Nord', description: 'Arctic, north-bluish palette', paletteId: 'nord', badgeStyle: 'flat-square', radius: 8, animations: false },
  { id: 'pastel', name: 'Pastel', description: 'Soft lilac and pink', paletteId: 'pastel', badgeStyle: 'flat', radius: 16, animations: true },
  { id: 'crimson', name: 'Crimson', description: 'Command deck: warm darks and a hot red accent', paletteId: 'crimson', badgeStyle: 'for-the-badge', radius: 16, animations: true },
  { id: 'amber', name: 'Amber CRT', description: 'Phosphor amber on near-black', paletteId: 'amber', badgeStyle: 'flat-square', radius: 12, animations: true },
  { id: 'sakura', name: 'Sakura', description: 'Cherry-blossom pinks', paletteId: 'sakura', badgeStyle: 'flat', radius: 16, animations: true },
];

export const getPalettePreset = (id: string) => PALETTE_PRESETS.find((x) => x.id === id) ?? PALETTE_PRESETS[0];
export const getThemePreset = (id: string) => THEME_PRESETS.find((x) => x.id === id);

/** Applies a theme preset on top of existing settings (keeps layout & modes). */
export function applyTheme(style: StyleSettings, themeId: string): StyleSettings {
  const theme = getThemePreset(themeId);
  if (!theme) return style;
  const palette = getPalettePreset(theme.paletteId);
  return {
    ...style,
    themeId: theme.id,
    palettes: { light: { ...palette.light }, dark: { ...palette.dark } },
    badgeStyle: theme.badgeStyle,
    radius: theme.radius,
    animations: theme.animations,
  };
}

export function defaultStyle(): StyleSettings {
  return applyTheme(
    {
      themeId: 'github',
      palettes: { light: { ...PALETTE_PRESETS[0].light }, dark: { ...PALETTE_PRESETS[0].dark } },
      badgeStyle: 'flat',
      layout: 'single',
      themeMode: 'auto',
      cardMode: 'svg',
      animations: false,
      radius: 10,
      textMode: 'markdown',
      headingEffect: 'gradient',
      seasonal: false,
    },
    'github',
  );
}
