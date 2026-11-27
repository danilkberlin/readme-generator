import { getBlockMeta } from '../../core/blocks/definitions';
import type { Align, Column, Size } from '../../core/types';
import { useDoc, useEditor } from '../../state/store';
import { Icon, type IconName } from '../icons/Icon';
import { FieldControl } from '../fields/FieldControl';

const ALIGNS: { value: Align; label: string; icon: IconName }[] = [
  { value: 'left', label: 'Left', icon: 'alignLeft' },
  { value: 'center', label: 'Center', icon: 'alignCenter' },
  { value: 'right', label: 'Right', icon: 'alignRight' },
];
const SIZES: { value: Size; label: string }[] = [
  { value: 'sm', label: 'S' },
  { value: 'md', label: 'M' },
  { value: 'lg', label: 'L' },
];
const COLUMNS: { value: Column; label: string }[] = [
  { value: 'full', label: 'Full width' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
];

export function BlockSettings() {
  const doc = useDoc();
  const selectedId = useEditor((s) => s.selectedId);
  const { updateProps, updateBlock, select, removeBlock } = useEditor.getState();
  const block = doc.blocks.find((b) => b.id === selectedId);
  if (!block) return null;
  const meta = getBlockMeta(block.type);

  return (
    <aside className="panel right" aria-label="Block settings">
      <div className="panel-header">
        <Icon name={meta.icon} />
        <span>{meta.label}</span>
        <span className="spacer" />
        <button type="button" className="btn ghost sm danger" onClick={() => removeBlock(block.id)}>
          Delete
        </button>
        <button type="button" className="btn ghost icon" aria-label="Close settings" onClick={() => select(null)}>
          <Icon name="close" />
        </button>
      </div>
      <div className="panel-body">
        <div className="field">
          <span className="field-label">Alignment</span>
          <div className="segmented full">
            {ALIGNS.map((a) => (
              <button key={a.value} type="button" aria-pressed={block.align === a.value} onClick={() => updateBlock(block.id, { align: a.value })}>
                <Icon name={a.icon} size={16} /> {a.label}
              </button>
            ))}
          </div>
          {doc.style.layout === 'centered' && block.align === 'left' && <span className="help">Centered layout centers left-aligned blocks.</span>}
        </div>
        {meta.sizable && (
          <div className="field">
            <span className="field-label">Size</span>
            <div className="segmented full">
              {SIZES.map((s) => (
                <button key={s.value} type="button" aria-pressed={block.size === s.value} onClick={() => updateBlock(block.id, { size: s.value })}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {doc.style.layout === 'two-column' && (
          <div className="field">
            <span className="field-label">Column</span>
            <div className="segmented full">
              {COLUMNS.map((c) => (
                <button key={c.value} type="button" aria-pressed={block.column === c.value} onClick={() => updateBlock(block.id, { column: c.value })}>
                  {c.label}
                </button>
              ))}
            </div>
            <span className="help">Neighbouring left/right blocks are placed side by side.</span>
          </div>
        )}
        <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '14px 0' }} />
        {meta.fields.map((field) => (
          <FieldControl
            key={field.key}
            field={field}
            props={block.props}
            ctx={{ cardMode: doc.style.cardMode }}
            idPrefix={block.id}
            onChange={(key, value, coalesce) => updateProps(block.id, { [key]: value }, coalesce ? `${block.id}:${key}` : undefined)}
          />
        ))}
      </div>
    </aside>
  );
}
