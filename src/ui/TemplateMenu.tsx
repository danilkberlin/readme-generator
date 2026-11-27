import { useEffect, useRef, useState } from 'react';
import { TEMPLATES, type Template } from '../core/templates';
import { exitRaw } from '../state/raw';
import { useEditor } from '../state/store';
import { useExport } from './export/exportState';
import { burst } from './fx/confetti';
import { Icon } from './icons/Icon';

function applyTemplate(t: Template) {
  exitRaw();
  const { history, load, notify } = useEditor.getState();
  load(t.build(history.present.username));
  burst();
  if (t.nightly) useExport.getState().set({ includeWorkflow: true, cron: '0 3 * * *' });
  notify(t.nightly ? `“${t.name}” applied — the nightly GitHub Action is included in commit & bundle` : `Template “${t.name}” applied — undo with ⌘Z`);
}

export function TemplateMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // pointerdown also covers touch; only clicks outside the menu close it.
    const close = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        ref.current?.querySelector<HTMLButtonElement>('.template-trigger')?.focus();
      }
    };
    window.addEventListener('pointerdown', close);
    window.addEventListener('keydown', onKey);
    menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const moveFocus = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  };

  return (
    <div className="relative template-picker" ref={ref}>
      <button type="button" className="btn template-trigger" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="layers" /> <span className="template-trigger-label">Templates</span> <Icon name="chevronDown" size={14} className={open ? 'flip' : ''} />
      </button>
      {open && (
        <div className="menu template-menu" role="menu" aria-label="Templates" ref={menuRef} onKeyDown={moveFocus}>
          {TEMPLATES.map((t, i) => (
            <button
              style={{ '--i': i } as React.CSSProperties}
              key={t.id}
              type="button"
              role="menuitem"
              onClick={() => {
                applyTemplate(t);
                setOpen(false);
              }}
            >
              <span className="menu-icon">
                <Icon name={t.icon} size={17} />
              </span>
              <span className="menu-text">
                <span className="menu-title">
                  {t.name}
                  {t.nightly && <span className="menu-badge">nightly</span>}
                </span>
                <small>{t.description}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
