import { mkdtemp, readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { serializeConfig } from '../core/config';
import { createBlock, createDoc } from '../core/document';
import { build, safeJoin } from './build';

const user = { login: 'octo', name: 'Octo', bio: '', avatar_url: 'https://a', html_url: 'https://github.com/octo', blog: '', twitter_username: null, company: null, location: null, followers: 1, following: 0, public_repos: 1, created_at: '' };

afterEach(() => vi.unstubAllGlobals());

describe('cli build', () => {
  it('writes README and assets, removes stale SVGs', async () => {
    vi.stubGlobal('fetch', async (url: string) => {
      const body = String(url).includes('/repos') ? [] : String(url).includes('/search') ? { total_count: 0 } : user;
      return new Response(JSON.stringify(body), { status: 200 });
    });
    const dir = await mkdtemp(join(tmpdir(), 'rg-'));
    const doc = createDoc('octo', [createBlock('githubStats'), createBlock('markdown', { content: 'Hi' })]);
    await writeFile(join(dir, 'config.json'), serializeConfig(doc));
    await mkdir(join(dir, 'assets/readme'), { recursive: true });
    await writeFile(join(dir, 'assets/readme/old.svg'), '<svg/>');

    const summary = await build({ config: join(dir, 'config.json'), out: dir, env: {}, log: () => {} });
    expect(summary.written).toContain('README.md');
    expect(summary.removed).toEqual(['assets/readme/old.svg']);
    expect(await readFile(join(dir, 'README.md'), 'utf8')).toContain('Hi');
    const assets = await readdir(join(dir, 'assets/readme'));
    expect(assets.every((a) => a.startsWith('stats-'))).toBe(true);
  });

  it('refuses to publish sample data when GitHub fails', async () => {
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 500 }));
    const dir = await mkdtemp(join(tmpdir(), 'rg-'));
    await writeFile(join(dir, 'config.json'), serializeConfig(createDoc('octo', [createBlock('githubStats')])));
    await expect(build({ config: join(dir, 'config.json'), out: dir, env: {}, log: () => {} })).rejects.toThrow(/sample data/);
  });

  it('blocks path traversal', () => {
    expect(() => safeJoin('/tmp/out', '../etc/passwd')).toThrow();
    expect(safeJoin('/tmp/out', 'assets/a.svg')).toBe('/tmp/out/assets/a.svg');
  });
});
