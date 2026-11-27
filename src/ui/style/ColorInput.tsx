import { useEffect, useState } from 'react';
import { isHex, normalizeHex } from '../../core/color';

export function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (hex: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <label className="color-row">
      <input type="color" value={normalizeHex(value)} onChange={(e) => onChange(e.target.value)} aria-label={`${label} color picker`} />
      <span className="color-label">{label}</span>
      <input
        className="input mono color-hex"
        value={text}
        aria-label={`${label} hex value`}
        spellCheck={false}
        onChange={(e) => {
          setText(e.target.value);
          if (isHex(e.target.value)) onChange(normalizeHex(e.target.value));
        }}
        onBlur={() => setText(value)}
      />
    </label>
  );
}
