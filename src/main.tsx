import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/dm-sans/index.css';
import '@fontsource/dm-mono/400.css';
import '@fontsource/dm-mono/500.css';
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
import './styles/landing.css';
import './styles/retro.css';
import './styles/docs.css';
import './styles/picker.css';
import { applyStoredUiTheme } from './ui/common/ThemeToggle';
import { Root } from './ui/Root';

applyStoredUiTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
