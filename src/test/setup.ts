/**
 * Test setup. Node tests need nothing; DOM tests (jsdom) get the browser APIs jsdom lacks,
 * automatic cleanup and a network that is switched off, so no test ever calls a real API.
 */
import { afterEach, vi } from 'vitest';

if (typeof window !== 'undefined') {
  const { cleanup } = await import('@testing-library/react');
  afterEach(() => cleanup());

  const noop = () => {};
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: noop,
    removeEventListener: noop,
    addListener: noop,
    removeListener: noop,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;

  class Observer {
    observe = noop;
    unobserve = noop;
    disconnect = noop;
    takeRecords = () => [];
    root = null;
    rootMargin = '';
    thresholds = [];
  }
  globalThis.ResizeObserver ??= Observer as unknown as typeof ResizeObserver;
  globalThis.IntersectionObserver ??= Observer as unknown as typeof IntersectionObserver;

  Element.prototype.scrollIntoView ??= noop;
  // Web Animations API (confetti): finish immediately.
  Element.prototype.animate ??= function () {
    return { finished: Promise.resolve(), cancel: noop, finish: noop, onfinish: null } as unknown as Animation;
  };
  window.scrollTo = noop as typeof window.scrollTo;
  URL.createObjectURL = () => 'blob:test';
  URL.revokeObjectURL = noop;
  globalThis.CSS ??= { escape: (s: string) => s.replace(/[^\w-]/g, '\\$&') } as typeof CSS;

  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      throw new Error('Network is disabled in tests');
    }),
  );
}
