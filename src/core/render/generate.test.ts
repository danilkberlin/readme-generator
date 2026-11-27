// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { BLOCKS } from '../blocks/definitions';
import { createBlock, createDoc } from '../document';
import { sampleLiveData } from '../sample';
import type { ReadmeDoc } from '../types';
import { generate } from './generate';
import { renderTemplate } from './template';

function fullDoc(): ReadmeDoc {
  return createDoc(
    'octocat',
    BLOCKS.map((meta) => createBlock(meta.type)),
  );
}

const isValidXml = (xml: string) => {
  const parsed = new DOMParser().parseFromString(xml, 'image/svg+xml');
  return parsed.getElementsByTagName('parsererror').length === 0;
};

describe('generate', () => {
  it('renders every block type without errors', () => {
    const { markdown, units } = generate(fullDoc(), sampleLiveData('octocat'));
    expect(markdown).not.toMatch(/failed to render/);
    expect(units.length).toBeGreaterThan(10);
  });

  it('writes valid SVG assets with light and dark variants in auto mode', () => {
    const { markdown, assets } = generate(fullDoc(), sampleLiveData('octocat'));
    expect(assets.length).toBeGreaterThan(5);
    for (const asset of assets) {
      expect(asset.path).toMatch(/^assets\/readme\/[\w-]+\.svg$/);
      expect(isValidXml(String(asset.content)), asset.path).toBe(true);
    }
    expect(markdown).toContain('<picture>');
    expect(markdown).toContain('(prefers-color-scheme: dark)');
    expect(assets.some((a) => a.path.endsWith('-dark.svg'))).toBe(true);
  });

  it('bakes the palette into generated SVGs', () => {
    const doc = fullDoc();
    doc.style.palettes.light.primary = '#123456';
    const { assets } = generate(doc, sampleLiveData('octocat'));
    const stats = assets.find((a) => a.path.includes('stats-') && a.path.endsWith('-light.svg'));
    expect(stats?.content).toContain('#123456');
  });

  it('uses external services in service mode', () => {
    const doc = fullDoc();
    doc.style.cardMode = 'service';
    doc.style.themeMode = 'light';
    doc.style.palettes.light.background = '#fafafa';
    const { markdown, assets } = generate(doc, sampleLiveData('octocat'));
    expect(markdown).toContain('github-readme-stats.vercel.app/api?username=octocat');
    expect(markdown).toContain('bg_color=fafafa');
    expect(markdown).not.toContain('<picture>');
    expect(assets.filter((a) => a.path.includes('stats-'))).toHaveLength(0);
  });

  it('escapes user text inside SVG', () => {
    const doc = createDoc('octocat', [createBlock('header', { name: '<script>alert(1)</script>' })]);
    doc.style.themeMode = 'light';
    const { assets } = generate(doc, sampleLiveData('octocat'));
    expect(assets[0].content).not.toContain('<script>');
    expect(assets[0].content).toContain('&lt;script&gt;');
    expect(isValidXml(String(assets[0].content))).toBe(true);
  });

  it('groups left/right blocks into a table in two-column layout', () => {
    const doc = createDoc('octocat', [
      createBlock('header'),
      createBlock('githubStats', {}, { column: 'left' }),
      createBlock('topLanguages', {}, { column: 'right' }),
      createBlock('socials'),
    ]);
    doc.style.layout = 'two-column';
    const { markdown, units } = generate(doc, sampleLiveData('octocat'));
    expect(units).toHaveLength(3);
    expect(units[1].blockIds).toHaveLength(2);
    expect(markdown).toContain('<td width="50%" valign="top">');
  });

  it('centers blocks in the centered layout', () => {
    const doc = createDoc('octocat', [createBlock('about')]);
    doc.style.layout = 'centered';
    expect(generate(doc, sampleLiveData()).markdown).toMatch(/^<div align="center">/);
  });

  it('skips hidden blocks', () => {
    const doc = createDoc('octocat', [createBlock('quote', {}, { hidden: true }), createBlock('markdown', { content: 'hello' })]);
    expect(generate(doc, sampleLiveData()).markdown).toBe('hello\n');
  });
});

describe('renderTemplate', () => {
  it('interpolates paths and filters', () => {
    const data = { name: 'next.js', stargazers_count: 123456, owner: { login: 'vercel' }, items: [{ v: 'a' }] };
    expect(renderTemplate('⭐ {{stargazers_count|number}} · {{owner.login}} · {{items[0].v}} · {{missing}}', data)).toBe(
      '⭐ 123,456 · vercel · a · —',
    );
  });

  it('does not walk the prototype chain', () => {
    expect(renderTemplate('{{constructor.name}}', {})).toBe('—');
  });
});
