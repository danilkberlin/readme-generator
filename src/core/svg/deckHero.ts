/** Deck hero: name with a drawn underline, typed roles, live info line and an orbiting avatar emblem. */
import { greeting, localTime, moonPhase } from '../clock';
import { MONO_CHAR, typewriter } from './anim';
import { type CardStyle, escapeXml, truncate } from './common';
import { DECK_W, deckColors, deckFrame } from './deck';

export interface DeckHeroOptions {
  name: string;
  roles: string[];
  now: Date;
  timeZone: string;
  /** data: URI of the avatar (embedded so GitHub's image proxy can show it). */
  avatar?: string;
  initials: string;
}

/** Moon disc with the lit part drawn as an elliptical terminator. */
export function moonIcon(x: number, y: number, r: number, now: Date, lit: string, dark: string): string {
  const { fraction, waxing } = moonPhase(now);
  const k = Math.abs(1 - 2 * fraction) * r;
  const sweepOuter = waxing ? 1 : 0;
  // Gibbous: the terminator bulges into the dark half; crescent: into the lit half.
  const sweepInner = fraction > 0.5 ? (waxing ? 1 : 0) : waxing ? 0 : 1;
  const d = `M${x} ${y - r} A${r} ${r} 0 0 ${sweepOuter} ${x} ${y + r} A${k.toFixed(2)} ${r} 0 0 ${sweepInner} ${x} ${y - r}Z`;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${dark}"/><path d="${d}" fill="${lit}"/>`;
}

export function deckHeroSvg(o: DeckHeroOptions, style: CardStyle): string {
  const c = deckColors(style);
  const H = 290;
  const t = localTime(o.now, o.timeZone);
  const moon = moonPhase(o.now);
  const name = truncate(o.name, 22);
  const fs = name.length > 16 ? 46 : 56;
  const nameW = Math.min(560, [...name].length * fs * MONO_CHAR);
  const tw = typewriter({ id: 'role', lines: o.roles.length ? o.roles : ['Software engineer'], x: 92, y: 172, fontSize: 21, color: c.text, caretColor: c.accent, caret: 'block', charMs: 65, holdMs: 1800 });
  const ex = 730;
  const ey = 140;
  const emblem = o.avatar
    ? `<clipPath id="av"><circle cx="${ex}" cy="${ey}" r="44"/></clipPath><image href="${o.avatar}" x="${ex - 44}" y="${ey - 44}" width="88" height="88" clip-path="url(#av)" preserveAspectRatio="xMidYMid slice"/>`
    : `<text x="${ex}" y="${ey + 12}" text-anchor="middle" class="mono" fill="#fff" style="font-size:34px;font-weight:800">${escapeXml(o.initials)}</text>`;
  const info = `${greeting(t.hour)} · ${t.dateText} · ${moon.name}`;

  return deckFrame({
    height: H,
    style,
    label: '',
    title: `${o.name} — ${o.roles[0] ?? ''}`,
    glow: { x: ex, y: ey, r: 300 },
    css: `${tw.css}
      .nm{animation:nm .9s cubic-bezier(.2,.8,.2,1) both}@keyframes nm{from{opacity:0;transform:translateY(10px)}}
      .ul{transform-box:fill-box;transform-origin:0 50%;animation:ul 1.1s cubic-bezier(.2,.8,.2,1) .35s both}@keyframes ul{from{transform:scaleX(0)}}
      .r1{transform-origin:${ex}px ${ey}px;animation:spin 24s linear infinite}.r2{transform-origin:${ex}px ${ey}px;animation:spin 16s linear infinite reverse}
      .r3{transform-origin:${ex}px ${ey}px;animation:spin 7s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
      .core{transform-origin:${ex}px ${ey}px;animation:core 3.2s ease-in-out infinite}@keyframes core{50%{transform:scale(1.05)}}`,
    defs: `<filter id="eg" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>`,
    body: `
    <text x="60" y="118" class="mono nm" fill="${c.text}" style="font-size:${fs}px;font-weight:800;letter-spacing:-.01em">${escapeXml(name)}</text>
    <rect class="ul" x="62" y="134" width="${nameW.toFixed(0)}" height="4" rx="2" fill="${c.accent}"/>
    <text x="62" y="172" class="mono" fill="${c.accent}" style="font-size:21px;font-weight:700">&gt;</text>
    ${tw.svg}
    <g transform="translate(0 0)">
      ${moonIcon(70, 228, 7, o.now, c.text, c.raised)}
      <text x="86" y="233" class="mono" fill="${c.muted}" style="font-size:13px">${escapeXml(info)}</text>
    </g>
    <g class="r1"><circle cx="${ex}" cy="${ey}" r="96" fill="none" stroke="${c.accent}" stroke-opacity=".35" stroke-dasharray="2 9"/></g>
    <g class="r2"><path d="M${ex - 76} ${ey}A76 76 0 0 1 ${ex} ${ey - 76}" fill="none" stroke="${c.accent}" stroke-width="2" stroke-linecap="round" stroke-opacity=".75"/><path d="M${ex + 76} ${ey}A76 76 0 0 1 ${ex} ${ey + 76}" fill="none" stroke="${c.accent}" stroke-width="2" stroke-linecap="round" stroke-opacity=".45"/></g>
    <g class="r3"><circle cx="${ex + 96}" cy="${ey}" r="3.5" fill="${c.accent}"/></g>
    <circle cx="${ex}" cy="${ey}" r="54" fill="${c.accent}" opacity=".45" filter="url(#eg)"/>
    <g class="core"><circle cx="${ex}" cy="${ey}" r="48" fill="${c.accent}"/>${emblem}<circle cx="${ex}" cy="${ey}" r="48" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/></g>
    <text x="${DECK_W - 26}" y="${H - 22}" text-anchor="end" class="mono" fill="${c.faint}" style="font-size:11px;letter-spacing:.14em">${escapeXml(`${t.timeText} ${t.offsetText}`)}</text>`,
  });
}
