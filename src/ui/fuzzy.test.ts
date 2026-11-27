import { describe, expect, it } from 'vitest';
import { fuzzyScore } from './fuzzy';

describe('fuzzyScore', () => {
  it('ranks substring matches above scattered ones', () => {
    expect(fuzzyScore('Export & publish', 'export')).toBeGreaterThan(fuzzyScore('Toggle Visual / Markdown', 'export'));
    expect(fuzzyScore('Contribution graph', 'cgr')).toBeGreaterThan(0);
    expect(fuzzyScore('Trophies', 'xyz')).toBe(0);
    expect(fuzzyScore('Anything', '')).toBe(1);
  });
});
