import { useCallback, useMemo, useState } from 'react';
import { getBlockMeta } from '../../core/blocks/definitions';
import { useGenerated } from '../../state/generated';
import { useLive } from '../../state/live';
import { useDoc, useEditor } from '../../state/store';
import { EmptyIllustration } from '../fx/EmptyIllustration';
import { Icon } from '../icons/Icon';
import { DeviceFrame } from './DeviceFrame';
import { Preview } from './Preview';
import { PreviewToolbar } from './PreviewToolbar';

const ZOOMS = [0.67, 0.8, 1, 1.15];

export function ZoomControl({ zoom, setZoom }: { zoom: number; setZoom: (z: number) => void }) {
  const i = ZOOMS.indexOf(zoom);
  return (
    <div className="zoom" role="group" aria-label="Zoom">
      <button type="button" className="btn ghost icon" aria-label="Zoom out" data-tip="Zoom out" disabled={i <= 0} onClick={() => setZoom(ZOOMS[i - 1])}>
        <Icon name="minus" size={14} />
      </button>
      <span className="zoom-value" key={zoom}>
        {Math.round(zoom * 100)}%
      </span>
      <button type="button" className="btn ghost icon" aria-label="Zoom in" data-tip="Zoom in" disabled={i >= ZOOMS.length - 1} onClick={() => setZoom(ZOOMS[i + 1])}>
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}

export function PreviewPane() {
  const doc = useDoc();
  const { units, assets } = useGenerated();
  const theme = useEditor((s) => s.previewTheme);
  const device = useEditor((s) => s.previewDevice);
  const selectedId = useEditor((s) => s.selectedId);
  const loading = useLive((s) => s.status === 'loading');
  const [zoom, setZoom] = useState(1);
  const onSelect = useCallback((id: string) => useEditor.getState().select(id), []);
  const labels = useMemo(() => Object.fromEntries(doc.blocks.map((b) => [b.id, getBlockMeta(b.type).label])), [doc.blocks]);

  return (
    <>
      <PreviewToolbar>
        <span className="tip-dot" data-tip={'Click a section to edit it\n⌘-click opens links'} tabIndex={0} aria-label="Preview help">
          <Icon name="info" size={15} />
        </span>
        <ZoomControl zoom={zoom} setZoom={setZoom} />
      </PreviewToolbar>
      <div className="preview-scroll">
        <div className="stage" style={{ zoom }}>
          {units.length === 0 ? (
            <div className="stage-empty">
              <EmptyIllustration />
              <strong>Your README is empty</strong>
              <span>Add blocks from the library or pick a template</span>
            </div>
          ) : (
            <DeviceFrame device={device} theme={theme} username={doc.username} loading={loading}>
              <Preview units={units} labels={labels} assets={assets} theme={theme} device={device} username={doc.username} selectedId={selectedId} onSelect={onSelect} />
            </DeviceFrame>
          )}
        </div>
      </div>
    </>
  );
}
