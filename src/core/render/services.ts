/** URL builders for public image services (used in `service` card mode). */
import { bare } from '../color';
import type { BadgeStyle, Palette } from '../types';
import { qs } from './html';

const STATS_HOST = 'https://github-readme-stats.vercel.app';

const statsColors = (p: Palette, radius: number) => ({
  bg_color: bare(p.background),
  title_color: bare(p.primary),
  text_color: bare(p.text),
  icon_color: bare(p.accent),
  ring_color: bare(p.primary),
  border_radius: radius,
  hide_border: true,
});

export function statsCardUrl(
  username: string,
  p: Palette,
  radius: number,
  o: { hide: string[]; title?: string; includePrivate: boolean },
): string {
  return `${STATS_HOST}/api?${qs({
    username,
    show_icons: true,
    count_private: o.includePrivate || undefined,
    hide: o.hide.join(',') || undefined,
    custom_title: o.title || undefined,
    ...statsColors(p, radius),
  })}`;
}

export function topLangsUrl(username: string, p: Palette, radius: number, o: { count: number; layout: string; exclude: string[] }): string {
  return `${STATS_HOST}/api/top-langs/?${qs({
    username,
    layout: o.layout === 'bars' ? 'normal' : 'compact',
    langs_count: o.count,
    hide: o.exclude.map((x) => x.toLowerCase()).join(',') || undefined,
    ...statsColors(p, radius),
  })}`;
}

export function pinCardUrl(owner: string, repo: string, p: Palette, radius: number): string {
  return `${STATS_HOST}/api/pin/?${qs({ username: owner, repo, show_owner: false, ...statsColors(p, radius) })}`;
}

export function wakatimeCardUrl(username: string, p: Palette, radius: number, o: { count: number; range: string }): string {
  return `${STATS_HOST}/api/wakatime?${qs({
    username,
    layout: 'compact',
    langs_count: o.count,
    range: o.range === 'last_7_days' ? undefined : o.range,
    ...statsColors(p, radius),
  })}`;
}

export function activityGraphUrl(username: string, p: Palette, radius: number): string {
  return `https://github-readme-activity-graph.vercel.app/graph?${qs({
    username,
    bg_color: bare(p.background),
    color: bare(p.text),
    line: bare(p.primary),
    point: bare(p.accent),
    area: true,
    area_color: bare(p.primary),
    title_color: bare(p.primary),
    hide_border: true,
    radius,
  })}`;
}

export function streakUrl(username: string, p: Palette, radius: number): string {
  return `https://streak-stats.demolab.com?${qs({
    user: username,
    background: bare(p.background),
    ring: bare(p.primary),
    fire: bare(p.accent),
    currStreakNum: bare(p.text),
    sideNums: bare(p.text),
    currStreakLabel: bare(p.primary),
    sideLabels: bare(p.text),
    dates: bare(p.text),
    stroke: bare(p.text),
    hide_border: true,
    border_radius: radius,
  })}`;
}

export const ghChartUrl = (username: string, p: Palette) => `https://ghchart.rshah.org/${bare(p.primary)}/${encodeURIComponent(username)}`;

export function capsuleUrl(
  o: { greeting: string; name: string; subtitle: string; shape: string; animations: boolean },
  p: Palette,
): string {
  const type = o.shape === 'wave' ? 'waving' : o.shape === 'gradient' ? 'rounded' : 'transparent';
  return `https://capsule-render.vercel.app/api?${qs({
    type,
    color: o.shape === 'minimal' ? bare(p.background) : `0:${bare(p.primary)},100:${bare(p.accent)}`,
    height: 220,
    section: 'header',
    text: o.name,
    fontSize: 56,
    fontColor: o.shape === 'minimal' ? bare(p.primary) : 'ffffff',
    fontAlignY: 36,
    desc: [o.greeting, o.subtitle].filter(Boolean).join(' · '),
    descAlignY: 58,
    descSize: 18,
    animation: o.animations ? 'fadeIn' : undefined,
  })}`;
}

export function typingSvgUrl(lines: string[], p: Palette, center: boolean): string {
  const encoded = lines.map((l) => encodeURIComponent(l)).join(';');
  return `https://readme-typing-svg.demolab.com?${qs({
    font: 'Fira Code',
    weight: 500,
    size: 22,
    pause: 1000,
    color: bare(p.primary),
    center,
    vCenter: true,
    width: 600,
  })}&lines=${encoded}`;
}

export const randomQuoteUrl = (dark: boolean) =>
  `https://quotes-github-readme.vercel.app/api?${qs({ type: 'horizontal', theme: dark ? 'dark' : 'light' })}`;

export const skillIconsUrl = (ids: string[], dark: boolean, perLine: number) =>
  `https://skillicons.dev/icons?${qs({ i: ids.join(','), theme: dark ? 'dark' : 'light', perline: perLine })}`;

/** shields.io static badge: `/badge/<message>-<color>`. */
export function shieldsBadge(message: string, color: string, style: BadgeStyle, logo?: string, logoColor = 'white'): string {
  const escaped = encodeURIComponent(message.replace(/-/g, '--').replace(/_/g, '__'));
  return `https://img.shields.io/badge/${escaped}-${bare(color)}?${qs({ style, logo, logoColor: logo ? logoColor : undefined })}`;
}

export function shieldsDynamicJson(url: string, query: string, label: string, color: string, style: BadgeStyle): string {
  return `https://img.shields.io/badge/dynamic/json?${qs({ url, query, label, color: bare(color), style })}`;
}

export function visitorCounterUrl(username: string, label: string, color: string, style: BadgeStyle): string {
  return `https://komarev.com/ghpvc/?${qs({ username, label, color: bare(color), style: style === 'social' ? 'flat' : style })}`;
}
