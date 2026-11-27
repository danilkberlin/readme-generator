import type { ReactNode } from 'react';
import { Icon } from '../icons/Icon';

interface Props {
  device: 'desktop' | 'mobile';
  theme: 'light' | 'dark';
  username: string;
  loading?: boolean;
  children: ReactNode;
}

/** Browser window or phone around the preview; morphs between the two. */
export function DeviceFrame({ device, theme, username, loading, children }: Props) {
  const user = (username || 'your-username').replace(/[^\w.-]/g, '');
  return (
    <div className={`device device-${device} device-${theme}`}>
      {device === 'desktop' ? (
        <div className="browser-bar">
          <span className="lights">
            <i />
            <i />
            <i />
          </span>
          <div className="address">
            <Icon name="lock" size={12} />
            <span>
              github.com/<b>{user}</b>
            </span>
          </div>
          <span className="browser-tools">
            <Icon name="refresh" size={14} className={loading ? 'spin' : ''} />
          </span>
        </div>
      ) : (
        <div className="phone-status">
          <span className="phone-time">9:41</span>
          <span className="island" />
          <svg className="phone-icons" width="54" height="12" viewBox="0 0 54 12" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={i * 4} y={9 - i * 2.4} width="3" height={3 + i * 2.4} rx="0.8" fill="currentColor" />
            ))}
            <path d="M22 4.6a7.5 7.5 0 0 1 10 0M23.8 6.6a4.8 4.8 0 0 1 6.4 0M25.8 8.6a2 2 0 0 1 2.4 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <rect x="36" y="2" width="15" height="8" rx="2.4" fill="none" stroke="currentColor" strokeOpacity=".5" />
            <rect x="37.5" y="3.5" width="10" height="5" rx="1.3" fill="currentColor" />
            <rect x="51.8" y="4.5" width="1.4" height="3" rx=".6" fill="currentColor" fillOpacity=".5" />
          </svg>
        </div>
      )}
      <div className="device-screen">{children}</div>
      {device === 'mobile' && <span className="home-bar" />}
      {loading && (
        <div className="sync-overlay" aria-hidden>
          <span className="sync-scan" />
        </div>
      )}
    </div>
  );
}
