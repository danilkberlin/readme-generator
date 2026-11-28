import { getBlockMeta } from '../../core/blocks/definitions';
import type { Align, Column, Size } from '../../core/types';
import { useDoc, useEditor } from '../../state/store';
import { FieldLabel } from '../common/FieldLabel';
import { Segmented, type SegmentOption } from '../common/Segmented';
import { FieldControl } from '../fields/FieldControl';
import { Icon } from '../icons/Icon';

const ALIGNS: SegmentOption<Align>[] = [
  { value: 'left', label: 'Align left', icon: 'alignLeft', iconOnly: true },
  { value: 'center', label: 'Center', icon: 'alignCenter', iconOnly: true },
  { value: 'right', label: 'Align right', icon: 'alignRight', iconOnly: true },
];
const SIZES: SegmentOption<Size>[] = [
  { value: 'sm', label: 'S' },
  { value: 'md', label: 'M' },
  { value: 'lg', label: 'L' },
];
const COLUMNS: SegmentOption<Column>[] = [
  { value: 'full', label: 'Full width', icon: 'fullWidth', iconOnly: true },
  { value: 'left', label: 'Left column', icon: 'alignLeft', iconOnly: true },
  { value: 'right', label: 'Right column', icon: 'alignRight', iconOnly: true },
];

export function BlockSettings() {
  const doc = useDoc();
  const selectedId = useEditor((s) => s.selectedId);
  const { updateProps, updateBlock, select, removeBlock } = useEditor.getState();
  const block = doc.blocks.find((b) => b.id === selectedId);
  if (!block) return null;
  const meta = getBlockMeta(block.type);

  return (
    <aside className={`panel right settings-panel cat-${meta.category}`} aria-label="Block settings" key={block.id}>
      <div className="panel-header settings-head">
        <span className="tile-icon">
          <Icon name={meta.icon} size={17} />
        </span>
        <div className="settings-title">
          <strong>{meta.label}</strong>
          <span>{meta.category}</span>
        </div>
        <span className="spacer" />
        <button type="button" className="btn ghost icon danger" data-tip="Delete block" aria-label="Delete block" onClick={() => removeBlock(block.id)}>
          <Icon name="trash" size={16} />
        </button>
        <button type="button" className="btn ghost icon" data-tip="Close" aria-label="Close settings" onClick={() => select(null)}>
          <Icon name="close" />
        </button>
      </div>
      <div className="panel-body">
        <div className="layout-row">
          <div className="field">
            <FieldLabel label="Align" help={doc.style.layout === 'centered' ? 'Centered layout centers left-aligned blocks' : undefined} />
            <Segmented label="Alignment" size="sm" value={block.align} options={ALIGNS} onChange={(align) => updateBlock(block.id, { align })} />
          </div>
          {meta.sizable && (
            <div className="field">
              <FieldLabel label="Size" />
              <Segmented label="Size" size="sm" value={block.size} options={SIZES} onChange={(size) => updateBlock(block.id, { size })} />
            </div>
          )}
          {doc.style.layout === 'two-column' && (
            <div className="field">
              <FieldLabel label="Column" help="Neighbouring left/right blocks sit side by side" />
              <Segmented label="Column" size="sm" value={block.column} options={COLUMNS} onChange={(column) => updateBlock(block.id, { column })} />
            </div>
          )}
        </div>
        <div className="divider-glow" />
        {meta.fields.map((field) => (
          <FieldControl
            key={field.key}
            field={field}
            props={block.props}
            ctx={{ cardMode: doc.style.cardMode }}
            idPrefix={block.id}
            block={block}
            onChange={(key, value, coalesce) => updateProps(block.id, { [key]: value }, coalesce ? `${block.id}:${key}` : undefined)}
          />
        ))}
      </div>
    </aside>
  );
}
