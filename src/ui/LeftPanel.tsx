import { useEditor, type LeftTab } from '../state/store';
import { BlocksTab } from './blocks/BlocksTab';
import { DataPanel } from './data/DataPanel';
import { StylePanel } from './style/StylePanel';

const TABS: { id: LeftTab; label: string }[] = [
  { id: 'blocks', label: 'Blocks' },
  { id: 'style', label: 'Style' },
  { id: 'data', label: 'Data' },
];

export function LeftPanel() {
  const tab = useEditor((s) => s.leftTab);
  const setTab = useEditor((s) => s.setLeftTab);
  return (
    <aside className="panel" aria-label="Editor">
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="panel-body">
        {tab === 'blocks' && <BlocksTab />}
        {tab === 'style' && <StylePanel />}
        {tab === 'data' && <DataPanel />}
      </div>
    </aside>
  );
}
