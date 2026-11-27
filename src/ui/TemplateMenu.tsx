import { useEffect, useRef, useState } from 'react';
import { TEMPLATES } from '../core/templates';
import { exitRaw } from '../state/raw';
import { useEditor } from '../state/store';
import { Icon } from './icons/Icon';
import { burst } from './fx/confetti';
import { useExport } from './export/exportState';

export function TemplateMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="layers" /> Templates <Icon name="chevronDown" size={14} />
      </button>
      {open && (
        <div className="menu template-menu" role="menu" style={{ left: 0, right: 'auto' }}>
          {TEMPLATES.map((t, i) => (
            <button
              style={{ '--i': i } as React.CSSProperties}
              key={t.id}
              type="button"
              role="menuitem"
              onClick={() => {
                exitRaw();
                const { history, load, notify } = useEditor.getState();
                load(t.build(history.present.username));
                burst();
                if (t.nightly) useExport.getState().set({ includeWorkflow: true, cron: '0 3 * * *' });
                notify(t.nightly ? `“${t.name}” applied — the nightly GitHub Action is included in commit & bundle` : `Template “${t.name}” applied — undo with ⌘Z`);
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
