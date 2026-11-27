import { useRoute } from '../state/route';
import { App } from './App';
import { Landing } from './landing/Landing';

export function Root() {
  return useRoute() === 'editor' ? <App /> : <Landing />;
}
