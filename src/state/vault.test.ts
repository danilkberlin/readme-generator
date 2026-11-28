import { describe, expect, it } from 'vitest';
import { decryptTokens, encryptTokens, persistTokens } from './vault';

describe('vault', () => {
  it('encrypts tokens so they are not readable without the passphrase', async () => {
    const payload = await encryptTokens({ github: 'ghp_secret123', lastfm: '' }, 'correct horse');
    expect(payload).not.toContain('ghp_secret123');
    expect(await decryptTokens(payload, 'correct horse')).toEqual({ github: 'ghp_secret123' });
    await expect(decryptTokens(payload, 'wrong')).rejects.toThrow(/Wrong passphrase/);
  });

  it('uses 600k PBKDF2 iterations for new vaults and still opens version 1 vaults', async () => {
    const payload = JSON.parse(await encryptTokens({ github: 'ghp_x' }, 'correct horse battery'));
    expect(payload).toMatchObject({ v: 2, it: 600_000 });

    // A version 1 vault (250k iterations), built with the same primitives.
    const enc = new TextEncoder();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const material = await crypto.subtle.importKey('raw', enc.encode('old passphrase'), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250_000, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify({ github: 'ghp_old' })));
    const b64 = (b: ArrayBuffer | Uint8Array) => Buffer.from(b instanceof Uint8Array ? b : new Uint8Array(b)).toString('base64');
    const v1 = JSON.stringify({ v: 1, salt: b64(salt), iv: b64(iv), data: b64(data) });
    expect(await decryptTokens(v1, 'old passphrase')).toEqual({ github: 'ghp_old' });
  });

  it('refuses short passphrases for new vaults', async () => {
    await expect(persistTokens({ github: 'ghp_x' }, 'encrypted', 'short')).rejects.toThrow(/at least 10 characters/);
  });
});
