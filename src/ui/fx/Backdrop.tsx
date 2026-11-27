import { useEffect, useRef } from 'react';
import { contrastRatio, mix } from '../../core/color';
import { useDoc } from '../../state/store';

/**
 * Living background: palette-tinted aurora blobs, a fading tech grid, film grain
 * and a soft spotlight that follows the cursor. Sits behind the glass panels.
 */
export const BRAND = { primary: '#8b6cff', accent: '#f472b6' };

export function Backdrop({ brand = false }: { brand?: boolean }) {
  const doc = useDoc();
  const spot = useRef<HTMLDivElement>(null);

  // Tint the whole editor with the README's own palette.
  useEffect(() => {
    const dark = !globalThis.matchMedia?.('(prefers-color-scheme: light)').matches;
    const p = brand ? BRAND : dark ? doc.style.palettes.dark : doc.style.palettes.light;
    const root = document.documentElement.style;
    root.setProperty('--glow-1', p.primary);
    root.setProperty('--glow-2', p.accent);
    // Text on palette gradients (buttons, logo, icon tiles) must stay readable for any palette.
    const mid = mix(p.primary, p.accent, 0.5);
    root.setProperty('--on-grad', contrastRatio('#ffffff', mid) >= contrastRatio('#0b0d14', mid) ? '#ffffff' : '#0b0d14');
  }, [doc.style.palettes, brand]);

  useEffect(() => {
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        spot.current?.style.setProperty('--mx', `${e.clientX}px`);
        spot.current?.style.setProperty('--my', `${e.clientY}px`);
        document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
        document.documentElement.style.setProperty('--my', `${e.clientY}px`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div className="backdrop" aria-hidden>
      <div className="blob b1" />
      <div className="blob b2" />
      <div className="blob b3" />
      <svg className="tech-grid" width="100%" height="100%">
        <defs>
          <pattern id="bg-grid" width="44" height="44" patternUnits="userSpaceOnUse">
            <path d="M44 0H0V44" fill="none" stroke="currentColor" strokeWidth="0.6" />
            <circle cx="0" cy="0" r="1.3" fill="currentColor" />
          </pattern>
          <radialGradient id="bg-fade" cx="50%" cy="35%" r="75%">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="bg-mask">
            <rect width="100%" height="100%" fill="url(#bg-fade)" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#bg-grid)" mask="url(#bg-mask)" />
      </svg>
      <div className="scanline" />
      <div className="spotlight" ref={spot} />
      <div className="grain" />
    </div>
  );
}
