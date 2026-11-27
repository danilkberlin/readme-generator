import { create } from 'zustand';
import { normalizeDoc } from '../core/config';
import {
  createBlock,
  createDoc,
  duplicateBlock,
  insertBlock,
  moveBlock,
  removeBlock,
  updateBlock,
  updateBlockProps,
} from '../core/document';
import { canRedo, canUndo, commit, createHistory, redo, undo, type History } from '../core/history';
import type { Block, BlockProps, BlockType, ReadmeDoc, StyleSettings } from '../core/types';
import { KEYS, storage } from './storage';

export type EditorMode = 'visual' | 'raw';
export type LeftTab = 'blocks' | 'style' | 'data';

export interface EditorState {
  history: History<ReadmeDoc>;
  selectedId: string | null;
  mode: EditorMode;
  leftTab: LeftTab;
  previewTheme: 'light' | 'dark';
  previewDevice: 'desktop' | 'mobile';
  toast: { id: number; text: string; tone: 'info' | 'error' } | null;

  /** Replace the document through history (undoable). */
  change: (updater: (doc: ReadmeDoc) => ReadmeDoc, coalesceKey?: string) => void;
  /** Load a whole new document (template, config file) as one undo step. */
  load: (doc: ReadmeDoc) => void;
  addBlock: (type: BlockType, index?: number) => void;
  removeBlock: (id: string) => void;
  moveBlock: (from: number, to: number) => void;
  duplicateBlock: (id: string) => void;
  updateBlock: (id: string, patch: Partial<Omit<Block, 'id' | 'props'>>) => void;
  updateProps: (id: string, patch: BlockProps, coalesceKey?: string) => void;
  updateStyle: (patch: Partial<StyleSettings>, coalesceKey?: string) => void;
  setUsername: (username: string) => void;
  select: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  setMode: (mode: EditorMode) => void;
  setLeftTab: (tab: LeftTab) => void;
  setPreviewTheme: (theme: 'light' | 'dark') => void;
  setPreviewDevice: (device: 'desktop' | 'mobile') => void;
  notify: (text: string, tone?: 'info' | 'error') => void;
}

function restoreDoc(): ReadmeDoc {
  const saved = storage.get(KEYS.doc);
  if (saved) {
    try {
      return normalizeDoc(JSON.parse(saved));
    } catch {
      /* fall through to a fresh document */
    }
  }
  return createDoc();
}

let toastId = 0;

export const useEditor = create<EditorState>((set, get) => ({
  history: createHistory(restoreDoc()),
  selectedId: null,
  mode: 'visual',
  leftTab: 'blocks',
  previewTheme: globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  previewDevice: 'desktop',
  toast: null,

  change: (updater, coalesceKey) =>
    set((s) => ({ history: commit(s.history, updater(s.history.present), { coalesceKey }) })),

  load: (doc) => set((s) => ({ history: commit(s.history, doc), selectedId: null })),

  addBlock: (type, index) => {
    const block = createBlock(type);
    const { history, selectedId } = get();
    const doc = history.present;
    const at = index ?? (selectedId ? doc.blocks.findIndex((b) => b.id === selectedId) + 1 : doc.blocks.length);
    set({ history: commit(history, insertBlock(doc, block, at > 0 ? at : doc.blocks.length)), selectedId: block.id });
  },

  removeBlock: (id) =>
    set((s) => ({
      history: commit(s.history, removeBlock(s.history.present, id)),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),

  moveBlock: (from, to) => get().change((doc) => moveBlock(doc, from, to)),
  duplicateBlock: (id) => get().change((doc) => duplicateBlock(doc, id)),
  updateBlock: (id, patch) => get().change((doc) => updateBlock(doc, id, patch)),
  updateProps: (id, patch, coalesceKey) => get().change((doc) => updateBlockProps(doc, id, patch), coalesceKey),
  updateStyle: (patch, coalesceKey) =>
    get().change((doc) => ({ ...doc, style: { ...doc.style, ...patch } }), coalesceKey),
  setUsername: (username) => get().change((doc) => ({ ...doc, username: username.trim() }), 'username'),

  select: (id) => set({ selectedId: id }),
  undo: () => set((s) => ({ history: undo(s.history) })),
  redo: () => set((s) => ({ history: redo(s.history) })),
  canUndo: () => canUndo(get().history),
  canRedo: () => canRedo(get().history),
  setMode: (mode) => set({ mode }),
  setLeftTab: (leftTab) => set({ leftTab }),
  setPreviewTheme: (previewTheme) => set({ previewTheme }),
  setPreviewDevice: (previewDevice) => set({ previewDevice }),
  notify: (text, tone = 'info') => set({ toast: { id: ++toastId, text, tone } }),
}));

export const useDoc = () => useEditor((s) => s.history.present);

/* Autosave the current document (debounced). */
let saveTimer: ReturnType<typeof setTimeout> | undefined;
useEditor.subscribe((state, prev) => {
  if (state.history.present === prev.history.present) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => storage.set(KEYS.doc, JSON.stringify(state.history.present)), 300);
});
