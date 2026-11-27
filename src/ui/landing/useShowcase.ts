import { useEffect, useMemo } from 'react';
import { generate } from '../../core/render/generate';
import { sampleLiveData } from '../../core/sample';
import { TEMPLATES } from '../../core/templates';
import { getPalettePreset } from '../../core/themes';
import type { ReadmeDoc } from '../../core/types';

/** Object URLs for the assets a document generates (revoked on unmount). */
export function useAssetUrls(doc: ReadmeDoc, username = 'octocat') {
  const urls = useMemo(() => {
    const { assets, markdown, units } = generate(doc, sampleLiveData(username));
    const map = new Map<string, string>();
    for (const a of assets) {
      const type = a.path.endsWith('.gif') ? 'image/gif' : 'image/svg+xml';
      const part: BlobPart = typeof a.content === 'string' ? a.content : (a.content as Uint8Array<ArrayBuffer>);
      map.set(a.path, URL.createObjectURL(new Blob([part], { type })));
    }
    return { map, assets, markdown, units };
  }, [doc, username]);
  useEffect(() => () => urls.map.forEach((u) => URL.revokeObjectURL(u)), [urls]);
  return urls;
}

/** The "Animated showcase" template rendered with sample data in the vintage palette, always dark. */
export function useShowcase() {
  const doc = useMemo(() => {
    const d = TEMPLATES.find((t) => t.id === 'animated')!.build('octocat');
    const vintage = getPalettePreset('vintage');
    d.style = { ...d.style, themeMode: 'dark', seasonal: false, palettes: { light: { ...vintage.light }, dark: { ...vintage.dark } } };
    return d;
  }, []);
  const { map } = useAssetUrls(doc);
  return (kind: string) => [...map.entries()].find(([path]) => path.includes(`/${kind}-`))?.[1];
}
