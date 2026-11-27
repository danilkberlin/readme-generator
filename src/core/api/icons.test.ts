import { describe, expect, it } from 'vitest';
import { extractPath, isSafePath } from './icons';

describe('icons', () => {
  it('extracts simple-icons path data', () => {
    expect(extractPath('<svg role="img" viewBox="0 0 24 24"><title>X</title><path d="M0 0h24v24H0z"/></svg>')).toBe('M0 0h24v24H0z');
  });

  it('rejects anything that is not path data', () => {
    expect(isSafePath('M0 0"/><script>alert(1)</script>')).toBe(false);
    expect(extractPath('<path d="M0 0 url(javascript:x)"/>')).toBeUndefined();
  });
});
