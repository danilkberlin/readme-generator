/**
 * Commits files to a repository in a single commit using the Git Data API.
 * Works for empty repositories and can create the `<user>/<user>` profile repo.
 */
import { GITHUB_API } from '../api/github';
import type { RepoFile } from '../export/files';

export interface CommitOptions {
  token: string;
  owner: string;
  repo: string;
  files: RepoFile[];
  message: string;
  /** Delete files under this folder that are not part of `files` (stale SVG assets). */
  pruneDir?: string;
  /** Create the repository (for the token owner) if it does not exist. */
  createIfMissing?: boolean;
  fetchImpl?: typeof fetch;
}

export interface CommitResult {
  status: 'committed' | 'unchanged';
  branch: string;
  sha?: string;
  url: string;
  createdRepo: boolean;
}

class GitHubApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

const b64 = (data: string | Uint8Array) => {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};

export async function commitToRepo(o: CommitOptions): Promise<CommitResult> {
  const f = o.fetchImpl ?? fetch;
  const api = async <T>(method: string, path: string, body?: unknown): Promise<T> => {
    const res = await f(`${GITHUB_API}${path}`, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${o.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      let message = `HTTP ${res.status}`;
      try {
        message = ((await res.json()) as { message?: string }).message ?? message;
      } catch {
        /* ignore */
      }
      throw new GitHubApiError(message, res.status);
    }
    return (res.status === 204 ? undefined : await res.json()) as T;
  };

  const repoPath = `/repos/${encodeURIComponent(o.owner)}/${encodeURIComponent(o.repo)}`;
  let createdRepo = false;
  let repoInfo: { default_branch: string; html_url: string };
  try {
    repoInfo = await api('GET', repoPath);
  } catch (error) {
    if (!(error instanceof GitHubApiError) || error.status !== 404 || !o.createIfMissing) {
      throw error instanceof GitHubApiError && error.status === 404
        ? new Error(`Repository ${o.owner}/${o.repo} not found (or the token cannot see it)`)
        : error;
    }
    repoInfo = await api('POST', '/user/repos', {
      name: o.repo,
      description: 'My GitHub profile README',
      auto_init: true,
      private: false,
    });
    createdRepo = true;
  }
  const branch = repoInfo.default_branch || 'main';

  let headSha: string;
  try {
    headSha = (await api<{ object: { sha: string } }>('GET', `${repoPath}/git/ref/heads/${encodeURIComponent(branch)}`)).object.sha;
  } catch (error) {
    // Empty repository: the Git Data API needs at least one commit, so create README via the Contents API.
    if (!(error instanceof GitHubApiError) || (error.status !== 409 && error.status !== 404)) throw error;
    const readme = o.files.find((file) => file.path === 'README.md');
    const created = await api<{ commit: { sha: string } }>('PUT', `${repoPath}/contents/README.md`, {
      message: o.message,
      content: b64(readme?.content ?? '# Hello\n'),
      branch,
    });
    headSha = created.commit.sha;
  }

  const head = await api<{ tree: { sha: string } }>('GET', `${repoPath}/git/commits/${headSha}`);
  // Text goes inline in the tree; binary files (GIFs) are uploaded as base64 blobs first.
  const entries: { path: string; mode: '100644'; type: 'blob'; content?: string; sha?: string | null }[] = await Promise.all(
    o.files.map(async (file) => {
      if (typeof file.content === 'string') return { path: file.path, mode: '100644' as const, type: 'blob' as const, content: file.content };
      const blob = await api<{ sha: string }>('POST', `${repoPath}/git/blobs`, { content: b64(file.content), encoding: 'base64' });
      return { path: file.path, mode: '100644' as const, type: 'blob' as const, sha: blob.sha };
    }),
  );

  if (o.pruneDir) {
    const prefix = `${o.pruneDir.replace(/\/+$/, '')}/`;
    const keep = new Set(o.files.map((file) => file.path));
    const tree = await api<{ tree: { path: string; type: string }[] }>('GET', `${repoPath}/git/trees/${head.tree.sha}?recursive=1`);
    for (const item of tree.tree) {
      if (item.type === 'blob' && item.path.startsWith(prefix) && /\.(svg|gif)$/.test(item.path) && !keep.has(item.path)) {
        entries.push({ path: item.path, mode: '100644', type: 'blob', sha: null });
      }
    }
  }

  const newTree = await api<{ sha: string }>('POST', `${repoPath}/git/trees`, { base_tree: head.tree.sha, tree: entries });
  if (newTree.sha === head.tree.sha) {
    return { status: 'unchanged', branch, url: repoInfo.html_url, createdRepo };
  }
  const commit = await api<{ sha: string; html_url: string }>('POST', `${repoPath}/git/commits`, {
    message: o.message,
    tree: newTree.sha,
    parents: [headSha],
  });
  try {
    await api('PATCH', `${repoPath}/git/refs/heads/${encodeURIComponent(branch)}`, { sha: commit.sha });
  } catch (error) {
    if (error instanceof GitHubApiError && /workflow/i.test(error.message)) {
      throw new Error('The token needs the "workflow" scope (classic) or "Workflows: write" (fine-grained) to add GitHub Actions files.');
    }
    throw error;
  }
  return { status: 'committed', branch, sha: commit.sha, url: commit.html_url, createdRepo };
}
