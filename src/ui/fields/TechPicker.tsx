import { useMemo, useState } from 'react';
import { getTech, TECH } from '../../core/render/catalog';

export function TechPicker({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return TECH.filter((t) => !value.includes(t.id) && (t.label.toLowerCase().includes(q) || t.id.includes(q))).slice(0, 8);
  }, [query, value]);

  const add = (id: string) => {
    const clean = id.trim();
    if (!clean || value.includes(clean)) return;
    onChange([...value, clean]);
    setQuery('');
    setActive(0);
  };

  return (
    <div>
      <div className="chips">
        {value.map((id) => {
          const tech = getTech(id);
          return (
            <span key={id} className="chip">
              <span className="swatch-dot" style={{ background: `#${tech.color}` }} />
              {tech.label}
              <button type="button" aria-label={`Remove ${tech.label}`} onClick={() => onChange(value.filter((x) => x !== id))}>
                ×
              </button>
            </span>
          );
        })}
      </div>
      <input
        className="input"
        placeholder="Search: react, docker, rust… (Enter adds custom)"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, matches.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === 'Enter') {
            e.preventDefault();
            add(matches[active]?.id ?? query);
          }
        }}
        aria-label="Add technology"
      />
      {matches.length > 0 && (
        <div className="suggestions" role="listbox">
          {matches.map((tech, i) => (
            <button key={tech.id} type="button" role="option" aria-selected={i === active} className={i === active ? 'active' : ''} onClick={() => add(tech.id)}>
              <span className="swatch-dot" style={{ background: `#${tech.color}` }} />
              {tech.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
