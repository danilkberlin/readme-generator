import { useCallback } from 'react';
import { useGenerated } from '../../state/generated';
import { useDoc, useEditor } from '../../state/store';
import { Preview } from './Preview';
import { PreviewToolbar } from './PreviewToolbar';

export function PreviewPane() {
  const doc = useDoc();
  const { units, assets } = useGenerated();
  const theme = useEditor((s) => s.previewTheme);
  const device = useEditor((s) => s.previewDevice);
  const selectedId = useEditor((s) => s.selectedId);
  const onSelect = useCallback((id: string) => useEditor.getState().select(id), []);

  return (
    <>
      <PreviewToolbar>
        <span className="faint" style={{ fontSize: 12 }}>
          Click a section to edit it · ⌘-click opens links
        </span>
      </PreviewToolbar>
      <div className="preview-scroll">
        {units.length === 0 ? (
          <div className="empty" style={{ maxWidth: 520, margin: '40px auto' }}>
            Your README is empty. Add blocks from the library or start from a template.
          </div>
        ) : (
          <Preview units={units} assets={assets} theme={theme} device={device} username={doc.username} selectedId={selectedId} onSelect={onSelect} />
        )}
      </div>
    </>
  );
}
