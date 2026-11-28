/** Fetches an avatar and returns it as a data: URI so it can live inside an SVG. */
import type { FetchContext } from './http';

function toBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return typeof btoa === 'function' ? btoa(bin) : Buffer.from(bytes).toString('base64');
}

export async function fetchAvatarDataUri(url: string, ctx: FetchContext, size = 160): Promise<string | undefined> {
  if (!/^https:\/\/avatars\.githubusercontent\.com\//.test(url)) return undefined;
  const sized = `${url}${url.includes('?') ? '&' : '?'}s=${size}`;
  const key = `avatar:${sized}`;
  const hit = ctx.cache.get<string>(key);
  if (hit && !ctx.force) return hit;
  const res = await (ctx.fetchImpl ?? fetch)(sized);
  if (!res.ok) return undefined;
  const type = (res.headers.get('content-type') ?? 'image/png').split(';')[0];
  if (!/^image\/(png|jpeg|gif|webp)$/.test(type)) return undefined;
  const uri = `data:${type};base64,${toBase64(new Uint8Array(await res.arrayBuffer()))}`;
  ctx.cache.set(key, uri, 24 * 3600 * 1000);
  return uri;
}
