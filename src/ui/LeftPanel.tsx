import { useEditor, type LeftTab } from '../state/store';
import { BlocksTab } from './blocks/BlocksTab';
import { DataPanel } from './data/DataPanel';
import { Tabs, type TabOption } from './common/Tabs';
import { StylePanel } from './style/StylePanel';

const TABS: TabOption<LeftTab>[] = [
  { id: 'blocks', label: 'Blocks', icon: 'blocks' },
  { id: 'style', label: 'Style', icon: 'palette' },
  { id: 'data', label: 'Data', icon: 'database' },
];

export function LeftPanel() {
  const tab = useEditor((s) => s.leftTab);
  const setTab = useEditor((s) => s.setLeftTab);

  return (
    <aside className="panel" aria-label="Editor">
      <Tabs value={tab} options={TABS} onChange={setTab} />
      <div className="panel-body" key={tab}>
        <div className="tab-content">
          {tab === 'blocks' && <BlocksTab />}
          {tab === 'style' && <StylePanel />}
          {tab === 'data' && <DataPanel />}
        </div>
      </div>
    </aside>
  );
}
