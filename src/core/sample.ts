/** Deterministic sample data so the preview looks real before any API call. */
import { languageColor } from './render/catalog';
import { seeded } from './random';
import type { ActivityEvent, Contributions, LiveData, NowPlaying, Post, RepoInfo, WakaTimeStats } from './types';

export function sampleContributions(seed = 'sample', today = new Date()): Contributions {
  const rand = seeded(seed);
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 364 - start.getUTCDay());
  const weeks: Contributions['weeks'] = [];
  let total = 0;
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    if (d.getUTCDay() === 0 || weeks.length === 0) weeks.push([]);
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
    const r = rand();
    const count = r < (weekend ? 0.55 : 0.25) ? 0 : Math.floor(rand() * (weekend ? 4 : 12)) + 1;
    total += count;
    const level = count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 9 ? 3 : 4;
    weeks[weeks.length - 1].push({ date: d.toISOString().slice(0, 10), count, level });
  }
  return { total, weeks };
}

const SAMPLE_REPOS: [string, string, string, number, number][] = [
  ['awesome-cli', 'A delightful command line toolkit for everyday developer chores.', 'TypeScript', 1284, 96],
  ['pixel-forge', 'Tiny canvas-based pixel art editor that runs entirely in the browser.', 'JavaScript', 642, 51],
  ['fast-kv', 'An embeddable key-value store written in Rust with zero dependencies.', 'Rust', 418, 22],
  ['dotfiles', 'My personal configuration for zsh, neovim and tmux.', 'Shell', 205, 34],
  ['ml-notebooks', 'Experiments and notes from learning machine learning.', 'Jupyter Notebook', 133, 12],
  ['go-tiny-http', 'Minimal HTTP router for Go services.', 'Go', 87, 9],
];

export function sampleRepos(username: string): RepoInfo[] {
  const owner = username || 'your-username';
  return SAMPLE_REPOS.map(([name, description, language, stars, forks], i) => ({
    name,
    description,
    url: `https://github.com/${owner}/${name}`,
    stars,
    forks,
    language,
    languageColor: languageColor(language),
    topics: [],
    isFork: false,
    isPrivate: false,
    pushedAt: new Date(Date.UTC(2026, 9, 28 - i * 3)).toISOString(),
  }));
}

export function samplePosts(): Post[] {
  return [
    { title: 'Building a README generator with React and SVG', url: 'https://dev.to/', date: '2026-11-02' },
    { title: 'What I learned shipping my first open-source library', url: 'https://dev.to/', date: '2026-10-14' },
    { title: 'GitHub Actions tricks for profile READMEs', url: 'https://dev.to/', date: '2026-09-21' },
    { title: 'Designing color palettes that pass WCAG', url: 'https://dev.to/', date: '2026-08-30' },
    { title: 'A gentle introduction to Rust ownership', url: 'https://dev.to/', date: '2026-07-11' },
  ];
}

export function sampleWakaTime(): WakaTimeStats {
  return {
    range: 'last_7_days',
    totalText: '32 hrs 14 mins',
    languages: [
      { name: 'TypeScript', text: '14 hrs 2 mins', percent: 43.6 },
      { name: 'Rust', text: '7 hrs 40 mins', percent: 23.8 },
      { name: 'Markdown', text: '4 hrs 5 mins', percent: 12.7 },
      { name: 'YAML', text: '3 hrs 11 mins', percent: 9.9 },
      { name: 'Shell', text: '1 hr 52 mins', percent: 5.8 },
      { name: 'Other', text: '1 hr 24 mins', percent: 4.2 },
    ],
  };
}

export function sampleNowPlaying(): NowPlaying {
  return { track: 'Midnight City', artist: 'M83', album: 'Hurry Up, We’re Dreaming', url: 'https://www.last.fm/', playing: true };
}

export function sampleEvents(now = new Date()): ActivityEvent[] {
  const ago = (h: number) => new Date(now.getTime() - h * 3600_000).toISOString();
  return [
    { kind: 'push', repo: 'you/awesome-cli', text: 'Pushed 4 commits to you/awesome-cli', date: ago(2) },
    { kind: 'merge', repo: 'you/pixel-forge', text: 'Merged PR #42: Add animated SVG export', date: ago(9) },
    { kind: 'release', repo: 'you/fast-kv', text: 'Released v1.4.0 of you/fast-kv', date: ago(26) },
    { kind: 'star', repo: 'vercel/next.js', text: 'Starred vercel/next.js', date: ago(40) },
    { kind: 'issue', repo: 'you/dotfiles', text: 'Opened issue #7: Support fish shell', date: ago(73) },
    { kind: 'review', repo: 'friend/project', text: 'Reviewed PR #128 in friend/project', date: ago(120) },
  ];
}

export function sampleLiveData(username = ''): LiveData {
  const repos = sampleRepos(username);
  const totals = new Map<string, number>();
  for (const r of repos) totals.set(r.language, (totals.get(r.language) ?? 0) + r.stars);
  const sum = [...totals.values()].reduce((a, b) => a + b, 0);
  return {
    source: 'sample',
    profile: {
      login: username || 'your-username',
      name: username || 'Your Name',
      bio: 'I build developer tools and write about the web.',
      avatarUrl: username ? `https://avatars.githubusercontent.com/${username}?s=200` : 'https://avatars.githubusercontent.com/u/9919?s=200',
      htmlUrl: `https://github.com/${username || 'your-username'}`,
      blog: '',
      twitter: '',
      company: '',
      location: '',
      followers: 321,
      following: 42,
      publicRepos: repos.length,
      createdAt: '2016-04-01T00:00:00Z',
    },
    repos,
    languages: [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, size]) => ({ name, size, color: languageColor(name), percent: (size / sum) * 100 })),
    stats: { stars: 2769, forks: 224, repos: repos.length, followers: 321, commits: 1452, prs: 187, issues: 96, contributedTo: 34 },
    contributions: sampleContributions(username || 'sample'),
    posts: {},
    wakatime: {},
    nowPlaying: {},
    custom: {},
    icons: {},
    events: sampleEvents(),
    errors: [],
  };
}
