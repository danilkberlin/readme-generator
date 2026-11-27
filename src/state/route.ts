import { useSyncExternalStore } from 'react';

export type Route = 'home' | 'editor' | 'docs';

const path = (hash: string) => hash.replace(/^#\/?/, '');

export function parseRoute(hash: string): Route {
  const p = path(hash);
  if (p.startsWith('editor')) return 'editor';
  if (p === 'docs' || p.startsWith('docs/')) return 'docs';
  return 'home';
}

/** `#/docs/<page>/<heading>` → `{ page, heading }` (both optional). */
export function parseDocsLocation(hash: string): { page?: string; heading?: string } {
  const [, page, heading] = path(hash).split('/');
  return { page: page || undefined, heading: heading || undefined };
}

export const docsHref = (page?: string, heading?: string) => `#/docs${page ? `/${page}` : ''}${page && heading ? `/${heading}` : ''}`;

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

/** Tiny hash router: `#/` is the start page, `#/editor` the editor, `#/docs` the documentation. */
export function useRoute(): Route {
  return useSyncExternalStore(subscribe, () => parseRoute(window.location.hash), () => 'home');
}

/** The raw hash, for pages that read more than the route (the docs page and heading). */
export function useHash(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash, () => '');
}

export function navigate(route: Route) {
  const target = route === 'editor' ? '#/editor' : route === 'docs' ? '#/docs' : '#/';
  if (window.location.hash !== target) window.location.hash = target;
  window.scrollTo({ top: 0 });
}
