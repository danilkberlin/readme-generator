// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createBlock } from '../document';
import { generate } from '../render/generate';
import { sampleLiveData } from '../sample';
import { defaultStyle } from '../themes';
import type { ReadmeDoc } from '../types';
import { REDUCED_MOTION } from './anim';
import { PACK_DIVIDERS, packDividerSvg } from './dividerPack';
import { PACK_HERO_SHAPES, packHeroSvg } from './heroPack';

const palette = { primary: '#b8430f', accent: '#236b64', background: '#f6ead6', text: '#2a1a10' };
/** Animation markup, ignoring the shared reduced-motion rule every SVG carries. */
const moving = (svg: string) => /<animate|@keyframes|animation:/.test(svg.replace(REDUCED_MOTION, ''));
const valid = (xml: string) => new DOMParser().parseFromString(xml, 'image/svg+xml').getElementsByTagName('parsererror').length === 0;

describe('banner pack', () => {
  it.each(PACK_HERO_SHAPES)('%s renders valid, escaped SVG for every alignment', (shape) => {
    for (const align of ['left', 'center', 'right'] as const) {
      const svg = packHeroSvg({ shape, greeting: 'Hi <there>', name: 'Ada & "Bob"', subtitle: "It's me", align, seed: 's', login: 'ada', now: new Date('2026-11-28T00:00:00Z') }, { palette, radius: 12, animations: true });
      expect(valid(svg)).toBe(true);
      expect(svg).toContain('Ada &amp; &quot;Bob&quot;');
    }
  });

  it.each(PACK_HERO_SHAPES)('%s is still when animations are off', (shape) => {
    const svg = packHeroSvg({ shape, greeting: '', name: 'Ada', subtitle: '', align: 'center', seed: 's' }, { palette, radius: 12, animations: false });
    expect(valid(svg)).toBe(true);
    expect(moving(svg)).toBe(false);
  });
});

describe('divider pack', () => {
  it.each(PACK_DIVIDERS)('%s renders valid SVG, animated and still', (kind) => {
    const animated = packDividerSvg(kind, { palette, radius: 12, animations: true });
    expect(valid(animated)).toBe(true);
    expect(moving(animated)).toBe(true);
    const still = packDividerSvg(kind, { palette, radius: 12, animations: false });
    expect(valid(still)).toBe(true);
    expect(moving(still)).toBe(false);
  });
});

describe('pack renderers', () => {
  const doc = (blocks: ReadmeDoc['blocks']): ReadmeDoc => ({ version: 1, username: 'octocat', blocks, style: defaultStyle(), assetsDir: 'assets/readme' });

  it('renders pack banners and dividers as light and dark assets', () => {
    const header = createBlock('header', { variant: 'banner', bannerShape: 'circuit' });
    const divider = createBlock('divider', { variant: 'sparkles' });
    const out = generate(doc([header, divider]), sampleLiveData('octocat'));
    expect(out.assets.map((a) => a.path)).toEqual(
      expect.arrayContaining([`assets/readme/hero-circuit-${header.id}-light.svg`, `assets/readme/hero-circuit-${header.id}-dark.svg`, `assets/readme/divider-sparkles-${divider.id}-light.svg`]),
    );
    expect(out.markdown).toContain('<picture>');
  });
});
