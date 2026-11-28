/** Ready-made starting points. Applying one keeps the username and is undoable. */
import { createBlock, createDoc } from './document';
import { applyTheme } from './themes';
import type { Block, Layout, ReadmeDoc } from './types';

export interface Template {
  id: string;
  name: string;
  /** Icon name from the editor's SVG icon set. */
  icon: string;
  description: string;
  /** Turn on the nightly GitHub Action when this template is applied. */
  nightly?: boolean;
  build: (username: string) => ReadmeDoc;
}

function doc(username: string, blocks: Block[], themeId: string, layout: Layout = 'single', extra: Partial<ReadmeDoc['style']> = {}): ReadmeDoc {
  const d = createDoc(username, blocks);
  d.style = { ...applyTheme(d.style, themeId), layout, ...extra };
  return d;
}

export const TEMPLATES: Template[] = [
  {
    id: 'deck',
    name: 'Command deck',
    icon: 'terminal',
    description: 'Dark dotted cards, avatar orbit, stats board, heatmap, heartbeat, clock. Rebuilt nightly',
    nightly: true,
    build: (u) =>
      doc(
        u,
        [
          createBlock('header', { bannerShape: 'deck', typingLines: 'Software engineer\nOpen-source contributor\nBuilding developer tools', timeZone: 'UTC' }, { align: 'center' }),
          createBlock('socials', { title: '', display: 'pills', links: [{ network: 'github', value: '' }, { network: 'linkedin', value: '' }, { network: 'website', value: '' }] }, { align: 'center' }),
          createBlock('statsBoard', {}, { align: 'center', size: 'lg' }),
          createBlock('contributionGraph', { display: 'deck' }, { align: 'center', size: 'lg' }),
          createBlock('heartbeat', {}, { align: 'center', size: 'lg' }),
          createBlock('topLanguages', { layout: 'deck', count: 6 }, { align: 'center', size: 'lg' }),
          createBlock(
            'terminal',
            {
              windowTitle: '{login}@github: ~ — zsh',
              script: '$ whoami\n{name} — {bio}\n$ cat profile.json\n{ "login": "{login}", "repos": {repos}, "followers": {followers}, "stars": {stars} }\n$ uptime\non github for {years} years · {contributions} contributions this year\n$ ls ~/stack\n{languages}',
              statusBar: true,
            },
            { align: 'center', size: 'lg' },
          ),
          createBlock('streak', {}, { align: 'center', size: 'lg' }),
          createBlock('localTime', { timeZone: 'UTC', workStart: 9, workEnd: 18 }, { align: 'center', size: 'lg' }),
          createBlock('footer', { variant: 'barcode', text: 'rebuilt every night' }),
        ],
        'crimson',
        'single',
        { textMode: 'images', animations: true, cardMode: 'svg', themeMode: 'auto', seasonal: false },
      ),
  },
  {
    id: 'animated',
    name: 'Animated showcase',
    icon: 'sparkles',
    description: 'Images & GIFs only — aurora hero, 3D city, snake GIF, trophies, carousel. Rebuilt nightly',
    nightly: true,
    build: (u) =>
      doc(
        u,
        [
          createBlock('header', { bannerShape: 'aurora', subtitle: 'Building things for the web · Open-source enthusiast' }, { align: 'center' }),
          createBlock('terminal', { title: '⚡ About me' }, { align: 'center', size: 'lg' }),
          createBlock('techStack', { title: '🛠️ Tech stack', display: 'marquee', items: ['typescript', 'javascript', 'react', 'nextjs', 'nodejs', 'python', 'go', 'rust', 'docker', 'kubernetes', 'postgresql', 'redis', 'graphql', 'git', 'linux', 'figma'] }, { align: 'center' }),
          createBlock('skills', { title: '🕸️ Skills' }, { align: 'center', size: 'lg' }),
          createBlock('yearStats', { title: '🎯 The year in numbers' }, { align: 'center', size: 'lg' }),
          createBlock('contributionGraph', { title: '🐍 Contribution snake', display: 'snake-gif' }, { align: 'center', size: 'lg' }),
          createBlock('contributionGraph', { title: '🏙️ Contribution city', display: 'city' }, { align: 'center', size: 'lg' }),
          createBlock('streak', { title: '🔥 Streak' }, { align: 'center', size: 'lg' }),
          createBlock('rhythm', { title: '📅 Coding rhythm' }, { align: 'center', size: 'lg' }),
          createBlock('topLanguages', { title: '🪐 Language universe', layout: 'orbit', count: 7 }, { align: 'center', size: 'lg' }),
          createBlock('trophies', { title: '🏆 Trophies' }, { align: 'center', size: 'lg' }),
          createBlock('level', { title: '⭐ Developer level' }, { align: 'center', size: 'lg' }),
          createBlock('projects', { title: '📌 Featured projects', display: 'carousel', count: 5 }, { align: 'center', size: 'lg' }),
          createBlock('activity', { title: '📡 Live activity' }, { align: 'center', size: 'lg' }),
          createBlock('latestPosts', { title: '📝 Latest posts', source: 'devto', count: 4 }, { align: 'center' }),
          createBlock('quote', { variant: 'daily' }, { align: 'center' }),
          createBlock('socials', { title: '🤝 Connect', display: 'badges', links: [{ network: 'github', value: '' }, { network: 'linkedin', value: '' }, { network: 'x', value: '' }, { network: 'website', value: '' }] }, { align: 'center' }),
          createBlock('visitorCounter', {}, { align: 'center' }),
          createBlock('footer'),
        ],
        'dark',
        'single',
        { textMode: 'images', headingEffect: 'gradient', seasonal: true, animations: true, cardMode: 'svg', themeMode: 'auto' },
      ),
  },
  {
    id: 'developer',
    name: 'Developer showcase',
    icon: 'rocket',
    description: 'Banner, stack, stats side by side, contributions and projects',
    build: (u) =>
      doc(
        u,
        [
          createBlock('header', { bannerShape: 'wave' }),
          createBlock('about'),
          createBlock('techStack', { items: ['typescript', 'react', 'nextjs', 'nodejs', 'postgresql', 'docker', 'aws', 'git'] }),
          createBlock('githubStats', {}, { column: 'left', align: 'center' }),
          createBlock('topLanguages', {}, { column: 'right', align: 'center' }),
          createBlock('contributionGraph'),
          createBlock('projects', { display: 'cards', count: 4 }),
          createBlock('socials'),
          createBlock('visitorCounter', {}, { align: 'center' }),
        ],
        'github',
        'two-column',
      ),
  },
  {
    id: 'minimal',
    name: 'Minimal',
    icon: 'feather',
    description: 'Just text, a short list and links',
    build: (u) =>
      doc(
        u,
        [
          createBlock('header', { variant: 'text', greeting: 'Hi, I’m' }, { align: 'left', size: 'md' }),
          createBlock('about', { title: '' }),
          createBlock('projects', { display: 'list', count: 3, title: 'Things I made' }),
          createBlock('socials', { title: '', display: 'links' }),
        ],
        'minimal',
      ),
  },
  {
    id: 'maintainer',
    name: 'Open-source maintainer',
    icon: 'wrench',
    description: 'Typing header, top repositories and activity',
    build: (u) =>
      doc(
        u,
        [
          createBlock('header', { variant: 'typing', typingLines: 'Maintaining open-source tools\nReviewing PRs since forever\nIssues welcome!' }),
          createBlock('projects', { display: 'cards', count: 6, title: '📦 Projects I maintain' }, { size: 'lg' }),
          createBlock('githubStats', {}, { align: 'center' }),
          createBlock('contributionGraph', { display: 'heatmap' }),
          createBlock('markdown', { content: '### 💖 Support\n\nIf my projects help you, consider sponsoring or starring them ⭐' }),
          createBlock('socials', { display: 'icons' }, { align: 'center' }),
        ],
        'nord',
        'centered',
      ),
  },
  {
    id: 'writer',
    name: 'Writer & blogger',
    icon: 'pen',
    description: 'Latest posts, a quote and socials',
    build: (u) =>
      doc(
        u,
        [
          createBlock('header', { bannerShape: 'gradient', subtitle: 'I write about code, tools and careers' }),
          createBlock('about', { items: [{ emoji: '📝', text: 'Writing weekly on **dev.to**' }, { emoji: '🎤', text: 'Occasional conference speaker' }] }),
          createBlock('latestPosts', { source: 'devto', count: 5 }),
          createBlock('quote', { variant: 'card', text: 'Write the docs you wish you had.', author: 'Every maintainer' }, { align: 'center' }),
          createBlock('socials', { links: [{ network: 'devto', value: '' }, { network: 'medium', value: '' }, { network: 'x', value: '' }] }),
        ],
        'sunset',
      ),
  },
  {
    id: 'data',
    name: 'Data scientist',
    icon: 'trendingUp',
    description: 'Python stack, language bars and WakaTime',
    build: (u) =>
      doc(
        u,
        [
          createBlock('header', { bannerShape: 'minimal', subtitle: 'Data scientist · ML engineer' }),
          createBlock('about', { items: [{ emoji: '🔬', text: 'Working on **forecasting models**' }, { emoji: '📚', text: 'Learning **MLOps**' }] }),
          createBlock('techStack', { items: ['python', 'pandas', 'numpy', 'jupyter', 'sklearn', 'pytorch', 'tensorflow', 'postgresql'], display: 'icons' }),
          createBlock('topLanguages', { layout: 'bars', colors: 'palette' }, { column: 'left' }),
          createBlock('wakatime', {}, { column: 'right' }),
          createBlock('projects', { display: 'table', count: 5 }),
          createBlock('socials', { links: [{ network: 'kaggle', value: '' }, { network: 'linkedin', value: '' }] }),
        ],
        'ocean',
        'two-column',
      ),
  },
  {
    id: 'neon',
    name: 'Neon terminal',
    icon: 'zap',
    description: 'Animated neon cards, music and a random quote',
    build: (u) =>
      doc(
        u,
        [
          createBlock('header', { variant: 'typing', typingLines: 'console.log("hello, world")\nBuilding in public\nShipping at night' }),
          createBlock('techStack', { items: ['rust', 'go', 'typescript', 'linux', 'neovim', 'docker', 'kubernetes'], display: 'icons' }, { align: 'center' }),
          createBlock('githubStats', {}, { align: 'center' }),
          createBlock('contributionGraph', { display: 'heatmap' }, { align: 'center' }),
          createBlock('nowPlaying', { provider: 'lastfm' }, { align: 'center' }),
          createBlock('divider', { variant: 'wave' }),
          createBlock('quote', { variant: 'random' }, { align: 'center' }),
        ],
        'neon',
        'single',
        { themeMode: 'dark' },
      ),
  },
  {
    id: 'blank',
    name: 'Blank',
    icon: 'file',
    description: 'Start from scratch',
    build: (u) => doc(u, [], 'github'),
  },
];
