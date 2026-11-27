import { useEditor } from '../state/store';
import { BlockSettings } from './blocks/BlockSettings';
import { Toast } from './common/Toast';
import { Backdrop } from './fx/Backdrop';
import { ExportDialog } from './export/ExportDialog';
import { useShortcuts } from './common/useShortcuts';
import { LeftPanel } from './LeftPanel';
import { PreviewPane } from './preview/PreviewPane';
import { RawEditor } from './preview/RawEditor';
import { TopBar } from './TopBar';

export function App() {
  useShortcuts();
  const selectedId = useEditor((s) => s.selectedId);
  const mode = useEditor((s) => s.mode);
  return (
    <>
    <Backdrop />
    <div className="app">
      <TopBar />
      <div className={`workspace${selectedId && mode === 'visual' ? '' : ' no-right'}`}>
        <LeftPanel />
        <main className="center">{mode === 'raw' ? <RawEditor /> : <PreviewPane />}</main>
        {selectedId && mode === 'visual' && <BlockSettings />}
      </div>
      <ExportDialog />
      <Toast />
    </div>
    </>
  );
}
