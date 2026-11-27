import { getBlockMeta } from './blocks/definitions';
import { createId } from './ids';
import { defaultStyle } from './themes';
import type { Block, BlockProps, BlockType, ReadmeDoc } from './types';

export const DEFAULT_ASSETS_DIR = 'assets/readme';

export function createBlock(type: BlockType, props: BlockProps = {}, extra: Partial<Block> = {}): Block {
  const meta = getBlockMeta(type);
  return {
    id: createId(),
    type,
    align: meta.align ?? 'left',
    size: meta.size ?? 'md',
    column: 'full',
    ...extra,
    props: { ...meta.defaults(), ...props },
  };
}

export function createDoc(username = '', blocks?: Block[]): ReadmeDoc {
  return {
    version: 1,
    username,
    blocks:
      blocks ??
      (['header', 'about', 'techStack', 'githubStats', 'topLanguages', 'socials'] as BlockType[]).map((t) => createBlock(t)),
    style: defaultStyle(),
    assetsDir: DEFAULT_ASSETS_DIR,
  };
}

/* Immutable document operations used by the editor store. */

export function insertBlock(doc: ReadmeDoc, block: Block, index = doc.blocks.length): ReadmeDoc {
  const blocks = [...doc.blocks];
  blocks.splice(Math.max(0, Math.min(index, blocks.length)), 0, block);
  return { ...doc, blocks };
}

export function removeBlock(doc: ReadmeDoc, id: string): ReadmeDoc {
  return { ...doc, blocks: doc.blocks.filter((b) => b.id !== id) };
}

export function moveBlock(doc: ReadmeDoc, from: number, to: number): ReadmeDoc {
  if (from === to || from < 0 || from >= doc.blocks.length) return doc;
  const blocks = [...doc.blocks];
  const [item] = blocks.splice(from, 1);
  blocks.splice(Math.max(0, Math.min(to, blocks.length)), 0, item);
  return { ...doc, blocks };
}

export function duplicateBlock(doc: ReadmeDoc, id: string): ReadmeDoc {
  const index = doc.blocks.findIndex((b) => b.id === id);
  if (index < 0) return doc;
  const source = doc.blocks[index];
  const copy: Block = { ...structuredClone(source), id: createId() };
  return insertBlock(doc, copy, index + 1);
}

export function updateBlock(doc: ReadmeDoc, id: string, patch: Partial<Omit<Block, 'id' | 'props'>>): ReadmeDoc {
  return { ...doc, blocks: doc.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)) };
}

export function updateBlockProps(doc: ReadmeDoc, id: string, patch: BlockProps): ReadmeDoc {
  return { ...doc, blocks: doc.blocks.map((b) => (b.id === id ? { ...b, props: { ...b.props, ...patch } } : b)) };
}
