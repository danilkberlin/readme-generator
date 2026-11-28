import type { Cache } from './cache';

export class HttpError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export interface RateLimit {
  remaining: number;
  limit: number;
  reset: number;
}

export interface FetchContext {
  cache: Cache;
  /** Bypass the cache (manual refresh). */
  force?: boolean;
  /** Optional CORS proxy for keyless requests (feeds, custom JSON) in the browser. */
  corsProxy?: string;
  env: 'browser' | 'node';
  fetchImpl?: typeof fetch;
  ttlMs?: number;
}

export interface JsonResponse<T> {
  data: T;
  rateLimit?: RateLimit;
  cached: boolean;
}

export const DEFAULT_TTL = 10 * 60 * 1000;

const PRIVATE_V4 = [/^0\./, /^10\./, /^127\./, /^169\.254\./, /^172\.(1[6-9]|2\d|3[01])\./, /^192\.168\./, /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./];

/**
 * The CLI runs inside CI. A config must not point it at the runner itself (cloud metadata,
 * localhost services) or a private network, and builds only fetch over https.
 */
export function assertPublicHttpsUrl(raw: string): void {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error('Invalid URL');
  }
  if (url.protocol !== 'https:') throw new Error('Only https:// URLs are fetched during builds');
  // WHATWG URL parsing already normalises numeric IPv4 forms such as 2130706433 to 127.0.0.1.
  const host = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  const privateName = host === 'localhost' || /\.(localhost|local|internal)$/.test(host);
  const privateV4 = /^\d+\.\d+\.\d+\.\d+$/.test(host) && PRIVATE_V4.some((r) => r.test(host));
  const privateV6 = host.includes(':') && (host === '::' || host === '::1' || /^f[cd]/.test(host) || /^fe[89ab]/.test(host) || host.startsWith('::ffff:'));
  if (privateName || privateV4 || privateV6) throw new Error(`Refusing to fetch a private address: ${host}`);
}

export function withProxy(url: string, proxy?: string): string {
  if (!proxy) return url;
  return proxy.includes('{url}') ? proxy.replace('{url}', encodeURIComponent(url)) : `${proxy}${encodeURIComponent(url)}`;
}

function readRateLimit(headers: Headers): RateLimit | undefined {
  const remaining = headers.get('x-ratelimit-remaining');
  const limit = headers.get('x-ratelimit-limit');
  const reset = headers.get('x-ratelimit-reset');
  if (remaining === null || limit === null) return undefined;
  return { remaining: Number(remaining), limit: Number(limit), reset: Number(reset ?? 0) };
}

interface RequestOptions {
  method?: 'GET' | 'POST';
  headers?: Record<string, string>;
  body?: string;
  cacheKey: string;
  as?: 'json' | 'text';
}

/** fetch + timeout + cache + readable errors. */
export async function request<T>(url: string, ctx: FetchContext, opts: RequestOptions): Promise<JsonResponse<T>> {
  if (!ctx.force) {
    const hit = ctx.cache.get<JsonResponse<T>>(opts.cacheKey);
    if (hit) return { ...hit, cached: true };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let response: Response;
  try {
    response = await (ctx.fetchImpl ?? fetch)(url, {
      method: opts.method ?? 'GET',
      headers: opts.headers,
      body: opts.body,
      signal: controller.signal,
    });
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError';
    throw new HttpError(
      aborted ? 'Request timed out' : ctx.env === 'browser' ? 'Network error — the browser may have blocked it (CORS)' : 'Network error',
      0,
    );
  } finally {
    clearTimeout(timer);
  }
  const rateLimit = readRateLimit(response.headers);
  if (!response.ok) {
    let detail = '';
    try {
      const body = (await response.json()) as { message?: string; error?: string };
      detail = body.message ?? body.error ?? '';
    } catch {
      /* not JSON */
    }
    if (response.status === 401) throw new HttpError('Unauthorized — check the token', 401);
    if (response.status === 403 && rateLimit?.remaining === 0) {
      throw new HttpError(`Rate limit exceeded, resets at ${new Date(rateLimit.reset * 1000).toLocaleTimeString()}`, 403);
    }
    if (response.status === 404) throw new HttpError('Not found', 404);
    throw new HttpError(`HTTP ${response.status}${detail ? `: ${detail}` : ''}`, response.status);
  }
  const data = (opts.as === 'text' ? await response.text() : await response.json()) as T;
  const result: JsonResponse<T> = { data, rateLimit, cached: false };
  ctx.cache.set(opts.cacheKey, result, ctx.ttlMs ?? DEFAULT_TTL);
  return result;
}

export const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error));
