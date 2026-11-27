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
        <div className="row between">
          <h3 className="section-title">Your README · {doc.blocks.length} blocks</h3>
        </div>
        <SortableContext items={doc.blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <BlockList insertBefore={active?.kind === 'library' ? overId : null} dragging={active !== null} />
        </SortableContext>
      </div>
      <div className="section">
        <h3 className="section-title">Block library</h3>
        <p className="faint" style={{ margin: '0 0 10px', fontSize: 12 }}>
          Click to add after the selected block, or drag into the list.
        </p>
        <BlockLibrary />
      </div>
      <DragOverlay dropAnimation={null}>
        {active?.kind === 'library' ? (
          <div className="library-item drag-overlay">
            <Icon name={getBlockMeta(active.type).icon} />
            <span>{getBlockMeta(active.type).label}</span>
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
      {doc.blocks.map((block) => (
        <BlockListItem key={block.id} block={block} insertBefore={insertBefore === block.id} />
      ))}
      <div ref={setNodeRef} className={doc.blocks.length ? '' : 'empty'} style={doc.blocks.length ? { minHeight: 18 } : undefined}>
        {doc.blocks.length ? null : 'Drop blocks here or pick a template'}
      </div>
    </div>
  );
}
