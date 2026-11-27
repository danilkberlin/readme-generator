import { useCallback, useEffect, useState } from 'react';
import { useEditor } from '../state/store';
import { BlockSettings } from './blocks/BlockSettings';
import { CommandPalette } from './CommandPalette';
import { Toast } from './common/Toast';
import { useShortcuts } from './common/useShortcuts';
import { ExportDialog } from './export/ExportDialog';
import { Backdrop } from './fx/Backdrop';
import { LeftPanel } from './LeftPanel';
import { PreviewPane } from './preview/PreviewPane';
import { RawEditor } from './preview/RawEditor';
import { TopBar } from './TopBar';

export function App() {
  useShortcuts();
  const selectedId = useEditor((s) => s.selectedId);
  const mode = useEditor((s) => s.mode);
  const [palette, setPalette] = useState(false);
  const closePalette = useCallback(() => setPalette(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <Backdrop />
      <div className="app">
        <TopBar onCommand={() => setPalette(true)} />
        <div className={`workspace${selectedId && mode === 'visual' ? '' : ' no-right'}`}>
          <LeftPanel />
          <main className="center">{mode === 'raw' ? <RawEditor /> : <PreviewPane />}</main>
          {selectedId && mode === 'visual' && <BlockSettings />}
        </div>
        <ExportDialog />
        <CommandPalette open={palette} onClose={closePalette} />
        <Toast />
      </div>
    </>
  );
}
