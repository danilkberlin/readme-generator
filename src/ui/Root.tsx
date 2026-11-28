import { lazy, Suspense } from 'react';
import { useRoute } from '../state/route';
import { RouteLoader } from './common/RouteLoader';

// Each area is its own chunk: visitors of the start page never download the editor, and vice versa.
const App = lazy(() => import('./App').then((m) => ({ default: m.App })));
const Docs = lazy(() => import('./docs/Docs').then((m) => ({ default: m.Docs })));
const Landing = lazy(() => import('./landing/Landing').then((m) => ({ default: m.Landing })));

export function Root() {
  const route = useRoute();
  return <Suspense fallback={<RouteLoader />}>{route === 'editor' ? <App /> : route === 'docs' ? <Docs /> : <Landing />}</Suspense>;
}
