import { describe, expect, it } from 'vitest';
import { docsHref, parseDocsLocation, parseRoute } from './route';

describe('parseRoute', () => {
  it('maps hashes to routes', () => {
    expect(parseRoute('')).toBe('home');
    expect(parseRoute('#/')).toBe('home');
    expect(parseRoute('#/editor')).toBe('editor');
    expect(parseRoute('#editor')).toBe('editor');
    expect(parseRoute('#/templates')).toBe('home');
    expect(parseRoute('#/docs')).toBe('docs');
    expect(parseRoute('#/docs/live-data/how-tokens-are-stored')).toBe('docs');
    expect(parseRoute('#/docsy')).toBe('home');
  });
});

describe('docs locations', () => {
  it('reads the page and heading from the hash', () => {
    expect(parseDocsLocation('#/docs')).toEqual({ page: undefined, heading: undefined });
    expect(parseDocsLocation('#/docs/publishing')).toEqual({ page: 'publishing', heading: undefined });
    expect(parseDocsLocation('#/docs/live-data/how-tokens-are-stored')).toEqual({ page: 'live-data', heading: 'how-tokens-are-stored' });
  });

  it('builds hashes', () => {
    expect(docsHref()).toBe('#/docs');
    expect(docsHref('cli-and-config')).toBe('#/docs/cli-and-config');
    expect(docsHref('cli-and-config', 'usage')).toBe('#/docs/cli-and-config/usage');
  });
});
