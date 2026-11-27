/**
 * Pixel-art GIF of a snake eating the contribution graph. Rendered straight into
 * an indexed bitmap (no canvas), so it works identically in the browser and in Node.
 * Frames only store pixels that changed (transparent elsewhere) to keep the file small.
 */
import { GIFEncoder } from 'gifenc';
import { hexToRgb, mix } from '../color';
import { snakePath, toGrid } from '../svg/graph';
import type { Contributions, Palette } from '../types';

const CELL = 8;
const GAP = 2;
const STEP = CELL + GAP;
const MARGIN = 14;
const TRANSPARENT = 15;

const cache = new Map<string, Uint8Array>();

function paletteFor(p: Palette): number[][] {
  const colors = [
    p.background,
    mix(p.background, p.text, 0.09),
    mix(p.background, p.primary, 0.35),
    mix(p.background, p.primary, 0.6),
    mix(p.background, p.primary, 0.82),
    p.primary,
    p.accent,
    mix(p.accent, p.primary, 0.5),
    mix(p.background, '#000000', 0.5),
    mix(p.background, p.text, 0.16),
  ];
  const rgb = colors.map((c) => {
    const { r, g, b } = hexToRgb(c);
    return [r, g, b];
  });
  while (rgb.length < 16) rgb.push([255, 0, 255]);
  return rgb;
}

export function snakeGif(data: Contributions, palette: Palette, opts: { maxFrames?: number; delay?: number; length?: number } = {}): Uint8Array {
  const key = JSON.stringify([palette, data.total, data.weeks.length, data.weeks.at(-1)?.at(-1)?.date, opts]);
  const hit = cache.get(key);
  if (hit) return hit;

  const { cells, cols } = toGrid(data);
  const width = MARGIN * 2 + Math.max(1, cols) * STEP - GAP;
  const height = MARGIN * 2 + 7 * STEP - GAP;
  const path = snakePath(cells, cols);
  const maxFrames = opts.maxFrames ?? 160;
  const stride = Math.max(1, Math.ceil(path.length / maxFrames));
  const length = opts.length ?? 7;
  const firstVisit = new Map<string, number>();
  path.forEach((p, i) => {
    const k = `${p.col}:${p.row}`;
    if (!firstVisit.has(k)) firstVisit.set(k, i);
  });

  const fillRect = (buf: Uint8Array, x: number, y: number, w: number, h: number, color: number, round = true) => {
    for (let yy = 0; yy < h; yy++) {
      for (let xx = 0; xx < w; xx++) {
        // Cut the corners for a rounded look.
        if (round && (xx === 0 || xx === w - 1) && (yy === 0 || yy === h - 1)) continue;
        const px = x + xx;
        const py = y + yy;
        if (px >= 0 && py >= 0 && px < width && py < height) buf[py * width + px] = color;
      }
    }
  };

  const draw = (step: number): Uint8Array => {
    const buf = new Uint8Array(width * height); // 0 = background
    for (const c of cells) {
      const visit = c.level > 0 ? firstVisit.get(`${c.col}:${c.row}`) : undefined;
      const eaten = visit !== undefined && visit <= step;
      fillRect(buf, MARGIN + c.col * STEP, MARGIN + c.row * STEP, CELL, CELL, eaten ? 1 : 1 + Math.max(0, Math.min(4, c.level)));
    }
    for (let j = length - 1; j >= 0; j--) {
      const p = path[Math.max(0, Math.min(path.length - 1, step - j))];
      const inset = j === 0 ? -1 : Math.min(2, Math.floor(j / 3));
      fillRect(buf, MARGIN + p.col * STEP + inset, MARGIN + p.row * STEP + inset, CELL - inset * 2, CELL - inset * 2, j === 0 ? 6 : 7);
    }
    const head = path[Math.max(0, Math.min(path.length - 1, step))];
    // Two pixel eyes on the head.
    fillRect(buf, MARGIN + head.col * STEP + 2, MARGIN + head.row * STEP + 2, 2, 2, 8, false);
    fillRect(buf, MARGIN + head.col * STEP + CELL - 4, MARGIN + head.row * STEP + 2, 2, 2, 8, false);
    return buf;
  };

  const gif = GIFEncoder();
  const colors = paletteFor(palette);
  let prev: Uint8Array | null = null;
  const steps: number[] = [];
  for (let s = 0; s < path.length; s += stride) steps.push(s);
  steps.push(path.length - 1);
  const delay = opts.delay ?? 60;
  steps.forEach((s, i) => {
    const frame = draw(s);
    const last = i === steps.length - 1;
    if (!prev) {
      gif.writeFrame(frame, width, height, { palette: colors, delay, repeat: 0 });
    } else {
      const diff = new Uint8Array(frame.length);
      for (let k = 0; k < frame.length; k++) diff[k] = frame[k] === prev[k] ? TRANSPARENT : frame[k];
      gif.writeFrame(diff, width, height, { delay: last ? 1800 : delay, transparent: true, transparentIndex: TRANSPARENT, dispose: 1 });
    }
    prev = frame;
  });
  gif.finish();
  const bytes = gif.bytes();
  if (cache.size > 20) cache.clear();
  cache.set(key, bytes);
  return bytes;
}
