import { useDraggable } from '@dnd-kit/core';
import { BLOCK_CATEGORIES, BLOCKS, type BlockMeta } from '../../core/blocks/definitions';
import { Icon } from '../icons/Icon';
import { useEditor } from '../../state/store';

function LibraryItem({ meta }: { meta: BlockMeta }) {
  const addBlock = useEditor((s) => s.addBlock);
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: `lib:${meta.type}`,
    data: { from: 'library', type: meta.type },
  });
  return (
    <button
      ref={setNodeRef}
      type="button"
      className="library-item"
      title={meta.description}
      onClick={() => addBlock(meta.type)}
      {...attributes}
      {...listeners}
    >
      <Icon name={meta.icon} />
      <span>{meta.label}</span>
    </button>
  );
}

export function BlockLibrary() {
  return (
    <>
      {BLOCK_CATEGORIES.map((category) => (
        <div key={category} className="library-group">
          <div className="faint" style={{ fontSize: 11.5, marginBottom: 5 }}>
            {category}
          </div>
          <div className="library-grid">
            {BLOCKS.filter((b) => b.category === category).map((meta) => (
              <LibraryItem key={meta.type} meta={meta} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
