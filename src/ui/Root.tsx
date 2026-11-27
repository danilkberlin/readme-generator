import { useRoute } from '../state/route';
import { App } from './App';
import { Docs } from './docs/Docs';
import { Landing } from './landing/Landing';

export function Root() {
  const route = useRoute();
  if (route === 'editor') return <App />;
  if (route === 'docs') return <Docs />;
  return <Landing />;
}
