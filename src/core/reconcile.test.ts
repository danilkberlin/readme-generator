import { describe, expect, it } from 'vitest';
import { createBlock, createDoc } from './document';
import { reconcile } from './reconcile';
import { generate } from './render/generate';
import { sampleLiveData } from './sample';

function setup() {
  const doc = createDoc('octocat', [
    createBlock('markdown', { content: '# Title' }),
    createBlock('quote', { variant: 'blockquote', text: 'Hello', author: 'Me' }),
    createBlock('markdown', { content: 'Footer' }),
  ]);
  const { markdown, units } = generate(doc, sampleLiveData('octocat'));
  return { doc, markdown, units };
}

describe('reconcile', () => {
  it('keeps all blocks when nothing changed', () => {
    const { doc, markdown, units } = setup();
    const r = reconcile(doc, units, markdown);
    expect(r.blocks).toEqual(doc.blocks);
    expect(r.converted).toBe(0);
  });

  it('turns an edited block into a custom markdown block', () => {
    const { doc, markdown, units } = setup();
    const r = reconcile(doc, units, markdown.replace('> Hello', '> Hello, world'));
    expect(r.blocks.map((b) => b.type)).toEqual(['markdown', 'markdown', 'markdown']);
    expect(r.blocks[0]).toBe(doc.blocks[0]);
    expect(r.blocks[2]).toBe(doc.blocks[2]);
    expect(r.blocks[1].props.content).toContain('Hello, world');
    expect(r.replaced).toBe(1);
  });

  it('captures inserted text between blocks and at the end', () => {
    const { doc, markdown, units } = setup();
    const edited = markdown.replace('# Title', '# Title\n\nNew paragraph') + '\nThe end\n';
    const r = reconcile(doc, units, edited);
    expect(r.blocks).toHaveLength(5);
    expect(r.blocks[1].props.content).toBe('New paragraph');
    expect(r.blocks[4].props.content).toBe('The end');
    expect(r.converted).toBe(2);
  });

  it('removes deleted blocks and preserves hidden ones', () => {
    const { doc, units } = setup();
    const hidden = createBlock('markdown', { content: 'secret' }, { hidden: true });
    doc.blocks.splice(1, 0, hidden);
    const r = reconcile(doc, units, '# Title\n\nFooter\n');
    expect(r.blocks.map((b) => b.props.content)).toEqual(['# Title', 'secret', 'Footer']);
  });
});
