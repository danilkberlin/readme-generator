/**
 * Maps an edited README (raw Markdown mode) back onto blocks. Untouched block
 * output is matched in order and keeps its visual settings; anything edited or
 * new becomes a "Custom Markdown" block, so no edit is ever lost.
 */
import { createBlock } from './document';
import type { Unit } from './render/generate';
import type { Block, ReadmeDoc } from './types';

export interface ReconcileResult {
  blocks: Block[];
  /** Number of new Custom Markdown blocks created from edits. */
  converted: number;
  /** Blocks whose output could not be found (edited or deleted). */
  replaced: number;
}

export function reconcile(doc: ReadmeDoc, units: Unit[], edited: string): ReconcileResult {
  const byId = new Map(doc.blocks.map((b) => [b.id, b]));
  const result: Block[] = [];
  let cursor = 0;
  let converted = 0;
  let replaced = 0;

  const pushGap = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    result.push(createBlock('markdown', { content: trimmed }));
    converted++;
  };

  for (const unit of units) {
    const index = unit.text.trim() ? edited.indexOf(unit.text, cursor) : -1;
    if (index < 0) {
      replaced += unit.blockIds.length;
      continue;
    }
    pushGap(edited.slice(cursor, index));
    for (const id of unit.blockIds) {
      const block = byId.get(id);
      if (block) result.push(block);
    }
    cursor = index + unit.text.length;
  }
  pushGap(edited.slice(cursor));

  // Hidden blocks produce no output; keep them next to their previous neighbour.
  doc.blocks.forEach((block, i) => {
    if (!block.hidden) return;
    let insertAt = 0;
    for (let j = i - 1; j >= 0; j--) {
      const pos = result.indexOf(doc.blocks[j]);
      if (pos >= 0) {
        insertAt = pos + 1;
        break;
      }
    }
    result.splice(insertAt, 0, block);
  });

  return { blocks: result, converted, replaced };
}
