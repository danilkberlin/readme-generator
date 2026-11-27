import { useLayoutEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '../icons/Icon';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: IconName;
  /** Hide the label and show it as a tooltip instead. */
  iconOnly?: boolean;
}

interface Props<T extends string> {
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
  label: string;
  full?: boolean;
  size?: 'sm' | 'md';
}

/** Segmented control with a springy thumb that slides to the active option. */
export function Segmented<T extends string>({ value, options, onChange, label, full, size = 'md' }: Props<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const el = ref.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');
    if (!el) return setThumb(null);
    const update = () => setThumb({ left: el.offsetLeft, width: el.offsetWidth });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(ref.current!);
    return () => ro.disconnect();
  }, [value, options.length]);

  return (
    <div ref={ref} className={`segmented seg-${size}${full ? ' full' : ''}`} role="group" aria-label={label}>
      {thumb && <span className="seg-thumb" style={{ transform: `translateX(${thumb.left}px)`, width: thumb.width }} />}
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          aria-label={o.iconOnly ? o.label : undefined}
          data-tip={o.iconOnly ? o.label : undefined}
          onClick={() => onChange(o.value)}
        >
          {o.icon && <Icon name={o.icon} size={size === 'sm' ? 14 : 16} />}
          {!o.iconOnly && <span>{o.label}</span>}
        </button>
      ))}
    </div>
  );
}
