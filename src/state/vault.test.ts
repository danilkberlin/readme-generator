import { describe, expect, it } from 'vitest';
import { decryptTokens, encryptTokens } from './vault';

describe('vault', () => {
  it('encrypts tokens so they are not readable without the passphrase', async () => {
    const payload = await encryptTokens({ github: 'ghp_secret123', lastfm: '' }, 'correct horse');
    expect(payload).not.toContain('ghp_secret123');
    expect(await decryptTokens(payload, 'correct horse')).toEqual({ github: 'ghp_secret123' });
    await expect(decryptTokens(payload, 'wrong')).rejects.toThrow(/Wrong passphrase/);
  });
});
