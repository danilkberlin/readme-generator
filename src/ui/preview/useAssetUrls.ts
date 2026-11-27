import { useEffect, useMemo, useRef } from 'react';
import type { Asset } from '../../core/render/context';

/** Object URLs for generated SVG assets, reused while content is unchanged. */
export function useAssetUrls(assets: Asset[]): Map<string, string> {
  const cache = useRef(new Map<string, { content: string | Uint8Array; url: string }>());
  const last = useRef<Map<string, string>>(new Map());

  const urls = useMemo(() => {
    const next = new Map<string, string>();
    for (const asset of assets) {
      const cached = cache.current.get(asset.path);
      if (cached && cached.content === asset.content) {
        next.set(asset.path, cached.url);
        continue;
      }
      if (cached) URL.revokeObjectURL(cached.url);
      const type = asset.path.endsWith('.gif') ? 'image/gif' : 'image/svg+xml';
      const part: BlobPart = typeof asset.content === 'string' ? asset.content : (asset.content as Uint8Array<ArrayBuffer>);
      const url = URL.createObjectURL(new Blob([part], { type }));
      cache.current.set(asset.path, { content: asset.content, url });
      next.set(asset.path, url);
    }
    // Keep the same Map identity when nothing changed, so the preview can skip work.
    const same = next.size === last.current.size && [...next].every(([k, v]) => last.current.get(k) === v);
    if (same) return last.current;
    last.current = next;
    return next;
  }, [assets]);

  useEffect(() => {
    // Revoke URLs of assets that disappeared.
    for (const [path, entry] of cache.current) {
      if (!urls.has(path)) {
        URL.revokeObjectURL(entry.url);
        cache.current.delete(path);
      }
    }
  }, [urls]);

  return urls;
}
