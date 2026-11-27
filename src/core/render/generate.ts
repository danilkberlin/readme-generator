import type { Align, Block, LiveData, ReadmeDoc } from '../types';
import { RENDERERS } from './blocks';
import type { Asset, RenderContext } from './context';
import { alignWrap, escapeHtml } from './html';

/** A top-level chunk of the README produced by one block (or a two-column group). */
export interface Unit {
  blockIds: string[];
  text: string;
}

export interface GenerateResult {
  markdown: string;
  units: Unit[];
  assets: Asset[];
}

export const PLACEHOLDER_USERNAME = 'your-username';

export function effectiveAlign(block: Block, doc: ReadmeDoc): Align {
  return doc.style.layout === 'centered' && block.align === 'left' ? 'center' : block.align;
}

function displayName(doc: ReadmeDoc, live: LiveData): string {
  const header = doc.blocks.find((b) => b.type === 'header' && !b.hidden);
  const fromHeader = header && typeof header.props.name === 'string' ? header.props.name.trim() : '';
  return fromHeader || live.profile?.name || doc.username || 'Your Name';
}

export function renderBlock(block: Block, ctx: RenderContext): string {
  try {
    return RENDERERS[block.type](block, ctx).trim();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return `<!-- ${escapeHtml(block.type)} block failed to render: ${escapeHtml(message)} -->`;
  }
}

function columns(left: string[], right: string[]): string {
  const cell = (parts: string[]) => `<td width="50%" valign="top">\n\n${parts.join('\n\n')}\n\n</td>`;
  return `<table>\n<tr>\n${cell(left)}\n${cell(right)}\n</tr>\n</table>`;
}

/** Turns the document into README Markdown plus the SVG assets it references. */
export interface GenerateOptions {
  now?: Date;
}

export function generate(doc: ReadmeDoc, live: LiveData, opts: GenerateOptions = {}): GenerateResult {
  const ctx: RenderContext = {
    now: opts.now ?? new Date(),
    doc,
    style: doc.style,
    username: doc.username || live.profile?.login || PLACEHOLDER_USERNAME,
    displayName: displayName(doc, live),
    live,
    assets: [],
  };

  const rendered = doc.blocks
    .filter((b) => !b.hidden)
    .map((block) => ({ block, text: alignWrap(renderBlock(block, ctx), effectiveAlign(block, doc)) }))
    .filter((r) => r.text.trim() !== '');

  const units: Unit[] = [];
  if (doc.style.layout === 'two-column') {
    let i = 0;
    while (i < rendered.length) {
      const { block } = rendered[i];
      if (block.column === 'full') {
        units.push({ blockIds: [block.id], text: rendered[i].text });
        i++;
        continue;
      }
      const run: typeof rendered = [];
      while (i < rendered.length && rendered[i].block.column !== 'full') run.push(rendered[i++]);
      const left = run.filter((r) => r.block.column === 'left');
      const right = run.filter((r) => r.block.column === 'right');
      if (!left.length || !right.length) {
        for (const r of run) units.push({ blockIds: [r.block.id], text: r.text });
      } else {
        units.push({
          blockIds: run.map((r) => r.block.id),
          text: columns(
            left.map((r) => r.text),
            right.map((r) => r.text),
          ),
        });
      }
    }
  } else {
    for (const r of rendered) units.push({ blockIds: [r.block.id], text: r.text });
  }

  const markdown = `${units.map((u) => u.text).join('\n\n')}\n`;
  return { markdown, units, assets: ctx.assets };
}
