import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useState } from 'react';
import { SectionHeader } from '../common/SectionHeader';
import { EmptyIllustration } from '../fx/EmptyIllustration';
import { getBlockMeta } from '../../core/blocks/definitions';
import type { BlockType } from '../../core/types';
import { useDoc, useEditor } from '../../state/store';
import { BlockLibrary } from './BlockLibrary';
import { Icon } from '../icons/Icon';
import { BlockListItem, BlockRow } from './BlockListItem';

export const LIST_END_ID = 'block-list-end';

type ActiveDrag = { kind: 'library'; type: BlockType } | { kind: 'block'; id: string } | null;

export function BlocksTab() {
  const doc = useDoc();
  const addBlock = useEditor((s) => s.addBlock);
  const moveBlock = useEditor((s) => s.moveBlock);
  const [active, setActive] = useState<ActiveDrag>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragStart = (e: DragStartEvent) => {
    const data = e.active.data.current as { from?: string; type?: BlockType } | undefined;
    setActive(data?.from === 'library' && data.type ? { kind: 'library', type: data.type } : { kind: 'block', id: String(e.active.id) });
  };

  const onDragOver = (e: DragOverEvent) => setOverId(e.over ? String(e.over.id) : null);

  const onDragEnd = (e: DragEndEvent) => {
    const over = e.over ? String(e.over.id) : null;
    const current = active;
    setActive(null);
    setOverId(null);
    if (!current || !over) return;
    const overIndex = over === LIST_END_ID ? doc.blocks.length : doc.blocks.findIndex((b) => b.id === over);
    if (overIndex < 0) return;
    if (current.kind === 'library') {
      addBlock(current.type, overIndex);
      return;
    }
    const from = doc.blocks.findIndex((b) => b.id === current.id);
    if (from >= 0) moveBlock(from, over === LIST_END_ID ? doc.blocks.length - 1 : overIndex);
  };

  const activeBlock = active?.kind === 'block' ? doc.blocks.find((b) => b.id === active.id) : undefined;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        setActive(null);
        setOverId(null);
      }}
    >
      <div className="section">
        <SectionHeader icon="file" title="Your README" count={doc.blocks.length} tip={'Drag the grip to reorder\nClick a block to edit it'} />
        <SortableContext items={doc.blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <BlockList insertBefore={active?.kind === 'library' ? overId : null} dragging={active !== null} />
        </SortableContext>
      </div>
      <div className="section">
        <SectionHeader icon="blocks" title="Library" tip={'Click to add after the selected block\nor drag a tile into the list'} />
        <label className="search-box">
          <Icon name="search" size={15} />
          <input value={query} placeholder="Find a block…" aria-label="Search blocks" onChange={(e) => setQuery(e.target.value)} />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
              <Icon name="close" size={13} />
            </button>
          )}
        </label>
        <BlockLibrary query={query} />
      </div>
      <DragOverlay dropAnimation={null}>
        {active?.kind === 'library' ? (
          <div className={`library-item drag-overlay cat-${getBlockMeta(active.type).category}`}>
            <span className="tile-icon">
              <Icon name={getBlockMeta(active.type).icon} size={18} />
            </span>
            <span className="tile-label">{getBlockMeta(active.type).label}</span>
          </div>
        ) : activeBlock ? (
          <BlockRow block={activeBlock} className="drag-overlay" />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function BlockList({ insertBefore, dragging }: { insertBefore: string | null; dragging: boolean }) {
  const doc = useDoc();
  const { setNodeRef, isOver } = useDroppable({ id: LIST_END_ID });
  return (
    <div className={`block-list${dragging && insertBefore === LIST_END_ID && isOver ? ' drop-target' : ''}`}>
      {doc.blocks.map((block, i) => (
        <BlockListItem key={block.id} block={block} index={i} insertBefore={insertBefore === block.id} />
      ))}
      <div ref={setNodeRef} className={doc.blocks.length ? '' : 'empty'} style={doc.blocks.length ? { minHeight: 18 } : undefined}>
        {doc.blocks.length ? null : (
          <>
            <EmptyIllustration />
            <span>Drop blocks here or pick a template</span>
          </>
        )}
      </div>
    </div>
  );
}
