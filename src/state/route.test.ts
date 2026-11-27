import { describe, expect, it } from 'vitest';
import { parseRoute } from './route';

describe('parseRoute', () => {
  it('maps hashes to routes', () => {
    expect(parseRoute('')).toBe('home');
    expect(parseRoute('#/')).toBe('home');
    expect(parseRoute('#/editor')).toBe('editor');
    expect(parseRoute('#editor')).toBe('editor');
    expect(parseRoute('#/templates')).toBe('home');
  });
});
