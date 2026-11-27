import { describe, expect, it } from 'vitest';
import { normalizeDoc, parseConfig, serializeConfig } from './config';
import { createDoc } from './document';

describe('config', () => {
  it('round-trips a document', () => {
    const doc = createDoc('octocat');
    const parsed = parseConfig(serializeConfig(doc));
    expect(parsed).toEqual(doc);
  });

  it('drops unknown block types and fills defaults', () => {
    const doc = normalizeDoc({
      username: ' octocat ',
      blocks: [{ type: 'nope' }, { type: 'quote', props: { author: 'Me' } }],
      style: { layout: 'weird', palettes: { light: { primary: 'red' } } },
    });
    expect(doc.username).toBe('octocat');
    expect(doc.blocks).toHaveLength(1);
    expect(doc.blocks[0].props.author).toBe('Me');
    expect(doc.blocks[0].props.text).toBeTypeOf('string');
    expect(doc.style.layout).toBe('single');
    expect(doc.style.palettes.light.primary).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('rejects path traversal in assetsDir and bad JSON', () => {
    expect(normalizeDoc({ assetsDir: '../../etc' }).assetsDir).toBe('assets/readme');
    expect(() => parseConfig('{')).toThrow(/valid JSON/);
    expect(() => normalizeDoc({ version: 7 })).toThrow(/version/);
  });

  it('never serializes tokens', () => {
    const json = serializeConfig(createDoc('octocat'));
    expect(json).not.toMatch(/token/i);
  });
});
