import { useEffect, useMemo, useRef, useState } from 'react';
import { BLOCKS } from '../core/blocks/definitions';
import { TEMPLATES } from '../core/templates';
import { applyTheme, THEME_PRESETS } from '../core/themes';
import { navigate } from '../state/route';
import { getGenerated } from '../state/generated';
import { useLive } from '../state/live';
import { enterRaw, exitRaw } from '../state/raw';
import { useEditor } from '../state/store';
import { copyText } from './common/download';
import { useExport } from './export/exportState';
import { burst } from './fx/confetti';
import { fuzzyScore } from './fuzzy';
import { Icon, type IconName } from './icons/Icon';

interface Command {
  id: string;
  group: 'Actions' | 'Add block' | 'Templates' | 'Themes';
  label: string;
  icon: IconName | string;
  hint?: string;
  run: () => void;
}

function buildCommands(close: () => void): Command[] {
  const s = useEditor.getState;
  const act = (fn: () => void) => () => {
    fn();
    close();
  };
  return [
    { id: 'export', group: 'Actions', label: 'Export & publish', icon: 'rocket', hint: 'Commit, bundle, Action', run: act(() => useExport.getState().set({ open: true })) },
    {
      id: 'copy',
      group: 'Actions',
      label: 'Copy Markdown',
      icon: 'clipboard',
      run: act(async () => {
        await copyText(getGenerated(s().history.present, useLive.getState().data).markdown);
        s().notify('Markdown copied to clipboard');
        burst();
      }),
    },
    { id: 'undo', group: 'Actions', label: 'Undo', icon: 'undo', hint: '⌘Z', run: act(() => s().undo()) },
    { id: 'redo', group: 'Actions', label: 'Redo', icon: 'redo', hint: '⇧⌘Z', run: act(() => s().redo()) },
    { id: 'mode', group: 'Actions', label: 'Toggle Visual / Markdown', icon: 'code', run: act(() => (s().mode === 'raw' ? exitRaw() : enterRaw())) },
    { id: 'theme', group: 'Actions', label: 'Toggle light / dark viewer', icon: 'moon', run: act(() => s().setPreviewTheme(s().previewTheme === 'dark' ? 'light' : 'dark')) },
    { id: 'device', group: 'Actions', label: 'Toggle desktop / mobile', icon: 'phone', run: act(() => s().setPreviewDevice(s().previewDevice === 'mobile' ? 'desktop' : 'mobile')) },
    { id: 'refresh', group: 'Actions', label: 'Refresh live data', icon: 'refresh', run: act(() => void useLive.getState().refresh(true)) },
    { id: 'tab-blocks', group: 'Actions', label: 'Go to Blocks', icon: 'blocks', run: act(() => s().setLeftTab('blocks')) },
    { id: 'tab-style', group: 'Actions', label: 'Go to Style', icon: 'palette', run: act(() => s().setLeftTab('style')) },
    { id: 'tab-data', group: 'Actions', label: 'Go to Data & tokens', icon: 'database', run: act(() => s().setLeftTab('data')) },
    { id: 'docs', group: 'Actions', label: 'Open documentation', icon: 'book', hint: 'Guides and live reference', run: act(() => navigate('docs')) },
    ...BLOCKS.map(
      (b): Command => ({
        id: `add-${b.type}`,
        group: 'Add block',
        label: b.label,
        icon: b.icon,
        hint: b.description,
        run: act(() => {
          s().addBlock(b.type);
          s().setLeftTab('blocks');
        }),
      }),
    ),
    ...TEMPLATES.map(
      (t): Command => ({
        id: `tpl-${t.id}`,
        group: 'Templates',
        label: t.name,
        icon: t.icon,
        hint: t.description,
        run: act(() => {
          exitRaw();
          s().load(t.build(s().history.present.username));
          if (t.nightly) useExport.getState().set({ includeWorkflow: true, cron: '0 3 * * *' });
          s().notify(`Template “${t.name}” applied`);
          burst();
        }),
      }),
    ),
    ...THEME_PRESETS.map(
      (t): Command => ({
        id: `theme-${t.id}`,
        group: 'Themes',
        label: `${t.name} theme`,
        icon: 'palette',
        hint: t.description,
        run: act(() => s().updateStyle(applyTheme(s().history.present.style, t.id))),
      }),
    ),
  ];
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const commands = useMemo(() => buildCommands(onClose), [onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const scored = commands
      .map((c) => ({ c, score: Math.max(fuzzyScore(c.label, q), q && `${c.group} ${c.hint ?? ''}`.toLowerCase().includes(q) ? 40 : 0) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => (q ? b.score - a.score : 0))
      .slice(0, q ? 40 : 60);
    // Keep groups together, ordered by their best match.
    const order = [...new Set(scored.map((r) => r.c.group))];
    return order.flatMap((g) => scored.filter((r) => r.c.group === g).map((r) => r.c));
  }, [commands, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;
  let lastGroup = '';

  return (
    <div className="palette-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette glow-border" role="dialog" aria-modal="true" aria-label="Command palette">
        <label className="palette-search">
          <Icon name="search" size={18} />
          <input
            autoFocus
            value={query}
            placeholder="Search actions, blocks, templates, themes…"
            aria-label="Search commands"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                results[active]?.run();
              } else if (e.key === 'Escape') {
                onClose();
              }
            }}
          />
          <kbd>esc</kbd>
        </label>
        <div className="palette-list" ref={listRef} role="listbox">
          {results.length === 0 && (
            <div className="palette-empty">
              <Icon name="search" size={24} />
              Nothing matches “{query}”
            </div>
          )}
          {results.map((c, i) => {
            const header = c.group !== lastGroup ? c.group : null;
            lastGroup = c.group;
            return (
              <div key={c.id}>
                {header && <div className="palette-group">{header}</div>}
                <button
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  data-index={i}
                  className={`palette-item${i === active ? ' active' : ''}`}
                  onMouseMove={() => i !== active && setActive(i)}
                  onClick={() => c.run()}
                >
                  <span className="palette-icon">
                    <Icon name={c.icon} size={16} />
                  </span>
                  <span className="palette-label">{c.label}</span>
                  {c.hint && <span className="palette-hint">{c.hint}</span>}
                  {i === active && <Icon name="chevronRight" size={15} className="palette-enter" />}
                </button>
              </div>
            );
          })}
        </div>
        <div className="palette-foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> navigate
          </span>
          <span>
            <kbd>↵</kbd> run
          </span>
          <span>
            <kbd>⌘K</kbd> toggle
          </span>
        </div>
      </div>
    </div>
  );
}
