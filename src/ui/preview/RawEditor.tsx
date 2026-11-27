import { useRef } from 'react';
import { useDoc, useEditor } from '../../state/store';
import { Icon } from '../icons/Icon';
import { DeviceFrame } from './DeviceFrame';
import { exitRaw, resetRaw, setRawText, useRaw } from '../../state/raw';
import { Preview } from './Preview';
import { PreviewToolbar } from './PreviewToolbar';

export function RawEditor() {
  const doc = useDoc();
  const draft = useRaw((s) => s.draft);
  const theme = useEditor((s) => s.previewTheme);
  const device = useEditor((s) => s.previewDevice);
  const gutter = useRef<HTMLDivElement>(null);
  if (!draft) return null;
  const dirty = draft.text !== draft.base;
  const lines = draft.text.split('\n').length;

  return (
    <>
      <PreviewToolbar>
        {dirty && (
          <span className="edited-badge" data-tip={'Edited sections become\nCustom Markdown blocks'}>
            <span className="edited-dot" /> Edited
          </span>
        )}
        <button type="button" className="btn sm" disabled={!dirty} onClick={resetRaw}>
          <Icon name="undo" size={14} /> Reset
        </button>
        <button type="button" className="btn sm primary" onClick={exitRaw}>
          <Icon name="check" size={14} /> {dirty ? 'Apply' : 'Done'}
        </button>
      </PreviewToolbar>
      <div className="raw-split">
        <div className="code-editor">
        <div className="gutter" ref={gutter} aria-hidden>
          {Array.from({ length: lines }, (_, i) => (
            <span key={i}>{i + 1}</span>
          ))}
        </div>
        <textarea
          className="raw-textarea"
          value={draft.text}
          spellCheck={false}
          aria-label="README Markdown"
          onChange={(e) => setRawText(e.target.value)}
          onScroll={(e) => {
            if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
          }}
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
        </div>
        <div className="preview-scroll">
          <div className="stage">
            <DeviceFrame device={device} theme={theme} username={doc.username}>
              <Preview markdown={draft.text} assets={draft.assets} theme={theme} device={device} username={doc.username} />
            </DeviceFrame>
          </div>
        </div>
      </div>
    </>
  );
}
