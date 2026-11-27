import { generate, type GenerateResult } from '../core/render/generate';
import type { LiveData, ReadmeDoc } from '../core/types';
import { useLive } from './live';
import { useDoc } from './store';

let cache: { doc: ReadmeDoc; live: LiveData; result: GenerateResult } | null = null;

/** Memoized generation shared by preview, raw editor and export. */
export function getGenerated(doc: ReadmeDoc, live: LiveData): GenerateResult {
  if (cache && cache.doc === doc && cache.live === live) return cache.result;
  const result = generate(doc, live);
  cache = { doc, live, result };
  return result;
}

export function useGenerated(): GenerateResult {
  const doc = useDoc();
  const live = useLive((s) => s.data);
  return getGenerated(doc, live);
}
