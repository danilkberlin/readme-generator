import { useEffect } from 'react';
import { useEditor } from '../../state/store';

const LIFETIME = { info: 3400, error: 6500 };

export function Toast() {
  const toast = useEditor((s) => s.toast);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => useEditor.setState({ toast: null }), LIFETIME[toast.tone]);
    return () => clearTimeout(timer);
  }, [toast]);
  if (!toast) return null;
  const ok = toast.tone !== 'error';
  return (
    <div className={`toast ${toast.tone}`} role={ok ? 'status' : 'alert'} key={toast.id} style={{ '--life': `${LIFETIME[toast.tone]}ms` } as React.CSSProperties}>
      <svg className="toast-icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden>
        <circle className="toast-ring" cx="12" cy="12" r="10" fill="none" strokeWidth="2" pathLength={1} />
        {ok ? (
          <path className="toast-mark" d="m7.5 12.5 3 3 6-6.5" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
        ) : (
          <path className="toast-mark" d="M12 7v6M12 16.5v.5" fill="none" strokeWidth="2.4" strokeLinecap="round" pathLength={1} />
        )}
      </svg>
      <span>{toast.text}</span>
      <button type="button" className="toast-close" aria-label="Dismiss" onClick={() => useEditor.setState({ toast: null })}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
      <span className="toast-life" />
    </div>
  );
}
