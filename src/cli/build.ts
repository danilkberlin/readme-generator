/** Node build: config → live data → README.md + SVG assets on disk. */
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { MemoryCache } from '../core/api/cache';
import { parseConfig } from '../core/config';
import { fetchLiveData } from '../core/live';
import { generate } from '../core/render/generate';
import type { Tokens } from '../core/types';

export interface BuildArgs {
  config: string;
  out: string;
  dryRun?: boolean;
  allowSample?: boolean;
  env?: Record<string, string | undefined>;
  log?: (line: string) => void;
}

export interface BuildSummary {
  written: string[];
  removed: string[];
  warnings: string[];
}

/** Resolves `path` inside `root`, refusing anything that escapes it. */
export function safeJoin(root: string, path: string): string {
  const full = resolve(root, path);
  const rel = relative(resolve(root), full);
  if (rel.startsWith('..') || rel.includes(`..${sep}`) || resolve(full) === resolve(root)) throw new Error(`Refusing to write outside the output folder: ${path}`);
  return full;
}

export async function build(args: BuildArgs): Promise<BuildSummary> {
  const log = args.log ?? console.log;
  const env = args.env ?? process.env;
  const doc = parseConfig(await readFile(args.config, 'utf8'));
  if (!doc.username) throw new Error('Config has no "username"');

  const tokens: Tokens = {
    github: env.GITHUB_TOKEN || env.GH_TOKEN || undefined,
    wakatime: env.WAKATIME_API_KEY || undefined,
    lastfm: env.LASTFM_API_KEY || undefined,
  };
  log(`Fetching data for @${doc.username} (${tokens.github ? 'token' : 'public API'})…`);
  const live = await fetchLiveData(doc, tokens, { cache: new MemoryCache(), env: 'node' });
  for (const w of live.errors) log(`  ⚠ ${w}`);
  if (live.source === 'sample' && !args.allowSample) {
    throw new Error('GitHub data could not be loaded; refusing to publish sample data. Use --allow-sample to override.');
  }

  const result = generate(doc, live);
  const files = [{ path: 'README.md', content: result.markdown }, ...result.assets];
  const written: string[] = [];
  for (const file of files) {
    const target = safeJoin(args.out, file.path);
    written.push(file.path);
    if (args.dryRun) continue;
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, file.content, 'utf8');
  }

  // Remove SVGs in the assets folder that the README no longer references.
  const removed: string[] = [];
  const assetsDir = safeJoin(args.out, doc.assetsDir);
  try {
    const keep = new Set(result.assets.map((a) => a.path));
    for (const name of await readdir(assetsDir)) {
      const path = `${doc.assetsDir}/${name}`;
      if (name.endsWith('.svg') && !keep.has(path)) {
        removed.push(path);
        if (!args.dryRun) await rm(join(assetsDir, name));
      }
    }
  } catch {
    /* assets folder does not exist yet */
  }

  log(`${args.dryRun ? 'Would write' : 'Wrote'} ${written.length} file(s)${removed.length ? `, removed ${removed.length} stale asset(s)` : ''}.`);
  return { written, removed, warnings: live.errors };
}
