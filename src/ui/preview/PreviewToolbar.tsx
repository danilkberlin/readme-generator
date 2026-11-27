import type { ReactNode } from 'react';
import { useEditor } from '../../state/store';
import { Segmented } from '../common/Segmented';

export function PreviewToolbar({ children }: { children?: ReactNode }) {
  const theme = useEditor((s) => s.previewTheme);
  const device = useEditor((s) => s.previewDevice);
  const { setPreviewTheme, setPreviewDevice } = useEditor.getState();
  return (
    <div className="preview-toolbar">
      <Segmented
        label="Viewer theme"
        size="sm"
        value={theme}
        onChange={setPreviewTheme}
        options={[
          { value: 'light', label: 'Light viewer', icon: 'sun', iconOnly: true },
          { value: 'dark', label: 'Dark viewer', icon: 'moon', iconOnly: true },
        ]}
      />
      <Segmented
        label="Device"
        size="sm"
        value={device}
        onChange={setPreviewDevice}
        options={[
          { value: 'desktop', label: 'Desktop', icon: 'monitor', iconOnly: true },
          { value: 'mobile', label: 'Mobile', icon: 'phone', iconOnly: true },
        ]}
      />
      <span style={{ flex: 1 }} />
      {children}
    </div>
  );
}
