import type { ReactNode } from 'react';
import { Icon } from '../icons/Icon';
import { useEditor } from '../../state/store';

export function PreviewToolbar({ children }: { children?: ReactNode }) {
  const theme = useEditor((s) => s.previewTheme);
  const device = useEditor((s) => s.previewDevice);
  const { setPreviewTheme, setPreviewDevice } = useEditor.getState();
  return (
    <div className="preview-toolbar">
      <div className="segmented" role="group" aria-label="Viewer theme">
        <button type="button" aria-pressed={theme === 'light'} onClick={() => setPreviewTheme('light')}>
          <Icon name="sun" size={16} /> Light
        </button>
        <button type="button" aria-pressed={theme === 'dark'} onClick={() => setPreviewTheme('dark')}>
          <Icon name="moon" size={16} /> Dark
        </button>
      </div>
      <div className="segmented" role="group" aria-label="Device">
        <button type="button" aria-pressed={device === 'desktop'} onClick={() => setPreviewDevice('desktop')}>
          <Icon name="monitor" size={16} /> Desktop
        </button>
        <button type="button" aria-pressed={device === 'mobile'} onClick={() => setPreviewDevice('mobile')}>
          <Icon name="phone" size={16} /> Mobile
        </button>
      </div>
      <span style={{ flex: 1 }} />
      {children}
    </div>
  );
}
