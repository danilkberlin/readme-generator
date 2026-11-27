/** `{{path.to[0].field}}` interpolation used by the Custom API block. */

export function getPath(data: unknown, path: string): unknown {
  const keys = path
    .trim()
    .replace(/^\$\.?/, '')
    .replace(/\[(\w+)\]/g, '.$1')
    .split('.')
    .filter(Boolean);
  let current: unknown = data;
  for (const key of keys) {
    if (current === null || current === undefined) return undefined;
    if (typeof current !== 'object') return undefined;
    if (!Object.prototype.hasOwnProperty.call(current, key)) return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

function format(value: unknown, filter?: string): string {
  if (value === undefined || value === null) return '—';
  if (filter === 'number' && typeof value === 'number') return value.toLocaleString('en-US');
  if (filter === 'date' && typeof value === 'string') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? value : d.toISOString().slice(0, 10);
  }
  if (filter === 'upper') return String(value).toUpperCase();
  if (filter === 'lower') return String(value).toLowerCase();
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

/** Supports filters: `{{count|number}}`, `{{created_at|date}}`, `|upper`, `|lower`. */
export function renderTemplate(template: string, data: unknown): string {
  return template.replace(/\{\{\s*([^}|]+?)\s*(?:\|\s*(\w+)\s*)?\}\}/g, (_, path: string, filter?: string) =>
    format(getPath(data, path), filter),
  );
}

/** Lists placeholder paths used in a template (for UI hints). */
export const templatePaths = (template: string) =>
  [...template.matchAll(/\{\{\s*([^}|]+?)\s*(?:\|\s*\w+\s*)?\}\}/g)].map((m) => m[1]);
