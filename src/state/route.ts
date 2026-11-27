import { useSyncExternalStore } from 'react';

export type Route = 'home' | 'editor';

export function parseRoute(hash: string): Route {
  return hash.replace(/^#\/?/, '').startsWith('editor') ? 'editor' : 'home';
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

/** Tiny hash router: `#/` is the start page, `#/editor` the editor. */
export function useRoute(): Route {
  return useSyncExternalStore(subscribe, () => parseRoute(window.location.hash), () => 'home');
}

export function navigate(route: Route) {
  const target = route === 'editor' ? '#/editor' : '#/';
  if (window.location.hash !== target) window.location.hash = target;
  window.scrollTo({ top: 0 });
}
