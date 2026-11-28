/** Everything that ends up in the profile repository. */
import { CONFIG_PATH, serializeConfig } from '../config';
import type { GenerateResult } from '../render/generate';
import type { ReadmeDoc } from '../types';

export interface RepoFile {
  path: string;
  content: string | Uint8Array;
}

export interface BuildOptions {
  includeAssets?: boolean;
  includeConfig?: boolean;
  /** Workflow YAML to add under .github/workflows/. */
  workflow?: string;
}

export const WORKFLOW_PATH = '.github/workflows/update-readme.yml';

export function buildRepoFiles(doc: ReadmeDoc, result: GenerateResult, opts: BuildOptions = {}): RepoFile[] {
  const files: RepoFile[] = [{ path: 'README.md', content: result.markdown }];
  if (opts.includeAssets !== false) files.push(...result.assets.map((a) => ({ path: a.path, content: a.content })));
  if (opts.includeConfig !== false) files.push({ path: CONFIG_PATH, content: serializeConfig(doc) });
  if (opts.workflow) files.push({ path: WORKFLOW_PATH, content: opts.workflow });
  return files;
}

/** A .zip with the README, its SVG assets, config and workflow — ready to drop into the repo. */
/** Zips the files; the zip library is loaded only when someone actually downloads a bundle. */
export async function zipFiles(files: RepoFile[]): Promise<Uint8Array> {
  const { zipSync, strToU8 } = await import('fflate');
  return zipSync(Object.fromEntries(files.map((f) => [f.path, typeof f.content === 'string' ? strToU8(f.content) : f.content])), { level: 6 });
}
