// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { BLOCKS } from '../blocks/definitions';
import { createBlock, createDoc } from '../document';
import { sampleLiveData } from '../sample';
import { parseScript } from '../svg/terminal';
import type { HeadingEffect, ReadmeDoc } from '../types';
import { generate } from './generate';

/** Text a visitor would see that is not inside an image (tags, image alts and links removed). */
export function visibleText(markdown: string): string {
  return markdown
    .replace(/<picture>[\s\S]*?<\/picture>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/^\s*---\s*$/gm, '')
    .trim();
}

const isValidXml = (xml: string) => new DOMParser().parseFromString(xml, 'image/svg+xml').getElementsByTagName('parsererror').length === 0;

function imageDoc(effect: HeadingEffect = 'gradient'): ReadmeDoc {
  const doc = createDoc(
    'octocat',
    BLOCKS.filter((b) => b.type !== 'markdown').map((meta) => createBlock(meta.type, { title: `${meta.label} ✨` })),
  );
  doc.style.textMode = 'images';
  doc.style.headingEffect = effect;
  return doc;
}

describe('image-only mode', () => {
  it('renders no static text outside images', () => {
    const { markdown } = generate(imageDoc(), sampleLiveData('octocat'));
    expect(visibleText(markdown)).toBe('');
  });

  it.each(['gradient', 'glitch', 'neon', 'typewriter', 'wave'] as HeadingEffect[])('produces valid SVGs with %s headings', (effect) => {
    const { assets } = generate(imageDoc(effect), sampleLiveData('octocat'));
    expect(assets.some((a) => a.path.includes('/title-'))).toBe(true);
    for (const a of assets) expect(isValidXml(String(a.content)), a.path).toBe(true);
  });

  it('fills terminal placeholders with live data', () => {
    const doc = createDoc('octocat', [createBlock('terminal', { script: '$ echo stars\n{stars} stars, top {topLanguage}' })]);
    doc.style.themeMode = 'light';
    const { assets } = generate(doc, sampleLiveData('octocat'));
    expect(assets[0].content).toContain('2,769 stars, top TypeScript');
  });

  it('parses terminal scripts', () => {
    expect(parseScript('$ ls\na  b\n$ pwd')).toEqual([
      { kind: 'cmd', text: 'ls' },
      { kind: 'out', text: 'a  b' },
      { kind: 'cmd', text: 'pwd' },
    ]);
  });
});
