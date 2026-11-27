/** Confetti burst rendered as a temporary SVG layer (Web Animations API, no dependencies). */
export function burst(origin?: { x: number; y: number }, count = 70) {
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const styles = getComputedStyle(document.documentElement);
  const ink = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
  const colors = [ink('--orange', '#f0641e'), ink('--mustard', '#eba535'), ink('--teal', '#2b7a72'), ink('--cherry', '#d4442f'), ink('--cream', '#fbf3e3')];
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'confetti-layer');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  document.body.appendChild(svg);
  const x0 = origin?.x ?? window.innerWidth / 2;
  const y0 = origin?.y ?? window.innerHeight / 3;
  for (let i = 0; i < count; i++) {
    const shape = document.createElementNS(ns, i % 3 === 0 ? 'circle' : 'rect');
    const size = 5 + Math.random() * 7;
    if (shape.tagName === 'circle') shape.setAttribute('r', String(size / 2));
    else {
      shape.setAttribute('width', String(size));
      shape.setAttribute('height', String(size * 0.45));
      shape.setAttribute('rx', '1.5');
    }
    shape.setAttribute('fill', colors[i % colors.length]);
    svg.appendChild(shape);
    const angle = Math.random() * Math.PI * 2;
    const speed = 160 + Math.random() * 320;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed - 220;
    const spin = (Math.random() - 0.5) * 1080;
    shape
      .animate(
        [
          { transform: `translate(${x0}px, ${y0}px) rotate(0deg)`, opacity: 1 },
          { transform: `translate(${x0 + dx * 0.6}px, ${y0 + dy * 0.6}px) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${x0 + dx}px, ${y0 + dy + 520}px) rotate(${spin}deg)`, opacity: 0 },
        ],
        { duration: 1600 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' },
      );
  }
  setTimeout(() => svg.remove(), 2700);
}
