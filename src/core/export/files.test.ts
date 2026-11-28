import { unzipSync, strFromU8 } from 'fflate';
import { describe, expect, it } from 'vitest';
import { parseConfig } from '../config';
import { createBlock, createDoc } from '../document';
import { generate } from '../render/generate';
import { sampleLiveData } from '../sample';
import { buildRepoFiles, WORKFLOW_PATH, zipFiles } from './files';

describe('repo files', () => {
  const doc = createDoc('octocat', [createBlock('header'), createBlock('githubStats')]);
  const result = generate(doc, sampleLiveData('octocat'));

  it('contains README, SVG assets and a re-loadable config', () => {
    const files = buildRepoFiles(doc, result, { workflow: 'name: x' });
    const paths = files.map((f) => f.path);
    expect(paths[0]).toBe('README.md');
    expect(paths).toContain('.readme/config.json');
    expect(paths).toContain(WORKFLOW_PATH);
    expect(paths.filter((p) => p.endsWith('.svg')).length).toBeGreaterThanOrEqual(2);
    const config = files.find((f) => f.path === '.readme/config.json')!;
    expect(parseConfig(String(config.content)).blocks).toHaveLength(2);
  });

  it('can skip assets and config', () => {
    const files = buildRepoFiles(doc, result, { includeAssets: false, includeConfig: false });
    expect(files.map((f) => f.path)).toEqual(['README.md']);
  });

  it('zips all files', async () => {
    const files = buildRepoFiles(doc, result);
    const unzipped = unzipSync(await zipFiles(files));
    expect(Object.keys(unzipped).sort()).toEqual(files.map((f) => f.path).sort());
    expect(strFromU8(unzipped['README.md'])).toBe(result.markdown);
  });
});
