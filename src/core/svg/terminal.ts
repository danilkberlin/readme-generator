/** Terminal window that types commands and prints their output, plus animated post rows. */
import { mix } from '../color';
import type { Post } from '../types';
import { MONO, MONO_CHAR, svgDoc } from './anim';
import { type CardStyle, escapeXml, truncate, wrap } from './common';

export interface TermLine {
  kind: 'cmd' | 'out';
  text: string;
}

/** Lines starting with `$ ` are commands, everything else is output. */
export function parseScript(script: string): TermLine[] {
  return script
    .replace(/\r/g, '')
    .split('\n')
    .map((line): TermLine => (line.startsWith('$ ') ? { kind: 'cmd', text: line.slice(2) } : { kind: 'out', text: line }));
}

const W = 760;
const FS = 15;
const LH = 24;
const TOP = 58;
const CHAR_MS = 55;

export interface StatusBar {
  left: string;
  right: string;
}

export function terminalSvg(o: { title: string; lines: TermLine[]; loop: boolean; statusBar?: StatusBar }, style: CardStyle): string {
  const { palette, radius } = style;
  const maxChars = Math.floor((W - 64) / (FS * MONO_CHAR));
  // Wrap long output lines; keep the card to a sensible height.
  const lines: TermLine[] = [];
  for (const line of o.lines) {
    if (line.kind === 'out' && [...line.text].length > maxChars) wrap(line.text, maxChars).forEach((t) => lines.push({ kind: 'out', text: t }));
    else lines.push({ kind: line.kind, text: truncate(line.text, maxChars - 2) });
  }
  const shown = lines.slice(0, 16);
  const barH = o.statusBar ? 26 : 0;
  const height = TOP + (shown.length + 1) * LH + 14 + barH;

  // Timeline (ms) of when each line starts appearing.
  const starts: number[] = [];
  let t = 500;
  for (const line of shown) {
    starts.push(t);
    t += line.kind === 'cmd' ? [...line.text].length * CHAR_MS + 350 : 140;
  }
  const end = t;
  const total = end + 6000;
  const pct = (ms: number) => ((ms / total) * 100).toFixed(3);
  const hideAt = o.loop ? pct(total - 400) : '100';
  const iter = o.loop ? 'infinite' : '1';
  const css: string[] = [];
  const outColor = mix(palette.text, palette.background, 0.22);

  const body = shown
    .map((line, i) => {
      const y = TOP + (i + 1) * LH - 6;
      const s = starts[i];
      const vis = `@keyframes v${i}{0%,${pct(s)}%{opacity:0}${pct(s + 1)}%,${hideAt}%{opacity:1}${o.loop ? `${pct(total - 300)}%,100%{opacity:0}` : '100%{opacity:1}'}}.v${i}{animation:v${i} ${total}ms linear ${iter} both}`;
      css.push(vis);
      const text = escapeXml(line.text);
      if (line.kind === 'out') {
        return `<text class="v${i}" x="32" y="${y}" fill="${outColor}" xml:space="preserve">${text}</text>`;
      }
      const n = Math.max(1, [...line.text].length);
      const w = n * FS * MONO_CHAR;
      css.push(
        `@keyframes r${i}{0%,${pct(s)}%{transform:scaleX(0)}${pct(s + n * CHAR_MS)}%,100%{transform:scaleX(1)}}.r${i}{transform-box:fill-box;transform-origin:0 0;animation:r${i} ${total}ms steps(${n},end) ${iter} both}`,
      );
      return `<g class="v${i}"><text x="32" y="${y}" fill="${palette.accent}" font-weight="700">❯</text>
        <clipPath id="c${i}"><rect class="r${i}" x="52" y="${y - FS}" width="${w.toFixed(1)}" height="${LH}"/></clipPath>
        <text x="52" y="${y}" fill="${palette.text}" clip-path="url(#c${i})" xml:space="preserve">${text}</text></g>`;
    })
    .join('\n  ');

  const caretY = TOP + (shown.length + 1) * LH - 6;
  css.push(`@keyframes cv{0%,${pct(end)}%{opacity:0}${pct(end + 1)}%,100%{opacity:1}}.cv{animation:cv ${total}ms linear ${iter} both}`);
  const chrome = mix(palette.background, palette.text, 0.07);
  const border = mix(palette.background, palette.text, 0.16);
  const doc = svgDoc({
    width: W,
    height,
    label: `Terminal: ${o.title}`,
    css: `.t text{font:400 ${FS}px ${MONO}} ${css.join('\n')}`,
    body: `<rect x="0.5" y="0.5" width="${W - 1}" height="${height - 1}" rx="${Math.max(6, radius)}" fill="${palette.background}" stroke="${border}"/>
  <path d="M0.5 ${Math.max(6, radius) + 0.5}a${Math.max(6, radius)} ${Math.max(6, radius)} 0 0 1 ${Math.max(6, radius)} -${Math.max(6, radius)}H${W - 0.5 - Math.max(6, radius)}a${Math.max(6, radius)} ${Math.max(6, radius)} 0 0 1 ${Math.max(6, radius)} ${Math.max(6, radius)}V36H0.5z" fill="${chrome}"/>
  <circle cx="22" cy="18" r="6" fill="#ff5f56"/><circle cx="42" cy="18" r="6" fill="#ffbd2e"/><circle cx="62" cy="18" r="6" fill="#27c93f"/>
  <text x="${W / 2}" y="23" text-anchor="middle" fill="${outColor}" style="font:500 13px ${MONO}">${escapeXml(truncate(o.title, 60))}</text>
  <g class="t">
  ${body}
  <g class="cv"><text x="32" y="${caretY}" fill="${palette.accent}" font-weight="700">❯</text><rect x="52" y="${caretY - FS + 2}" width="9" height="${FS + 2}" fill="${palette.text}"><animate attributeName="opacity" values="1;1;0;0" dur="1.1s" repeatCount="indefinite"/></rect></g>
  </g>
  ${
    o.statusBar
      ? `<clipPath id="sb"><rect x="0.5" y="0.5" width="${W - 1}" height="${height - 1}" rx="${Math.max(6, radius)}"/></clipPath>
  <g clip-path="url(#sb)">
    <rect x="0" y="${height - barH}" width="${W}" height="${barH}" fill="${chrome}"/>
    <rect x="0" y="${height - barH}" width="${(o.statusBar.left.length * 7.4 + 20).toFixed(0)}" height="${barH}" fill="${palette.primary}"/>
    <text x="10" y="${height - 8}" fill="#fff" style="font:700 12px ${MONO}">${escapeXml(o.statusBar.left)}</text>
    <text x="${W - 12}" y="${height - 8}" text-anchor="end" fill="${outColor}" style="font:500 11.5px ${MONO}">${escapeXml(o.statusBar.right)}</text>
  </g>`
      : ''
  }`,
  });
  return doc;
}

/** One animated row per blog post (each row is its own link in the README). */
export function postRowSvg(post: Post, index: number, style: CardStyle): string {
  const { palette, radius } = style;
  const W2 = 860;
  const H = 60;
  const border = mix(palette.background, palette.text, 0.14);
  const num = String(index + 1).padStart(2, '0');
  return svgDoc({
    width: W2,
    height: H,
    label: post.title,
    css: `.row{animation:slide .7s cubic-bezier(.2,.8,.2,1) ${index * 140}ms both}@keyframes slide{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:none}}
      .bar{transform-box:fill-box;transform-origin:50% 100%;animation:bar 2.4s ease-in-out ${index * 200}ms infinite}@keyframes bar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
      .arrow{animation:arrow 1.6s ease-in-out infinite}@keyframes arrow{0%,100%{transform:translateX(0)}50%{transform:translateX(6px)}}`,
    body: `<g class="row">
    <rect x="0.5" y="4.5" width="${W2 - 1}" height="${H - 9}" rx="${Math.min(radius, 16)}" fill="${palette.background}" stroke="${border}"/>
    <rect class="bar" x="14" y="14" width="4" height="${H - 28}" rx="2" fill="${palette.accent}"/>
    <text x="32" y="38" fill="${mix(palette.background, palette.primary, 0.55)}" style="font:800 20px ${MONO}">${num}</text>
    <text x="72" y="${post.date ? 31 : 37}" fill="${palette.text}" style="font-size:16px;font-weight:600">${escapeXml(truncate(post.title, 78))}</text>
    ${post.date ? `<text x="72" y="48" fill="${mix(palette.text, palette.background, 0.4)}" style="font-size:12px">${escapeXml(post.date)}</text>` : ''}
    <g class="arrow"><text x="${W2 - 28}" y="37" text-anchor="end" fill="${palette.primary}" style="font-size:14px;font-weight:700">Read →</text></g>
  </g>`,
  });
}
