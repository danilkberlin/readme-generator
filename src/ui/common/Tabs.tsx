import { useLayoutEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '../icons/Icon';

export interface TabOption<T extends string> {
  id: T;
  label: string;
  icon: IconName;
}

/** Tab strip with a glowing indicator that slides to the active tab. */
export function Tabs<T extends string>({ value, options, onChange, className = '', style }: { value: T; options: TabOption<T>[]; onChange: (id: T) => void; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
  }, [value]);
  return (
    <div className={`tabs ${className}`} role="tablist" ref={ref} style={style}>
      {options.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}>
          <Icon name={t.icon} size={16} />
          <span>{t.label}</span>
        </button>
      ))}
      {bar && <span className="tab-bar" style={{ transform: `translateX(${bar.left}px)`, width: bar.width }} />}
    </div>
  );
}
