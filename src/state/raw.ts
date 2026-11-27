import { create } from 'zustand';
import { reconcile } from '../core/reconcile';
import type { Asset } from '../core/render/context';
import type { Unit } from '../core/render/generate';
import { getGenerated } from './generated';
import { useLive } from './live';
import { useEditor } from './store';

export interface RawDraft {
  text: string;
  /** Generated Markdown at the moment raw mode was entered. */
  base: string;
  units: Unit[];
  assets: Asset[];
}

export const useRaw = create<{ draft: RawDraft | null }>(() => ({ draft: null }));

export function enterRaw() {
  const editor = useEditor.getState();
  if (editor.mode === 'raw') return;
  const g = getGenerated(editor.history.present, useLive.getState().data);
  useRaw.setState({ draft: { text: g.markdown, base: g.markdown, units: g.units, assets: g.assets } });
  editor.setMode('raw');
}

export function setRawText(text: string) {
  const draft = useRaw.getState().draft;
  if (draft) useRaw.setState({ draft: { ...draft, text } });
}

export function resetRaw() {
  const draft = useRaw.getState().draft;
  if (draft) useRaw.setState({ draft: { ...draft, text: draft.base } });
}

/** Leaves raw mode, mapping edits back onto blocks (one undo step). */
export function exitRaw() {
  const editor = useEditor.getState();
  const draft = useRaw.getState().draft;
  if (editor.mode !== 'raw') return;
  if (draft && draft.text !== draft.base) {
    const doc = editor.history.present;
    const result = reconcile(doc, draft.units, draft.text);
    editor.change((d) => ({ ...d, blocks: result.blocks }));
    if (result.converted > 0) {
      editor.notify(
        `Raw edits kept as ${result.converted} Custom Markdown block${result.converted > 1 ? 's' : ''}` +
          (result.replaced ? ` (replacing ${result.replaced} edited block${result.replaced > 1 ? 's' : ''}).` : '.'),
      );
    }
  }
  useRaw.setState({ draft: null });
  editor.setMode('visual');
}
