/** Derived metrics: streaks, rhythm, trophies and a playful developer level. */
import type { ContributionDay, Contributions, LiveData } from './types';

export interface Streaks {
  current: number;
  currentStart?: string;
  longest: number;
  longestStart?: string;
  longestEnd?: string;
  total: number;
  activeDays: number;
}

const days = (c: Contributions): ContributionDay[] => c.weeks.flat().sort((a, b) => a.date.localeCompare(b.date));

export function streaks(c: Contributions, now = new Date()): Streaks {
  const all = days(c);
  const today = now.toISOString().slice(0, 10);
  const list = all.filter((d) => d.date <= today);
  let longest = 0;
  let longestStart: string | undefined;
  let longestEnd: string | undefined;
  let run = 0;
  let runStart: string | undefined;
  for (const d of list) {
    if (d.count > 0) {
      if (run === 0) runStart = d.date;
      run++;
      if (run > longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = d.date;
      }
    } else run = 0;
  }
  // Current streak may end yesterday if nothing has been pushed yet today.
  let current = 0;
  let currentStart: string | undefined;
  let i = list.length - 1;
  if (i >= 0 && list[i].count === 0 && list[i].date === today) i--;
  for (; i >= 0 && list[i].count > 0; i--) {
    current++;
    currentStart = list[i].date;
  }
  return { current, currentStart, longest, longestStart, longestEnd, total: c.total, activeDays: list.filter((d) => d.count > 0).length };
}

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function weekdayTotals(c: Contributions): number[] {
  const totals = [0, 0, 0, 0, 0, 0, 0];
  for (const d of days(c)) totals[new Date(`${d.date}T00:00:00Z`).getUTCDay()] += d.count;
  return totals;
}

export function monthTotals(c: Contributions): { label: string; total: number }[] {
  const map = new Map<string, number>();
  for (const d of days(c)) map.set(d.date.slice(0, 7), (map.get(d.date.slice(0, 7)) ?? 0) + d.count);
  return [...map.entries()].slice(-12).map(([ym, total]) => ({ label: MONTHS[Number(ym.slice(5, 7)) - 1], total }));
}

/* ------------------------------------------------------------------------- */

export type Rank = 'SS' | 'S' | 'A+' | 'A' | 'B' | 'C' | '?';
const RANKS: Rank[] = ['C', 'B', 'A', 'A+', 'S', 'SS'];

export interface Trophy {
  id: string;
  title: string;
  icon: string;
  label: string;
  value: number;
  rank: Rank;
  /** Value needed for the next rank (undefined at max rank). */
  next?: number;
}

const SCALES: { id: string; title: string; icon: string; label: string; steps: number[] }[] = [
  { id: 'stars', title: 'Stargazer', icon: '⭐', label: 'stars', steps: [1, 10, 50, 100, 500, 1000] },
  { id: 'commits', title: 'Committer', icon: '🧱', label: 'commits', steps: [10, 100, 300, 600, 1000, 2000] },
  { id: 'prs', title: 'Pull Shark', icon: '🦈', label: 'pull requests', steps: [1, 10, 25, 50, 100, 300] },
  { id: 'issues', title: 'Issue Hunter', icon: '🎯', label: 'issues', steps: [1, 10, 25, 50, 100, 300] },
  { id: 'followers', title: 'Influencer', icon: '📣', label: 'followers', steps: [1, 10, 50, 100, 500, 1000] },
  { id: 'repos', title: 'Repo Builder', icon: '📦', label: 'repositories', steps: [1, 5, 10, 25, 50, 100] },
  { id: 'contributions', title: 'Contributor', icon: '🌱', label: 'contributions', steps: [50, 200, 500, 1000, 2000, 4000] },
  { id: 'streak', title: 'On Fire', icon: '🔥', label: 'day streak', steps: [3, 7, 14, 30, 60, 100] },
  { id: 'years', title: 'Veteran', icon: '🛡️', label: 'years on GitHub', steps: [1, 2, 4, 6, 8, 10] },
  { id: 'languages', title: 'Polyglot', icon: '🗣️', label: 'languages', steps: [1, 3, 5, 8, 12, 16] },
];

export function accountYears(live: LiveData, now = new Date()): number {
  const created = live.profile?.createdAt ? new Date(live.profile.createdAt) : undefined;
  return created && !Number.isNaN(created.getTime()) ? Math.floor((now.getTime() - created.getTime()) / (365.25 * 864e5)) : 0;
}

export function trophies(live: LiveData, now = new Date()): Trophy[] {
  const s = live.stats;
  const values: Record<string, number> = {
    stars: s?.stars ?? 0,
    commits: s?.commits ?? 0,
    prs: s?.prs ?? 0,
    issues: s?.issues ?? 0,
    followers: live.profile?.followers ?? s?.followers ?? 0,
    repos: s?.repos ?? 0,
    contributions: live.contributions?.total ?? 0,
    streak: live.contributions ? streaks(live.contributions, now).longest : 0,
    years: accountYears(live, now),
    languages: live.languages?.length ?? 0,
  };
  return SCALES.map((scale) => {
    const value = values[scale.id];
    const reached = scale.steps.filter((t) => value >= t).length;
    return {
      id: scale.id,
      title: scale.title,
      icon: scale.icon,
      label: scale.label,
      value,
      rank: reached === 0 ? '?' : RANKS[reached - 1],
      next: scale.steps[reached],
    };
  });
}

export interface Level {
  level: number;
  xp: number;
  floor: number;
  next: number;
  title: string;
}

const TITLES: [number, string][] = [
  [45, 'Octoverse Titan'],
  [30, 'Open Source Legend'],
  [20, 'Refactor Sage'],
  [15, 'Merge Wizard'],
  [10, 'Commit Knight'],
  [5, 'Bug Squasher'],
  [1, 'Hello World Hatchling'],
];

export function level(live: LiveData): Level {
  const s = live.stats;
  const xp =
    (live.contributions?.total ?? s?.commits ?? 0) * 10 +
    (s?.stars ?? 0) * 15 +
    (s?.prs ?? 0) * 25 +
    (s?.issues ?? 0) * 10 +
    (live.profile?.followers ?? s?.followers ?? 0) * 20 +
    (s?.repos ?? 0) * 30;
  const lvl = Math.floor(Math.sqrt(xp / 120)) + 1;
  return {
    level: lvl,
    xp,
    floor: 120 * (lvl - 1) ** 2,
    next: 120 * lvl ** 2,
    title: TITLES.find(([min]) => lvl >= min)?.[1] ?? TITLES[TITLES.length - 1][1],
  };
}
