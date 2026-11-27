import { describe, expect, it } from 'vitest';
import { commitToRepo } from './commit';

type Call = { method: string; path: string; body?: Record<string, unknown> };

function fakeGitHub(routes: Record<string, (body?: Record<string, unknown>) => [number, unknown]>) {
  const calls: Call[] = [];
  const fetchImpl = (async (url: string, init?: RequestInit) => {
    const path = String(url).replace('https://api.github.com', '');
    const method = init?.method ?? 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, path, body });
    const handler = routes[`${method} ${path}`];
    if (!handler) return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
    const [status, json] = handler(body);
    return new Response(JSON.stringify(json), { status });
  }) as typeof fetch;
  return { calls, fetchImpl };
}

const files = [
  { path: 'README.md', content: '# Hi' },
  { path: 'assets/readme/stats.svg', content: '<svg/>' },
];

describe('commitToRepo', () => {
  it('creates one commit with all files and prunes stale assets', async () => {
    const gh = fakeGitHub({
      'GET /repos/octo/octo': () => [200, { default_branch: 'main', html_url: 'https://github.com/octo/octo' }],
      'GET /repos/octo/octo/git/ref/heads/main': () => [200, { object: { sha: 'c1' } }],
      'GET /repos/octo/octo/git/commits/c1': () => [200, { tree: { sha: 't1' } }],
      'GET /repos/octo/octo/git/trees/t1?recursive=1': () => [200, { tree: [{ path: 'assets/readme/old.svg', type: 'blob' }, { path: 'assets/readme/stats.svg', type: 'blob' }, { path: 'other.svg', type: 'blob' }] }],
      'POST /repos/octo/octo/git/trees': () => [201, { sha: 't2' }],
      'POST /repos/octo/octo/git/commits': () => [201, { sha: 'c2', html_url: 'https://github.com/octo/octo/commit/c2' }],
      'PATCH /repos/octo/octo/git/refs/heads/main': () => [200, {}],
    });
    const result = await commitToRepo({ token: 't', owner: 'octo', repo: 'octo', files, message: 'docs: update', pruneDir: 'assets/readme', fetchImpl: gh.fetchImpl });
    expect(result).toMatchObject({ status: 'committed', sha: 'c2', branch: 'main' });
    const tree = gh.calls.find((c) => c.path === '/repos/octo/octo/git/trees')!.body!.tree as { path: string; sha?: null }[];
    expect(tree.map((e) => e.path)).toEqual(['README.md', 'assets/readme/stats.svg', 'assets/readme/old.svg']);
    expect(tree[2].sha).toBeNull();
    expect(gh.calls.find((c) => c.method === 'POST' && c.path.endsWith('/git/commits'))!.body).toMatchObject({ parents: ['c1'], tree: 't2' });
  });

  it('reports unchanged when the tree is identical', async () => {
    const gh = fakeGitHub({
      'GET /repos/octo/octo': () => [200, { default_branch: 'main', html_url: 'u' }],
      'GET /repos/octo/octo/git/ref/heads/main': () => [200, { object: { sha: 'c1' } }],
      'GET /repos/octo/octo/git/commits/c1': () => [200, { tree: { sha: 't1' } }],
      'POST /repos/octo/octo/git/trees': () => [201, { sha: 't1' }],
    });
    const result = await commitToRepo({ token: 't', owner: 'octo', repo: 'octo', files, message: 'm', fetchImpl: gh.fetchImpl });
    expect(result.status).toBe('unchanged');
    expect(gh.calls.some((c) => c.method === 'PATCH')).toBe(false);
  });

  it('creates a missing profile repo and handles the empty-repo case', async () => {
    const gh = fakeGitHub({
      'POST /user/repos': () => [201, { default_branch: 'main', html_url: 'https://github.com/octo/octo' }],
      'GET /repos/octo/octo/git/ref/heads/main': () => [409, { message: 'Git Repository is empty.' }],
      'PUT /repos/octo/octo/contents/README.md': () => [201, { commit: { sha: 'c0' } }],
      'GET /repos/octo/octo/git/commits/c0': () => [200, { tree: { sha: 't0' } }],
      'POST /repos/octo/octo/git/trees': () => [201, { sha: 't1' }],
      'POST /repos/octo/octo/git/commits': () => [201, { sha: 'c1', html_url: 'x' }],
      'PATCH /repos/octo/octo/git/refs/heads/main': () => [200, {}],
    });
    const result = await commitToRepo({ token: 't', owner: 'octo', repo: 'octo', files, message: 'm', createIfMissing: true, fetchImpl: gh.fetchImpl });
    expect(result).toMatchObject({ status: 'committed', createdRepo: true });
  });

  it('explains missing repositories', async () => {
    const gh = fakeGitHub({});
    await expect(commitToRepo({ token: 't', owner: 'octo', repo: 'octo', files, message: 'm', fetchImpl: gh.fetchImpl })).rejects.toThrow(/not found/);
  });
});

describe('commitToRepo with binary assets', () => {
  it('uploads GIFs as base64 blobs and references them by sha', async () => {
    let blobBody: Record<string, unknown> | undefined;
    const gh = fakeGitHub({
      'GET /repos/octo/octo': () => [200, { default_branch: 'main', html_url: 'u' }],
      'GET /repos/octo/octo/git/ref/heads/main': () => [200, { object: { sha: 'c1' } }],
      'GET /repos/octo/octo/git/commits/c1': () => [200, { tree: { sha: 't1' } }],
      'POST /repos/octo/octo/git/blobs': (body) => {
        blobBody = body;
        return [201, { sha: 'b1' }];
      },
      'POST /repos/octo/octo/git/trees': () => [201, { sha: 't2' }],
      'POST /repos/octo/octo/git/commits': () => [201, { sha: 'c2', html_url: 'x' }],
      'PATCH /repos/octo/octo/git/refs/heads/main': () => [200, {}],
    });
    const gif = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
    await commitToRepo({ token: 't', owner: 'octo', repo: 'octo', files: [{ path: 'README.md', content: '# Hi' }, { path: 'assets/readme/snake.gif', content: gif }], message: 'm', fetchImpl: gh.fetchImpl });
    expect(blobBody).toEqual({ content: 'R0lGODlh', encoding: 'base64' });
    const tree = gh.calls.find((c) => c.path === '/repos/octo/octo/git/trees')!.body!.tree as { path: string; sha?: string; content?: string }[];
    expect(tree.find((e) => e.path.endsWith('.gif'))).toMatchObject({ sha: 'b1' });
    expect(tree.find((e) => e.path === 'README.md')).toMatchObject({ content: '# Hi' });
  });
});
