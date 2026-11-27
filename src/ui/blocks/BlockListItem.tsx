import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { HTMLAttributes, Ref } from 'react';
import { getBlockMeta } from '../../core/blocks/definitions';
import type { Block } from '../../core/types';
import { Icon } from '../icons/Icon';
import { useEditor } from '../../state/store';

export function blockSummary(block: Block): string {
  const p = block.props;
  const pick = (...keys: string[]) => {
    for (const key of keys) {
      const value = p[key];
      if (typeof value === 'string' && value.trim()) return value.trim();
    }
    return '';
  };
  if (block.type === 'techStack' && Array.isArray(p.items)) return `${p.items.length} technologies`;
  if (block.type === 'markdown') return pick('content').split('\n')[0].slice(0, 60) || 'Empty';
  return pick('title', 'name', 'subtitle', 'text', 'label', 'url', 'cardTitle') || getBlockMeta(block.type).description;
}

interface RowProps extends HTMLAttributes<HTMLDivElement> {
  block: Block;
  index?: number;
  handleProps?: HTMLAttributes<HTMLButtonElement>;
  rowRef?: Ref<HTMLDivElement>;
}

export function BlockRow({ block, index = 0, handleProps, rowRef, className = '', style, ...rest }: RowProps) {
  const meta = getBlockMeta(block.type);
  const selectedId = useEditor((s) => s.selectedId);
  const { select, removeBlock, duplicateBlock, updateBlock } = useEditor.getState();
  return (
    <div
      ref={rowRef}
      className={`block-item cat-${meta.category}${selectedId === block.id ? ' selected glow-border' : ''}${block.hidden ? ' hidden-block' : ''} ${className}`}
      style={{ '--i': index, ...style } as React.CSSProperties}
      onClick={() => select(block.id)}
      {...rest}
    >
      <button type="button" className="drag-handle" aria-label={`Reorder ${meta.label}`} {...handleProps}>
        <Icon name="grip" size={16} />
      </button>
      <span className="tile-icon" aria-hidden>
        <Icon name={meta.icon} size={16} />
      </span>
      <div className="meta">
        <strong>{meta.label}</strong>
        <small>{blockSummary(block)}</small>
      </div>
      <div className="actions" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="btn ghost icon sm"
          data-tip={block.hidden ? 'Show' : 'Hide'}
          aria-label={block.hidden ? 'Show block' : 'Hide block'}
          onClick={() => updateBlock(block.id, { hidden: !block.hidden })}
        >
          <Icon name={block.hidden ? 'eyeOff' : 'eye'} size={16} />
        </button>
        <button type="button" className="btn ghost icon sm" data-tip="Duplicate" aria-label="Duplicate block" onClick={() => duplicateBlock(block.id)}>
          <Icon name="copy" size={16} />
        </button>
        <button type="button" className="btn ghost icon sm danger" data-tip="Remove" aria-label="Remove block" onClick={() => removeBlock(block.id)}>
          <Icon name="trash" size={16} />
        </button>
      </div>
    </div>
  );
}

export function BlockListItem({ block, index, insertBefore }: { block: Block; index: number; insertBefore: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  return (
    <BlockRow
      block={block}
      index={index}
      rowRef={setNodeRef}
      className={`${isDragging ? 'dragging' : ''}${insertBefore ? ' insert-before' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      handleProps={{ ...attributes, ...listeners }}
    />
  );
}
