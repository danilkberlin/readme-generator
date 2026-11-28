import { describe, expect, it } from 'vitest';
import { createBlock } from '../document';
import { sampleLiveData } from '../sample';
import { defaultStyle } from '../themes';
import type { ReadmeDoc } from '../types';
import { gifAspect, renderOptionPreview, svgAspect } from './optionPreview';

const live = sampleLiveData('octocat');
const doc = (over: Partial<ReadmeDoc['style']> = {}): ReadmeDoc => ({ version: 1, username: 'octocat', blocks: [], style: { ...defaultStyle(), ...over }, assetsDir: 'assets/readme' });

describe('option previews', () => {
  it('renders the image an option produces, in the requested theme', () => {
    const block = createBlock('header', { variant: 'banner', bannerShape: 'wave' });
    const light = renderOptionPreview(doc(), live, block, 'bannerShape', 'sunset', 'light');
    expect(light.kind).toBe('svg');
    if (light.kind === 'svg') {
      expect(light.svg).toContain('viewBox="0 0 1200 280"');
      expect(light.aspect).toBeCloseTo(1200 / 280);
    }
    const dark = renderOptionPreview(doc(), live, block, 'bannerShape', 'sunset', 'dark');
    expect(dark.kind === 'svg' && light.kind === 'svg' && dark.svg !== light.svg).toBe(true);
  });

  it('falls back to service images and to plain Markdown', () => {
    const tech = createBlock('techStack', { display: 'marquee' });
    expect(renderOptionPreview(doc(), live, tech, 'display', 'badges', 'light')).toMatchObject({ kind: 'url', url: expect.stringMatching(/^https:\/\/img\.shields\.io\//) });
    const divider = createBlock('divider');
    expect(renderOptionPreview(doc(), live, divider, 'variant', 'line', 'light')).toEqual({ kind: 'none', markdown: '---' });
  });

  it('skips the animated section title of image-only mode', () => {
    const langs = createBlock('topLanguages', { title: 'Languages' });
    const preview = renderOptionPreview(doc({ textMode: 'images' }), live, langs, 'layout', 'donut', 'dark');
    expect(preview.kind).toBe('svg');
    if (preview.kind === 'svg') expect(preview.svg).not.toContain('Languages</text>');
  });

  it('reads aspect ratios from SVG and GIF headers', () => {
    expect(svgAspect('<svg width="600" height="200">')).toBe(3);
    expect(svgAspect('<svg viewBox="0 0 400 100">')).toBe(4);
    expect(gifAspect(new Uint8Array([71, 73, 70, 56, 57, 97, 200, 0, 100, 0]))).toBe(2);
  });
});
