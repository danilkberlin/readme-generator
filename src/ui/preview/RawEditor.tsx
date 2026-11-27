import { useDoc, useEditor } from '../../state/store';
import { exitRaw, resetRaw, setRawText, useRaw } from '../../state/raw';
import { Preview } from './Preview';
import { PreviewToolbar } from './PreviewToolbar';

export function RawEditor() {
  const doc = useDoc();
  const draft = useRaw((s) => s.draft);
  const theme = useEditor((s) => s.previewTheme);
  const device = useEditor((s) => s.previewDevice);
  if (!draft) return null;
  const dirty = draft.text !== draft.base;

  return (
    <>
      <PreviewToolbar>
        {dirty && <span className="faint" style={{ fontSize: 12 }}>Edited sections become Custom Markdown blocks</span>}
        <button type="button" className="btn sm" disabled={!dirty} onClick={resetRaw}>
          Reset
        </button>
        <button type="button" className="btn sm primary" onClick={exitRaw}>
          {dirty ? 'Apply & back to visual' : 'Back to visual'}
        </button>
      </PreviewToolbar>
      <div className="raw-split">
        <textarea
          className="raw-textarea"
          value={draft.text}
          spellCheck={false}
          aria-label="README Markdown"
          onChange={(e) => setRawText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Tab') {
              e.preventDefault();
              const el = e.currentTarget;
              const { selectionStart: start, selectionEnd: end } = el;
              setRawText(`${el.value.slice(0, start)}  ${el.value.slice(end)}`);
              requestAnimationFrame(() => el.setSelectionRange(start + 2, start + 2));
            }
          }}
        />
        <div className="preview-scroll">
          <Preview markdown={draft.text} assets={draft.assets} theme={theme} device={device} username={doc.username} />
        </div>
      </div>
    </>
  );
}
