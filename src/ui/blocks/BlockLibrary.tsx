import { useDraggable } from '@dnd-kit/core';
import { BLOCK_CATEGORIES, BLOCKS, type BlockCategory, type BlockMeta } from '../../core/blocks/definitions';
import { useEditor } from '../../state/store';
import { tiltHandlers } from '../fx/useTilt';
import { Icon, type IconName } from '../icons/Icon';

export const CATEGORY_ICONS: Record<BlockCategory, IconName> = {
  Intro: 'user',
  GitHub: 'git',
  Content: 'rss',
  Integrations: 'plug',
  Misc: 'shapes',
};

function LibraryItem({ meta, index }: { meta: BlockMeta; index: number }) {
  const addBlock = useEditor((s) => s.addBlock);
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: `lib:${meta.type}`,
    data: { from: 'library', type: meta.type },
  });
  const tilt = tiltHandlers(14);
  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`library-item cat-${meta.category}`}
      data-tip={meta.description}
      style={{ '--i': index } as React.CSSProperties}
      onClick={() => addBlock(meta.type)}
      {...attributes}
      {...listeners}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
    >
      <span className="tile-icon">
        <Icon name={meta.icon} size={18} />
      </span>
      <span className="tile-label">{meta.label}</span>
      <span className="tile-plus">
        <Icon name="plus" size={12} />
      </span>
    </button>
  );
}

export function BlockLibrary({ query = '' }: { query?: string }) {
  const q = query.trim().toLowerCase();
  const matches = (b: BlockMeta) => !q || `${b.label} ${b.description} ${b.type}`.toLowerCase().includes(q);
  let index = 0;
  const groups = BLOCK_CATEGORIES.map((category) => ({ category, items: BLOCKS.filter((b) => b.category === category && matches(b)) })).filter((g) => g.items.length);
  if (!groups.length) {
    return (
      <div className="library-empty">
        <Icon name="search" size={22} />
        <span>No blocks match “{query}”</span>
      </div>
    );
  }
  return (
    <>
      {groups.map(({ category, items }) => (
        <div key={category} className="library-group">
          <div className="library-cat">
            <Icon name={CATEGORY_ICONS[category]} size={13} />
            <span>{category}</span>
            <i />
          </div>
          <div className="library-grid">
            {items.map((meta) => (
              <LibraryItem key={meta.type} meta={meta} index={index++} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
