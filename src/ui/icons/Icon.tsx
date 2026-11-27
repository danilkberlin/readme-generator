/**
 * Hand-drawn 24×24 stroke icon set. All icons share one visual language
 * (1.75 stroke, round joins) and animate through CSS classes in icons.css.
 */
import type { CSSProperties, ReactNode } from 'react';

const P = (d: string) => <path d={d} />;

const ICONS = {
  // ---------------------------------------------------------------- actions
  undo: <>{P('M9 14 4 9l5-5')}{P('M4 9h10.5a5.5 5.5 0 0 1 0 11H11')}</>,
  redo: <>{P('m15 14 5-5-5-5')}{P('M20 9H9.5a5.5 5.5 0 0 0 0 11H13')}</>,
  eye: <>{P('M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z')}<circle cx="12" cy="12" r="3" /></>,
  eyeOff: <>{P('M3 3l18 18')}{P('M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3 3.9')}{P('M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6')}{P('M9.9 9.9a3 3 0 0 0 4.2 4.2')}</>,
  copy: <><rect x="8" y="8" width="13" height="13" rx="2.5" />{P('M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-8A2.5 2.5 0 0 0 3 5.5v8A2.5 2.5 0 0 0 5.5 16H8')}</>,
  trash: <>{P('M3 6h18')}{P('M8 6V4.5A1.5 1.5 0 0 1 9.5 3h5A1.5 1.5 0 0 1 16 4.5V6')}{P('M18.5 6l-.8 13.1A2 2 0 0 1 15.7 21H8.3a2 2 0 0 1-2-1.9L5.5 6')}{P('M10 11v6M14 11v6')}</>,
  grip: <>{[6, 12, 18].map((y) => <g key={y}><circle cx="9" cy={y} r="1.2" fill="currentColor" stroke="none" /><circle cx="15" cy={y} r="1.2" fill="currentColor" stroke="none" /></g>)}</>,
  close: <>{P('M18 6 6 18M6 6l12 12')}</>,
  plus: <>{P('M12 5v14M5 12h14')}</>,
  minus: <>{P('M5 12h14')}</>,
  check: <>{P('m4.5 12.5 5 5L20 7')}</>,
  chevronDown: <>{P('m6 9 6 6 6-6')}</>,
  chevronRight: <>{P('m9 6 6 6-6 6')}</>,
  search: <><circle cx="11" cy="11" r="7" />{P('m20 20-3.6-3.6')}</>,
  refresh: <>{P('M20 11a8 8 0 0 0-14.3-4.9L4 8')}{P('M4 3v5h5')}{P('M4 13a8 8 0 0 0 14.3 4.9L20 16')}{P('M20 21v-5h-5')}</>,
  download: <>{P('M12 3v12')}{P('m7 10 5 5 5-5')}{P('M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V17')}</>,
  upload: <>{P('M12 15V3')}{P('m7 8 5-5 5 5')}{P('M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V17')}</>,
  clipboard: <><rect x="5" y="4" width="14" height="17" rx="2.5" /><rect x="9" y="2.5" width="6" height="3.5" rx="1.2" />{P('M9 11h6M9 15h4')}</>,
  external: <>{P('M14 4h6v6')}{P('M20 4 11 13')}{P('M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10')}</>,
  link: <>{P('M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4l-1 1')}{P('M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1-1')}</>,
  info: <><circle cx="12" cy="12" r="9" />{P('M12 11v5')}<circle cx="12" cy="7.8" r=".9" fill="currentColor" stroke="none" /></>,
  alert: <>{P('M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z')}{P('M12 9v4.5')}<circle cx="12" cy="16.9" r=".9" fill="currentColor" stroke="none" /></>,
  command: <>{P('M9 6v12M15 6v12M6 9h12M6 15h12')}</>,
  keyboard: <><rect x="2.5" y="6" width="19" height="12" rx="2.5" />{P('M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M7 14h10')}</>,
  settings: <><circle cx="12" cy="12" r="3" />{P('M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z')}</>,
  sliders: <>{P('M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1')}<circle cx="15" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="17" cy="18" r="2" /></>,
  // ---------------------------------------------------------------- modes & views
  sun: <><circle cx="12" cy="12" r="4" />{P('M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4')}</>,
  moon: <>{P('M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.6 6.6 0 0 0 11 11Z')}</>,
  monitor: <><rect x="2.5" y="4" width="19" height="13" rx="2.5" />{P('M8 21h8M12 17v4')}</>,
  phone: <><rect x="6.5" y="2.5" width="11" height="19" rx="2.8" />{P('M11 18.5h2')}</>,
  code: <>{P('m16 18 6-6-6-6M8 6l-6 6 6 6')}</>,
  layout: <><rect x="3" y="3" width="18" height="18" rx="2.5" />{P('M3 9h18M9 21V9')}</>,
  blocks: <><rect x="3" y="3" width="7.5" height="7.5" rx="1.8" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8" /></>,
  palette: <>{P('M12 3a9 9 0 0 0 0 18c1.3 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z')}<circle cx="7.5" cy="11" r="1.2" fill="currentColor" stroke="none" /><circle cx="10" cy="7" r="1.2" fill="currentColor" stroke="none" /><circle cx="14.5" cy="7" r="1.2" fill="currentColor" stroke="none" /><circle cx="17" cy="10.5" r="1.2" fill="currentColor" stroke="none" /></>,
  database: <><ellipse cx="12" cy="5.5" rx="8" ry="3" />{P('M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13')}{P('M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3')}</>,
  rocket: <>{P('M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.1 2.1 0 0 0-2.9-.1Z')}{P('m12 15-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2Z')}{P('M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5')}</>,
  sparkles: <>{P('M12 3l1.8 4.9L18.5 9.7l-4.7 1.8L12 16.4l-1.8-4.9L5.5 9.7l4.7-1.8Z')}{P('M19 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8ZM5 15l.6 1.5L7 17l-1.4.6L5 19l-.6-1.4L3 17l1.4-.5Z')}</>,
  wand: <>{P('m15 4 1-2 1 2 2 1-2 1-1 2-1-2-2-1Z')}{P('M3 21 14.5 9.5')}{P('m12.5 7.5 4 4')}{P('M19.5 13.5l.5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5Z')}</>,
  key: <><circle cx="7.5" cy="15.5" r="4.5" />{P('m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2')}</>,
  lock: <><rect x="4" y="11" width="16" height="10" rx="2.5" />{P('M8 11V7.5a4 4 0 0 1 8 0V11')}<circle cx="12" cy="16" r="1.4" fill="currentColor" stroke="none" /></>,
  unlock: <><rect x="4" y="11" width="16" height="10" rx="2.5" />{P('M8 11V7.5a4 4 0 0 1 7.7-1.5')}<circle cx="12" cy="16" r="1.4" fill="currentColor" stroke="none" /></>,
  shield: <>{P('M12 21.5s8-3.6 8-10V5.3L12 2.5 4 5.3v6.2c0 6.4 8 10 8 10Z')}{P('m8.8 12 2.2 2.2 4.4-4.4')}</>,
  globe: <><circle cx="12" cy="12" r="9" />{P('M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18')}</>,
  cloud: <>{P('M7 18.5a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8a4.3 4.3 0 0 1-.5 8.6H7')}</>,
  zap: <>{P('M13 2 4 14h7l-1 8 9-12h-7l1-8Z')}</>,
  play: <>{P('M7 4.5v15l12.5-7.5Z')}</>,
  book: <>{P('M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z')}{P('M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5')}{P('M8.5 7.5h7M8.5 11h5')}</>,
  file: <>{P('M14 2.5H6.5A2 2 0 0 0 4.5 4.5v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8Z')}{P('M14 2.5V8h5.5')}</>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2.5" /><circle cx="8.5" cy="8.5" r="1.8" />{P('m21 15-5-5L5 21')}</>,
  shapes: <><circle cx="7" cy="7" r="4" /><rect x="13" y="13" width="8" height="8" rx="1.5" />{P('M17 3l4 7h-8Z')}{P('M3 15h8v6H3Z')}</>,
  plug: <>{P('M9 2v5M15 2v5')}{P('M6 7h12v3.5a6 6 0 0 1-12 0Z')}{P('M12 16.5V22')}</>,
  feather: <>{P('M20.2 3.8a6 6 0 0 0-8.5 0L5 10.5V19h8.5l6.7-6.7a6 6 0 0 0 0-8.5Z')}{P('M16 8 2 22M17.5 15H9')}</>,
  wrench: <>{P('M14.7 6.3a4 4 0 0 0 5.3 5.3l1.3 1.3-1.3-1.3L11 20.6a2.1 2.1 0 0 1-3-3l9-9-1.3-1.3a4 4 0 0 0-5.3-5.3l2.8 2.8-1.5 1.5Z')}</>,
  trendingUp: <>{P('m3 17 6-6 4 4 8-8')}{P('M15 7h6v6')}</>,
  git: <><circle cx="6" cy="5.5" r="2.3" /><circle cx="6" cy="18.5" r="2.3" /><circle cx="18" cy="8.5" r="2.3" />{P('M6 7.8v8.4M18 10.8c0 3.6-3.2 4.6-9.6 6.1')}</>,
  user: <><circle cx="12" cy="8" r="4" />{P('M4 21a8 8 0 0 1 16 0')}</>,
  // ---------------------------------------------------------------- block types
  banner: <><rect x="2.5" y="4" width="19" height="16" rx="2.5" />{P('M2.5 14c3-2.5 5.5-2.5 8.5 0s5.5 2.5 10.5-1')}{P('M7 9h6')}</>,
  terminal: <><rect x="2.5" y="4" width="19" height="16" rx="2.5" />{P('m7 10 3 2.5L7 15M12.5 15H17')}</>,
  radar: <>{P('M12 2.5 21 9l-3.4 10.5H6.4L3 9Z')}{P('M12 7.5 16.3 10.6 14.7 15.6H9.3L7.7 10.6Z')}</>,
  cpu: <><rect x="6" y="6" width="12" height="12" rx="2" /><rect x="9.5" y="9.5" width="5" height="5" rx="1" />{P('M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5')}</>,
  barChart: <>{P('M3 21h18')}<rect x="5" y="11" width="3.2" height="7" rx="1" /><rect x="10.4" y="6" width="3.2" height="12" rx="1" /><rect x="15.8" y="13.5" width="3.2" height="4.5" rx="1" /></>,
  pie: <>{P('M21 12A9 9 0 1 1 12 3')}{P('M21 12h-9V3a9 9 0 0 1 9 9Z')}</>,
  folder: <>{P('M3 7.5A2 2 0 0 1 5 5.5h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z')}{P('m10 13.5 2 2 3.5-3.5')}</>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5.2" /><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" /></>,
  flame: <>{P('M12 21.5c-4 0-6.5-2.6-6.5-6.2 0-3.7 2.5-5.4 3.5-8.3.5 1.5 1.5 2.5 2.5 3 0-3 1.5-5.5 4-7.5 0 3.5 3 5.6 3 10.5 0 5-2.6 8.5-6.5 8.5Z')}{P('M12 21.5c-1.7 0-2.8-1.1-2.8-2.8 0-1.8 1.4-2.6 2.1-4 .9 1.4 3.5 2 3.5 4.1 0 1.6-1.1 2.7-2.8 2.7Z')}</>,
  calendar: <><rect x="3" y="4.5" width="18" height="17" rx="2.5" />{P('M3 9.5h18M8 2.5v4M16 2.5v4')}<circle cx="8" cy="14" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="14" r="1" fill="currentColor" stroke="none" /><circle cx="16" cy="14" r="1" fill="currentColor" stroke="none" /><circle cx="8" cy="17.5" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="17.5" r="1" fill="currentColor" stroke="none" /></>,
  trophy: <>{P('M7 4h10v5a5 5 0 0 1-10 0Z')}{P('M7 6H4.5v1.5A3.5 3.5 0 0 0 8 11M17 6h2.5v1.5A3.5 3.5 0 0 1 16 11')}{P('M12 14v3.5M8 21h8M9 21c0-2 1.3-3.5 3-3.5s3 1.5 3 3.5')}</>,
  star: <>{P('M12 2.8 14.8 8.5l6.3.9-4.6 4.4 1.1 6.3L12 17.2 6.4 20.1l1.1-6.3L2.9 9.4l6.3-.9Z')}</>,
  radio: <><circle cx="12" cy="12" r="2" />{P('M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19.1 4.9a10 10 0 0 1 0 14.2M4.9 19.1a10 10 0 0 1 0-14.2')}</>,
  rss: <>{P('M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16')}<circle cx="5" cy="19" r="1.4" fill="currentColor" stroke="none" /></>,
  grid: <>{[4, 10, 16].flatMap((y) => [4, 10, 16].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="4" height="4" rx="1" fill={(x + y) % 12 === 2 || x === y ? 'currentColor' : 'none'} />))}</>,
  quote: <>{P('M4 18.5h4.5V13H6c0-2.7 1-4.3 3-5.5L8 6C5 7.5 4 10.5 4 14Z')}{P('M13.5 18.5H18V13h-2.5c0-2.7 1-4.3 3-5.5l-1-1.5c-3 1.5-4 4.5-4 8Z')}</>,
  clock: <><circle cx="12" cy="12" r="9" />{P('M12 7v5l3.5 2')}</>,
  music: <>{P('M9 18V5.5l11-2.5v12.5')}<circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="15.5" r="2.5" /></>,
  puzzle: <>{P('M14 4.5a2 2 0 1 0-4 0V6H6a1.5 1.5 0 0 0-1.5 1.5V11H6a2 2 0 1 1 0 4H4.5v3.5A1.5 1.5 0 0 0 6 20h3.5v-1.5a2 2 0 1 1 4 0V20H17a1.5 1.5 0 0 0 1.5-1.5V15H20a2 2 0 1 0 0-4h-1.5V7.5A1.5 1.5 0 0 0 17 6h-3Z')}</>,
  wave: <>{P('M2 9c2.5-2 4.5-2 7 0s4.5 2 7 0 4-2 6 0')}{P('M2 15c2.5-2 4.5-2 7 0s4.5 2 7 0 4-2 6 0')}</>,
  pen: <>{P('M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z')}{P('M14.5 5.5l3 3')}</>,
  // ---------------------------------------------------------------- alignment & layout
  alignLeft: <>{P('M4 6h16M4 10h10M4 14h16M4 18h10')}</>,
  alignCenter: <>{P('M4 6h16M7 10h10M4 14h16M7 18h10')}</>,
  alignRight: <>{P('M4 6h16M10 10h10M4 14h16M10 18h10')}</>,
  columns: <><rect x="3" y="4" width="18" height="16" rx="2.5" />{P('M12 4v16')}</>,
  fullWidth: <><rect x="3" y="4" width="18" height="16" rx="2.5" />{P('M7 12h10M9 9.5 6.5 12 9 14.5M15 9.5l2.5 2.5-2.5 2.5')}</>,
  centered: <><rect x="3" y="4" width="18" height="16" rx="2.5" />{P('M8 9h8M9.5 12h5M8 15h8')}</>,
  oneColumn: <><rect x="3" y="4" width="18" height="16" rx="2.5" />{P('M7 8.5h10M7 12h10M7 15.5h6')}</>,
  heart: <>{P('M12 20.5s-8.5-4.9-8.5-11A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 8.5 3c0 6.1-8.5 11-8.5 11Z')}</>,
  activity: <>{P('M2 12h4l3-8 4 16 3-8h6')}</>,
  maximize: <>{P('M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7')}</>,
  layers: <>{P('m12 2.5 9.5 5-9.5 5-9.5-5Z')}{P('m2.5 12.5 9.5 5 9.5-5')}{P('m2.5 17 9.5 5 9.5-5')}</>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export const isIconName = (name: string): name is IconName => name in ICONS;

interface Props {
  name: IconName | string;
  size?: number;
  className?: string;
  strokeWidth?: number;
  style?: CSSProperties;
  title?: string;
}

export function Icon({ name, size = 18, className = '', strokeWidth = 1.75, style, title }: Props) {
  const content = isIconName(name) ? ICONS[name] : ICONS.blocks;
  return (
    <svg
      className={`ico ico-${name} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      style={style}
    >
      {title && <title>{title}</title>}
      {content}
    </svg>
  );
}
