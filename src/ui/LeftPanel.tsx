import { useLayoutEffect, useRef, useState } from 'react';
import { useEditor, type LeftTab } from '../state/store';
import { BlocksTab } from './blocks/BlocksTab';
import { DataPanel } from './data/DataPanel';
import { Icon, type IconName } from './icons/Icon';
import { StylePanel } from './style/StylePanel';

const TABS: { id: LeftTab; label: string; icon: IconName }[] = [
  { id: 'blocks', label: 'Blocks', icon: 'blocks' },
  { id: 'style', label: 'Style', icon: 'palette' },
  { id: 'data', label: 'Data', icon: 'database' },
];

export function LeftPanel() {
  const tab = useEditor((s) => s.leftTab);
  const setTab = useEditor((s) => s.setLeftTab);
  const tabsRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const el = tabsRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
  }, [tab]);

  return (
    <aside className="panel" aria-label="Editor">
      <div className="tabs" role="tablist" ref={tabsRef}>
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
            <Icon name={t.icon} size={16} />
            <span>{t.label}</span>
          </button>
        ))}
        {bar && <span className="tab-bar" style={{ transform: `translateX(${bar.left}px)`, width: bar.width }} />}
      </div>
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
