import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/app.css';
import './styles/icons.css';
import './styles/theme.css';
import './styles/chrome.css';
import './styles/panels.css';
import './styles/stage.css';
import './styles/forms.css';
import './styles/appearance.css';
import './styles/data.css';
import './styles/overlays.css';
import { App } from './ui/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
