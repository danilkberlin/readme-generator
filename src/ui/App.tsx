import { useGenerated } from '../state/generated';
import { useEditor } from '../state/store';
import { BlockSettings } from './blocks/BlockSettings';
import { Toast } from './common/Toast';
import { useShortcuts } from './common/useShortcuts';
import { LeftPanel } from './LeftPanel';
import { TopBar } from './TopBar';

export function App() {
  useShortcuts();
  const selectedId = useEditor((s) => s.selectedId);
  const { markdown } = useGenerated();
  return (
    <div className="app">
      <TopBar />
      <div className={`workspace${selectedId ? '' : ' no-right'}`}>
        <LeftPanel />
        <main className="center">
          <pre className="mono" style={{ margin: 0, padding: 16, overflow: 'auto', whiteSpace: 'pre-wrap' }}>
            {markdown}
          </pre>
        </main>
        {selectedId && <BlockSettings />}
      </div>
      <Toast />
    </div>
  );
}
