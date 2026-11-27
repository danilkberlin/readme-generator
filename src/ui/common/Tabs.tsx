import { useLayoutEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '../icons/Icon';

export interface TabOption<T extends string> {
  id: T;
  label: string;
  icon: IconName;
}

/** Tab strip with an indicator token that slides to the active tab. */
export function Tabs<T extends string>({ value, options, onChange, className = '', style }: { value: T; options: TabOption<T>[]; onChange: (id: T) => void; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const measure = () => {
      const el = root.querySelector<HTMLButtonElement>('[aria-selected="true"]');
      if (el) setBar((b) => (b && b.left === el.offsetLeft && b.width === el.offsetWidth ? b : { left: el.offsetLeft, width: el.offsetWidth }));
    };
    measure();
    // Re-measure when the strip resizes (panel animations, late fonts).
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    ro?.observe(root);
    return () => ro?.disconnect();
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
