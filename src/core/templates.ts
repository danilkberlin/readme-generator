/** Ready-made starting points. Applying one keeps the username and is undoable. */
import { createBlock, createDoc } from './document';
import { applyTheme } from './themes';
import type { Block, Layout, ReadmeDoc } from './types';

export interface Template {
  id: string;
  name: string;
  emoji: string;
  description: string;
  build: (username: string) => ReadmeDoc;
}

function doc(username: string, blocks: Block[], themeId: string, layout: Layout = 'single', extra: Partial<ReadmeDoc['style']> = {}): ReadmeDoc {
  const d = createDoc(username, blocks);
  d.style = { ...applyTheme(d.style, themeId), layout, ...extra };
  return d;
}

export const TEMPLATES: Template[] = [
  {
    id: 'developer',
    name: 'Developer showcase',
    emoji: '🚀',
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
    emoji: '🪶',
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
    emoji: '🧑‍🔧',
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
    emoji: '✍️',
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
    emoji: '📈',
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
    emoji: '🌃',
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
    emoji: '📄',
    description: 'Start from scratch',
    build: (u) => doc(u, [], 'github'),
  },
];
