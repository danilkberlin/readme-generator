import type { Field, FieldContext } from '../../core/blocks/definitions';
import type { Block, BlockProps } from '../../core/types';
import { Icon } from '../icons/Icon';
import { FieldLabel } from '../common/FieldLabel';
import { TechPicker } from './TechPicker';
import { VisualPicker } from './VisualPicker';

interface Props {
  field: Field;
  props: BlockProps;
  ctx: FieldContext;
  onChange: (key: string, value: unknown, coalesce?: boolean) => void;
  idPrefix: string;
  /** The block being edited; enables rendered previews for visual select fields. */
  block?: Block;
}

export function FieldControl({ field, props, ctx, onChange, idPrefix, block }: Props) {
  if (field.showIf && !field.showIf(props, ctx)) return null;
  const id = `${idPrefix}-${field.key}`;
  const value = props[field.key];

  switch (field.kind) {
    case 'text':
      return (
        <div className="field">
          <FieldLabel htmlFor={id} label={field.label} help={field.help} />
          <input id={id} className="input" value={typeof value === 'string' ? value : ''} placeholder={field.placeholder} onChange={(e) => onChange(field.key, e.target.value, true)} />
        </div>
      );
    case 'textarea':
      return (
        <div className="field">
          <FieldLabel htmlFor={id} label={field.label} help={field.help} />
          <textarea
            id={id}
            className={`textarea${field.monospace ? ' mono' : ''}`}
            rows={field.rows ?? 4}
            value={typeof value === 'string' ? value : ''}
            placeholder={field.placeholder}
            onChange={(e) => onChange(field.key, e.target.value, true)}
            spellCheck={!field.monospace}
          />
        </div>
      );
    case 'number':
      return (
        <div className="field">
          <FieldLabel htmlFor={id} label={field.label} help={field.help} />
          <input
            id={id}
            type="number"
            className="input"
            min={field.min}
            max={field.max}
            step={field.step ?? 1}
            value={typeof value === 'number' ? value : ''}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (!Number.isFinite(n)) return;
              const clamped = Math.min(field.max ?? Infinity, Math.max(field.min ?? -Infinity, n));
              onChange(field.key, clamped, true);
            }}
          />
        </div>
      );
    case 'select':
      if (field.visual && block)
        return (
          <div className="field">
            <FieldLabel id={`${id}-label`} label={field.label} help={field.help} />
            <VisualPicker id={id} label={field.label} fieldKey={field.key} options={field.options} block={block} value={typeof value === 'string' ? value : ''} onChange={(v) => onChange(field.key, v)} />
          </div>
        );
      return (
        <div className="field">
          <FieldLabel htmlFor={id} label={field.label} help={field.help} />
          <select id={id} className="select" value={typeof value === 'string' ? value : ''} onChange={(e) => onChange(field.key, e.target.value)}>
            {field.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      );
    case 'toggle':
      return (
        <label className="switch" htmlFor={id}>
          <span>{field.label}</span>
          <input id={id} type="checkbox" checked={value === true} onChange={(e) => onChange(field.key, e.target.checked)} />
        </label>
      );
    case 'tech':
      return (
        <div className="field">
          <FieldLabel label={field.label} help={field.help} />
          <TechPicker value={Array.isArray(value) ? (value as string[]) : []} onChange={(next) => onChange(field.key, next)} />
        </div>
      );
    case 'list': {
      const items = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
      const setItems = (next: Record<string, unknown>[], coalesce = false) => onChange(field.key, next, coalesce);
      const move = (from: number, to: number) => {
        if (to < 0 || to >= items.length) return;
        const next = [...items];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        setItems(next);
      };
      return (
        <div className="field">
          <FieldLabel label={field.label} help={field.help} />
          {items.map((item, index) => (
            <div key={index} className="list-item">
              <div className="list-item-head">
                <span>
                  {field.itemLabel} {index + 1}
                </span>
                <span className="row">
                  <button type="button" className="btn ghost sm" aria-label="Move up" disabled={index === 0} onClick={() => move(index, index - 1)}>
                    <Icon name="chevronDown" size={14} style={{ transform: 'rotate(180deg)' }} />
                  </button>
                  <button type="button" className="btn ghost sm" aria-label="Move down" disabled={index === items.length - 1} onClick={() => move(index, index + 1)}>
                    <Icon name="chevronDown" size={14} />
                  </button>
                  <button type="button" className="btn ghost sm danger" aria-label={`Remove ${field.itemLabel}`} onClick={() => setItems(items.filter((_, i) => i !== index))}>
                    <Icon name="trash" size={14} />
                  </button>
                </span>
              </div>
              {field.itemFields.map((sub) => (
                <FieldControl
                  key={sub.key}
                  field={sub}
                  props={item}
                  ctx={ctx}
                  idPrefix={`${id}-${index}`}
                  onChange={(key, v, coalesce) => setItems(items.map((it, i) => (i === index ? { ...it, [key]: v } : it)), coalesce)}
                />
              ))}
            </div>
          ))}
          <button type="button" className="btn sm" onClick={() => setItems([...items, field.newItem()])}>
            <Icon name="plus" size={14} /> Add {field.itemLabel}
          </button>
        </div>
      );
    }
  }
}
