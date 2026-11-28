import type { Align, BlockProps, BlockType, CardMode, Size } from '../types';

/* ------------------------------------------------------------------------- */
/* Settings-form schema                                                       */
/* ------------------------------------------------------------------------- */

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldContext {
  cardMode: CardMode;
}

interface FieldBase {
  key: string;
  label: string;
  help?: string;
  showIf?: (props: BlockProps, ctx: FieldContext) => boolean;
}

export type Field =
  | (FieldBase & { kind: 'text'; placeholder?: string })
  | (FieldBase & { kind: 'textarea'; rows?: number; placeholder?: string; monospace?: boolean })
  | (FieldBase & { kind: 'number'; min?: number; max?: number; step?: number })
  | (FieldBase & {
      kind: 'select';
      options: FieldOption[];
      /** Pick with rendered previews of each option instead of a dropdown. */
      visual?: boolean;
    })
  | (FieldBase & { kind: 'toggle' })
  | (FieldBase & { kind: 'tech' })
  | (FieldBase & {
      kind: 'list';
      itemLabel: string;
      itemFields: Field[];
      newItem: () => Record<string, unknown>;
    });

export type BlockCategory = 'Intro' | 'GitHub' | 'Content' | 'Integrations' | 'Misc';

export interface BlockMeta {
  type: BlockType;
  label: string;
  icon: string;
  description: string;
  category: BlockCategory;
  defaults: () => BlockProps;
  fields: Field[];
  align?: Align;
  size?: Size;
  /** Whether the "size" control is meaningful for this block. */
  sizable?: boolean;
  /** Block renders an image card that can be generated as SVG or served by a service. */
  card?: boolean;
}

const opt = (...pairs: [string, string][]): FieldOption[] => pairs.map(([value, label]) => ({ value, label }));
const is = (key: string, ...values: unknown[]) => (props: BlockProps) => values.includes(props[key]);
const titleField: Field = { kind: 'text', key: 'title', label: 'Section title', placeholder: 'Leave empty to hide' };

export const SOCIAL_NETWORK_OPTIONS = opt(
  ['github', 'GitHub'],
  ['linkedin', 'LinkedIn'],
  ['x', 'X / Twitter'],
  ['mastodon', 'Mastodon'],
  ['bluesky', 'Bluesky'],
  ['youtube', 'YouTube'],
  ['twitch', 'Twitch'],
  ['devto', 'dev.to'],
  ['medium', 'Medium'],
  ['hashnode', 'Hashnode'],
  ['stackoverflow', 'Stack Overflow'],
  ['telegram', 'Telegram'],
  ['discord', 'Discord'],
  ['instagram', 'Instagram'],
  ['kaggle', 'Kaggle'],
  ['leetcode', 'LeetCode'],
  ['website', 'Website'],
  ['email', 'Email'],
);

export const BLOCKS: BlockMeta[] = [
  {
    type: 'header',
    label: 'Header / banner',
    icon: 'banner',
    description: 'Greeting, name and a themed banner',
    category: 'Intro',
    align: 'center',
    size: 'lg',
    sizable: true,
    card: true,
    defaults: () => ({
      variant: 'banner',
      greeting: "Hi there 👋, I'm",
      name: '',
      subtitle: 'Software developer',
      bannerShape: 'wave',
      typingLines: 'Building things for the web\nOpen-source enthusiast\nAlways learning',
      showAvatar: false,
    }),
    fields: [
      { kind: 'select', key: 'variant', label: 'Style', options: opt(['banner', 'Banner image'], ['text', 'Text heading'], ['typing', 'Typing animation']), visual: true },
      { kind: 'text', key: 'greeting', label: 'Greeting' },
      { kind: 'text', key: 'name', label: 'Name', placeholder: 'Taken from your GitHub profile' },
      { kind: 'text', key: 'subtitle', label: 'Subtitle' },
      { kind: 'select', key: 'bannerShape', label: 'Banner effect', options: opt(['deck', 'Command deck (avatar orbit)'], ['aurora', 'Aurora (moving lights)'], ['particles', 'Starfield & meteors'], ['glitch', 'Glitch'], ['typewriter', 'Typewriter'], ['matrix', 'Matrix rain'], ['wave', 'Wave'], ['gradient', 'Gradient'], ['minimal', 'Minimal'], ['sunset', 'Retro sunset'], ['horizon', 'Neon horizon'], ['blueprint', 'Blueprint'], ['circuit', 'Circuit board'], ['waves', 'Ocean waves'], ['constellation', 'Constellation']), showIf: is('variant', 'banner'), visual: true },
      { kind: 'textarea', key: 'typingLines', label: 'Typing lines (one per line)', rows: 3, showIf: (p) => p.variant === 'typing' || p.bannerShape === 'typewriter' || p.bannerShape === 'deck' },
      { kind: 'text', key: 'timeZone', label: 'Time zone', placeholder: 'Europe/Berlin', help: 'Used for the greeting, date and clock (IANA name, defaults to UTC).', showIf: (p) => p.bannerShape === 'deck' },
      { kind: 'toggle', key: 'showAvatar', label: 'Show GitHub avatar' },
    ],
  },
  {
    type: 'about',
    label: 'About me',
    icon: 'user',
    description: 'Short bio and fun facts',
    category: 'Intro',
    defaults: () => ({
      title: 'About me',
      bio: '',
      items: [
        { emoji: '🔭', text: "I'm currently working on **something cool**" },
        { emoji: '🌱', text: "I'm currently learning **Rust**" },
        { emoji: '💬', text: 'Ask me about **TypeScript, React, Node.js**' },
        { emoji: '⚡', text: 'Fun fact: I build README generators for fun' },
      ],
    }),
    fields: [
      titleField,
      { kind: 'textarea', key: 'bio', label: 'Bio (Markdown)', rows: 3, placeholder: 'Taken from your GitHub bio when empty' },
      {
        kind: 'list',
        key: 'items',
        label: 'Facts',
        itemLabel: 'fact',
        newItem: () => ({ emoji: '✨', text: '' }),
        itemFields: [
          { kind: 'text', key: 'emoji', label: 'Emoji' },
          { kind: 'text', key: 'text', label: 'Text (Markdown)' },
        ],
      },
    ],
  },
  {
    type: 'terminal',
    label: 'Terminal',
    icon: 'terminal',
    description: 'Typing terminal with live stats',
    category: 'Intro',
    card: true,
    sizable: true,
    defaults: () => ({
      title: '',
      windowTitle: '~/{login} — zsh',
      script: '$ whoami\n{name} · {location}\n$ cat stats.json\n{ "stars": {stars}, "repos": {repos}, "followers": {followers} }\n$ ls languages/\n{languages}\n$ echo $NOW\n🚀 Building things on GitHub for {years} years',
      loop: true,
    }),
    fields: [
      titleField,
      { kind: 'text', key: 'windowTitle', label: 'Window title' },
      {
        kind: 'textarea',
        key: 'script',
        label: 'Script',
        rows: 9,
        monospace: true,
        help: 'Lines starting with "$ " are typed as commands. Placeholders: {name} {login} {bio} {location} {stars} {repos} {followers} {commits} {prs} {issues} {contributions} {topLanguage} {languages} {years} {date}',
      },
      { kind: 'toggle', key: 'loop', label: 'Replay forever' },
      { kind: 'toggle', key: 'statusBar', label: 'tmux-style status bar' },
    ],
  },
  {
    type: 'skills',
    label: 'Skills radar',
    icon: 'radar',
    description: 'Radar chart of your skill levels',
    category: 'Intro',
    card: true,
    sizable: true,
    size: 'lg',
    defaults: () => ({
      title: '',
      cardTitle: 'Skill radar',
      skills: [
        { name: 'Frontend', level: 92 },
        { name: 'Backend', level: 80 },
        { name: 'DevOps', level: 65 },
        { name: 'Design', level: 55 },
        { name: 'Data', level: 60 },
        { name: 'Mobile', level: 45 },
      ],
    }),
    fields: [
      titleField,
      { kind: 'text', key: 'cardTitle', label: 'Card title' },
      {
        kind: 'list',
        key: 'skills',
        label: 'Skills',
        itemLabel: 'skill',
        newItem: () => ({ name: 'New skill', level: 50 }),
        itemFields: [
          { kind: 'text', key: 'name', label: 'Name' },
          { kind: 'number', key: 'level', label: 'Level (0–100)', min: 0, max: 100 },
        ],
      },
    ],
  },
  {
    type: 'techStack',
    label: 'Tech stack',
    icon: 'cpu',
    description: 'Badges or icons for your tools',
    category: 'Intro',
    defaults: () => ({ title: 'Tech stack', items: ['typescript', 'react', 'nodejs', 'docker', 'postgresql', 'git'], display: 'badges', colorMode: 'brand', perLine: 8 }),
    fields: [
      titleField,
      { kind: 'tech', key: 'items', label: 'Technologies' },
      { kind: 'select', key: 'display', label: 'Display', options: opt(['marquee', 'Scrolling marquee'], ['grid', 'Floating icon grid'], ['badges', 'Badges (shields.io)'], ['icons', 'Icons (skillicons.dev)']), visual: true },
      { kind: 'select', key: 'colorMode', label: 'Badge colors', options: opt(['brand', 'Brand colors'], ['palette', 'Palette primary']), showIf: is('display', 'badges') },
      { kind: 'number', key: 'perLine', label: 'Icons per line', min: 3, max: 15, showIf: is('display', 'icons') },
    ],
  },
  {
    type: 'githubStats',
    label: 'GitHub stats',
    icon: 'barChart',
    description: 'Stars, commits, PRs and issues card',
    category: 'GitHub',
    sizable: true,
    card: true,
    defaults: () => ({ title: '', cardTitle: '', showStars: true, showCommits: true, showPRs: true, showIssues: true, showContribs: true, showFollowers: false, includePrivate: false }),
    fields: [
      titleField,
      { kind: 'text', key: 'cardTitle', label: 'Card title', placeholder: "<name>'s GitHub stats" },
      { kind: 'toggle', key: 'showStars', label: 'Total stars' },
      { kind: 'toggle', key: 'showCommits', label: 'Commits (this year)' },
      { kind: 'toggle', key: 'showPRs', label: 'Pull requests' },
      { kind: 'toggle', key: 'showIssues', label: 'Issues' },
      { kind: 'toggle', key: 'showContribs', label: 'Contributed to' },
      { kind: 'toggle', key: 'showFollowers', label: 'Followers' },
      { kind: 'toggle', key: 'includePrivate', label: 'Count private contributions' },
    ],
  },
  {
    type: 'topLanguages',
    label: 'Top languages',
    icon: 'pie',
    description: 'Most used languages across your repos',
    category: 'GitHub',
    sizable: true,
    card: true,
    defaults: () => ({ title: '', cardTitle: '', count: 6, layout: 'compact', colors: 'language', exclude: '' }),
    fields: [
      titleField,
      { kind: 'text', key: 'cardTitle', label: 'Card title', placeholder: 'Most used languages' },
      { kind: 'number', key: 'count', label: 'Languages to show', min: 2, max: 12 },
      { kind: 'select', key: 'colors', label: 'Bar colors', options: opt(['language', 'Language colors'], ['palette', 'Palette gradient']), showIf: (_, ctx) => ctx.cardMode === 'svg' },
      { kind: 'select', key: 'layout', label: 'Layout', options: opt(['deck', 'Deck donut + bars'], ['orbit', 'Orbiting planets'], ['donut', 'Animated donut'], ['compact', 'Compact (stacked bar)'], ['bars', 'Bars']), visual: true },
      { kind: 'text', key: 'exclude', label: 'Exclude languages', placeholder: 'HTML, CSS' },
    ],
  },
  {
    type: 'projects',
    label: 'Projects',
    icon: 'folder',
    description: 'Featured repositories',
    category: 'GitHub',
    sizable: true,
    card: true,
    defaults: () => ({ title: 'Featured projects', source: 'auto', count: 4, display: 'cards', includeForks: false, repos: [] }),
    fields: [
      titleField,
      { kind: 'select', key: 'source', label: 'Repositories', options: opt(['auto', 'Top starred (automatic)'], ['manual', 'Pick manually']) },
      { kind: 'number', key: 'count', label: 'How many', min: 1, max: 12, showIf: is('source', 'auto') },
      { kind: 'toggle', key: 'includeForks', label: 'Include forks', showIf: is('source', 'auto') },
      {
        kind: 'list',
        key: 'repos',
        label: 'Repositories',
        itemLabel: 'repository',
        showIf: is('source', 'manual'),
        newItem: () => ({ repo: '', description: '' }),
        itemFields: [
          { kind: 'text', key: 'repo', label: 'Repo (name or owner/name)' },
          { kind: 'text', key: 'description', label: 'Description override' },
        ],
      },
      { kind: 'select', key: 'display', label: 'Display', options: opt(['carousel', 'Animated carousel'], ['cards', 'Cards'], ['table', 'Table'], ['list', 'List']), visual: true },
    ],
  },
  {
    type: 'yearStats',
    label: 'Year in numbers',
    icon: 'target',
    description: 'Animated rings with rolling counters',
    category: 'GitHub',
    card: true,
    sizable: true,
    size: 'lg',
    defaults: () => ({ title: '', cardTitle: '' }),
    fields: [titleField, { kind: 'text', key: 'cardTitle', label: 'Card title', placeholder: 'Optional' }],
  },
  {
    type: 'streak',
    label: 'Streak',
    icon: 'flame',
    description: 'Current & longest streak with a living flame',
    category: 'GitHub',
    card: true,
    sizable: true,
    defaults: () => ({ title: '' }),
    fields: [titleField],
  },
  {
    type: 'rhythm',
    label: 'Coding rhythm',
    icon: 'calendar',
    description: 'Busiest weekday and monthly activity',
    category: 'GitHub',
    card: true,
    sizable: true,
    size: 'lg',
    defaults: () => ({ title: '' }),
    fields: [titleField],
  },
  {
    type: 'statsBoard',
    label: 'Stats board',
    icon: 'barChart',
    description: 'Rolling counters and a year-progress ring',
    category: 'GitHub',
    card: true,
    sizable: true,
    size: 'lg',
    defaults: () => ({ title: '' }),
    fields: [titleField],
  },
  {
    type: 'heartbeat',
    label: 'Heartbeat',
    icon: 'activity',
    description: 'Last 90 days as a pulsing ECG line',
    category: 'GitHub',
    card: true,
    sizable: true,
    size: 'lg',
    defaults: () => ({ title: '' }),
    fields: [titleField],
  },
  {
    type: 'localTime',
    label: 'Local time',
    icon: 'clock',
    description: 'Clock, time zone and working hours',
    category: 'Intro',
    card: true,
    sizable: true,
    size: 'lg',
    defaults: () => ({ title: '', timeZone: 'UTC', place: '', workStart: 9, workEnd: 18 }),
    fields: [
      titleField,
      { kind: 'text', key: 'timeZone', label: 'Time zone', placeholder: 'Europe/Berlin', help: 'IANA time zone name. The image shows the time of the nightly build.' },
      { kind: 'text', key: 'place', label: 'Place label', placeholder: 'Berlin, DE' },
      { kind: 'number', key: 'workStart', label: 'Work starts (hour)', min: 0, max: 23 },
      { kind: 'number', key: 'workEnd', label: 'Work ends (hour)', min: 1, max: 24 },
    ],
  },
  {
    type: 'trophies',
    label: 'Trophies',
    icon: 'trophy',
    description: 'Achievements with shining ranks',
    category: 'GitHub',
    card: true,
    sizable: true,
    size: 'lg',
    defaults: () => ({ title: '', showLocked: true }),
    fields: [titleField, { kind: 'toggle', key: 'showLocked', label: 'Show locked trophies' }],
  },
  {
    type: 'level',
    label: 'Developer level',
    icon: 'star',
    description: 'XP bar and a level title',
    category: 'GitHub',
    card: true,
    sizable: true,
    size: 'lg',
    defaults: () => ({ title: '' }),
    fields: [titleField],
  },
  {
    type: 'activity',
    label: 'Recent activity',
    icon: 'radio',
    description: 'Live feed of pushes, PRs, stars and releases',
    category: 'GitHub',
    card: true,
    sizable: true,
    size: 'lg',
    defaults: () => ({ title: '', cardTitle: 'Recent activity', count: 6 }),
    fields: [titleField, { kind: 'text', key: 'cardTitle', label: 'Card title' }, { kind: 'number', key: 'count', label: 'Events', min: 3, max: 10 }],
  },
  {
    type: 'socials',
    label: 'Socials',
    icon: 'link',
    description: 'Links to your profiles',
    category: 'Intro',
    defaults: () => ({
      title: 'Connect with me',
      display: 'badges',
      links: [
        { network: 'linkedin', value: '' },
        { network: 'x', value: '' },
        { network: 'website', value: '' },
      ],
    }),
    fields: [
      titleField,
      { kind: 'select', key: 'display', label: 'Display', options: opt(['pills', 'Deck pills (logo + handle)'], ['badges', 'Badges'], ['icons', 'Icons'], ['links', 'Text links']), visual: true },
      {
        kind: 'list',
        key: 'links',
        label: 'Links',
        itemLabel: 'link',
        newItem: () => ({ network: 'github', value: '' }),
        itemFields: [
          { kind: 'select', key: 'network', label: 'Network', options: SOCIAL_NETWORK_OPTIONS },
          { kind: 'text', key: 'value', label: 'Username or URL' },
        ],
      },
    ],
  },
  {
    type: 'latestPosts',
    label: 'Latest posts',
    icon: 'rss',
    description: 'From dev.to, Medium or any RSS feed',
    category: 'Content',
    defaults: () => ({ title: 'Latest blog posts', source: 'devto', handle: '', feedUrl: '', count: 5, showDate: true }),
    fields: [
      titleField,
      { kind: 'select', key: 'source', label: 'Source', options: opt(['devto', 'dev.to'], ['medium', 'Medium'], ['rss', 'RSS / Atom feed']) },
      { kind: 'text', key: 'handle', label: 'Username', placeholder: 'Defaults to your GitHub username', showIf: is('source', 'devto', 'medium') },
      { kind: 'text', key: 'feedUrl', label: 'Feed URL', placeholder: 'https://example.com/feed.xml', showIf: is('source', 'rss') },
      { kind: 'number', key: 'count', label: 'Posts', min: 1, max: 10 },
      { kind: 'toggle', key: 'showDate', label: 'Show dates' },
    ],
  },
  {
    type: 'contributionGraph',
    label: 'Contribution graph',
    icon: 'grid',
    description: 'Animated wave, snake, 3D city or heatmap',
    category: 'GitHub',
    sizable: true,
    card: true,
    size: 'lg',
    defaults: () => ({ title: '', cardTitle: '', display: 'wave' }),
    fields: [
      titleField,
      { kind: 'text', key: 'cardTitle', label: 'Card title', placeholder: 'Generated from your stats', showIf: (props) => ['heatmap', 'wave', 'snake', 'city'].includes(String(props.display)) },
      { kind: 'select', key: 'display', label: 'Display', options: opt(['deck', 'Deck heatmap (best day + scanning beam)'], ['wave', 'Animated wave'], ['snake', 'Snake eating contributions'], ['snake-gif', 'Snake (GIF animation)'], ['city', '3D isometric city'], ['heatmap', 'Classic heatmap'], ['activity', 'Activity line (service)'], ['streak', 'Streak stats (service)']), visual: true },
    ],
  },
  {
    type: 'quote',
    label: 'Quote',
    icon: 'quote',
    description: 'A quote you like',
    category: 'Content',
    sizable: true,
    card: true,
    defaults: () => ({ text: 'Talk is cheap. Show me the code.', author: 'Linus Torvalds', variant: 'card' }),
    fields: [
      { kind: 'select', key: 'variant', label: 'Style', options: opt(['daily', 'Quote of the day (changes nightly)'], ['card', 'Card image'], ['blockquote', 'Blockquote'], ['random', 'Random dev quote (service)']), visual: true },
      { kind: 'textarea', key: 'text', label: 'Quote', rows: 3, showIf: is('variant', 'card', 'blockquote') },
      { kind: 'text', key: 'author', label: 'Author', showIf: is('variant', 'card', 'blockquote') },
    ],
  },
  {
    type: 'visitorCounter',
    label: 'Visitor counter',
    icon: 'eye',
    description: 'Profile views badge',
    category: 'Misc',
    defaults: () => ({ label: 'Profile views' }),
    fields: [{ kind: 'text', key: 'label', label: 'Label' }],
  },
  {
    type: 'wakatime',
    label: 'WakaTime',
    icon: 'clock',
    description: 'Coding time by language',
    category: 'Integrations',
    sizable: true,
    card: true,
    defaults: () => ({ title: 'This week I spent my time on', wakaUser: '', range: 'last_7_days', count: 5 }),
    fields: [
      titleField,
      { kind: 'text', key: 'wakaUser', label: 'WakaTime username', placeholder: 'Defaults to your GitHub username' },
      { kind: 'select', key: 'range', label: 'Range', options: opt(['last_7_days', 'Last 7 days'], ['last_30_days', 'Last 30 days'], ['last_6_months', 'Last 6 months'], ['last_year', 'Last year'], ['all_time', 'All time']) },
      { kind: 'number', key: 'count', label: 'Languages', min: 1, max: 10 },
    ],
  },
  {
    type: 'nowPlaying',
    label: 'Now playing',
    icon: 'music',
    description: 'Spotify or Last.fm',
    category: 'Integrations',
    sizable: true,
    card: true,
    defaults: () => ({ title: '', provider: 'lastfm', lastfmUser: '', spotifyImageUrl: '', link: '' }),
    fields: [
      titleField,
      { kind: 'select', key: 'provider', label: 'Provider', options: opt(['lastfm', 'Last.fm'], ['spotify', 'Spotify (image service)']) },
      { kind: 'text', key: 'lastfmUser', label: 'Last.fm username', showIf: is('provider', 'lastfm') },
      {
        kind: 'text',
        key: 'spotifyImageUrl',
        label: 'Spotify card image URL',
        placeholder: 'https://<your-deployment>.vercel.app/api/spotify',
        help: 'Spotify needs OAuth, so use a self-hosted now-playing image service (e.g. novatorem).',
        showIf: is('provider', 'spotify'),
      },
      { kind: 'text', key: 'link', label: 'Link (optional)', placeholder: 'https://open.spotify.com/user/…' },
    ],
  },
  {
    type: 'customApi',
    label: 'Custom API',
    icon: 'puzzle',
    description: 'Any JSON API mapped to text',
    category: 'Integrations',
    defaults: () => ({ title: '', url: '', mode: 'text', template: '', badgeLabel: 'value', badgeQuery: '$.value' }),
    fields: [
      titleField,
      { kind: 'text', key: 'url', label: 'JSON URL', placeholder: 'https://api.github.com/repos/vercel/next.js' },
      { kind: 'select', key: 'mode', label: 'Render as', options: opt(['text', 'Text from template (snapshot)'], ['live-badge', 'Live badge (shields.io dynamic)']) },
      {
        kind: 'textarea',
        key: 'template',
        label: 'Template',
        rows: 3,
        monospace: true,
        placeholder: '⭐ {{stargazers_count}} stars · {{owner.login}}',
        help: 'Use {{path.to.field}} or {{items[0].name}} placeholders.',
        showIf: is('mode', 'text'),
      },
      { kind: 'text', key: 'badgeLabel', label: 'Badge label', showIf: is('mode', 'live-badge') },
      { kind: 'text', key: 'badgeQuery', label: 'JSONPath', placeholder: '$.stargazers_count', showIf: is('mode', 'live-badge') },
    ],
  },
  {
    type: 'footer',
    label: 'Footer',
    icon: 'wave',
    description: 'Animated wave with “last updated” stamp',
    category: 'Misc',
    card: true,
    defaults: () => ({ text: 'Thanks for visiting ✨', showUpdated: true, variant: 'wave' }),
    fields: [
      { kind: 'select', key: 'variant', label: 'Style', options: opt(['wave', 'Gradient wave'], ['barcode', 'Deck barcode']), visual: true },
      { kind: 'text', key: 'text', label: 'Text' },
      { kind: 'toggle', key: 'showUpdated', label: 'Show “updated” date (nightly refresh)' },
    ],
  },
  {
    type: 'markdown',
    label: 'Custom Markdown',
    icon: 'pen',
    description: 'Write any Markdown or HTML',
    category: 'Misc',
    defaults: () => ({ content: '' }),
    fields: [{ kind: 'textarea', key: 'content', label: 'Markdown', rows: 10, monospace: true }],
  },
  {
    type: 'divider',
    label: 'Divider',
    icon: 'minus',
    description: 'Line, spacer or an animated separator',
    category: 'Misc',
    card: true,
    defaults: () => ({ variant: 'line' }),
    fields: [{ kind: 'select', key: 'variant', label: 'Style', visual: true, options: opt(['line', 'Horizontal rule'], ['space', 'Empty space'], ['wave', 'Gradient line'], ['zigzag', 'Flowing zig-zag'], ['pulse', 'Heartbeat pulse'], ['dots', 'Dot wave'], ['stripes', 'Retro stripes'], ['sparkles', 'Sparkles'], ['circuit', 'Circuit trace']) }],
  },
];

const META_BY_TYPE = new Map(BLOCKS.map((b) => [b.type, b]));

export function getBlockMeta(type: BlockType): BlockMeta {
  const meta = META_BY_TYPE.get(type);
  if (!meta) throw new Error(`Unknown block type: ${type}`);
  return meta;
}

export const isBlockType = (value: unknown): value is BlockType =>
  typeof value === 'string' && META_BY_TYPE.has(value as BlockType);

export const BLOCK_CATEGORIES: BlockCategory[] = ['Intro', 'GitHub', 'Content', 'Integrations', 'Misc'];
