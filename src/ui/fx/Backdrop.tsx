import { useEffect, useRef } from 'react';

/**
 * Retro backdrop: a slowly turning sunburst, a striped sun sinking behind the
 * horizon, 70s wavy stripes (start page only), halftone dots, paper grain and
 * a warm light that follows the cursor. Sits behind every surface.
 */
export function Backdrop({ brand = false }: { brand?: boolean }) {
  const spot = useRef<HTMLDivElement>(null);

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
    <div className={`backdrop ${brand ? 'backdrop-brand' : 'backdrop-editor'}`} aria-hidden>
      <div className="rays" />
      {!brand && <RetroSun id="es" />}
      {brand && <RetroWaves />}
      <div className="halftone" />
      <div className="spotlight" ref={spot} />
      <div className="grain" />
    </div>
  );
}

/** Striped sun: the lower half is cut by bands that thicken towards the horizon and gently rise and fall. */
export function RetroSun({ id, className = 'retro-sun', from = 101 }: { id: string; className?: string; from?: number }) {
  // Bands run from `from` down to the bottom of the disc, thickening as they go.
  const count = 9;
  const step = (190 - from) / count;
  const bands = Array.from({ length: count }, (_, i) => ({ y: from + i * step, h: 1.2 + i * (step * 0.09) }));
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden>
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--mustard)" />
          <stop offset=".55" stopColor="var(--orange)" />
          <stop offset="1" stopColor="var(--orange-deep)" />
        </linearGradient>
        <mask id={`${id}-mask`}>
          <rect width="200" height="200" fill="#fff" />
          <g className="sun-cuts" fill="#000">
            {bands.map((b) => (
              <rect key={b.y} x="0" y={b.y} width="200" height={b.h} />
            ))}
          </g>
          <rect y="0" width="200" height={from - 5} fill="#fff" />
        </mask>
      </defs>
      <circle cx="100" cy="100" r="92" fill={`url(#${id}-fill)`} mask={`url(#${id}-mask)`} />
    </svg>
  );
}

/** Three parallel 70s stripes, drawn twice side by side so they can slide forever. */
function RetroWaves() {
  const wave = (y: number) => {
    let d = `M0 ${y}`;
    for (let x = 0; x < 2400; x += 300) d += ` q75 -34 150 0 t150 0`;
    return d;
  };
  return (
    <svg className="retro-waves" viewBox="0 0 2400 120" preserveAspectRatio="none" aria-hidden>
      <g fill="none" strokeWidth="16" strokeLinecap="round">
        <path d={wave(36)} stroke="var(--orange-deep)" />
        <path d={wave(60)} stroke="var(--orange)" />
        <path d={wave(84)} stroke="var(--mustard)" />
      </g>
    </svg>
  );
}
