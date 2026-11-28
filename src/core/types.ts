/** Core document model shared by the editor UI, the generator and the CLI. */

export type BlockType =
  | 'header'
  | 'about'
  | 'techStack'
  | 'githubStats'
  | 'topLanguages'
  | 'projects'
  | 'socials'
  | 'latestPosts'
  | 'contributionGraph'
  | 'quote'
  | 'visitorCounter'
  | 'wakatime'
  | 'nowPlaying'
  | 'customApi'
  | 'markdown'
  | 'divider'
  | 'terminal'
  | 'yearStats'
  | 'streak'
  | 'rhythm'
  | 'trophies'
  | 'level'
  | 'activity'
  | 'skills'
  | 'footer'
  | 'statsBoard'
  | 'heartbeat'
  | 'localTime';

export type Align = 'left' | 'center' | 'right';
export type Size = 'sm' | 'md' | 'lg';
/** Column placement, only used by the two-column layout. */
export type Column = 'full' | 'left' | 'right';

export type BlockProps = Record<string, unknown>;

export interface Block<P extends BlockProps = BlockProps> {
  id: string;
  type: BlockType;
  align: Align;
  size: Size;
  column: Column;
  hidden?: boolean;
  props: P;
}

export interface Palette {
  primary: string;
  accent: string;
  background: string;
  text: string;
}

export type BadgeStyle = 'flat' | 'flat-square' | 'plastic' | 'for-the-badge' | 'social';
export type Layout = 'single' | 'two-column' | 'centered';
/** `auto` emits <picture> elements so images follow the viewer's GitHub theme. */
export type ThemeMode = 'auto' | 'light' | 'dark';
/** `svg`: cards are generated locally (palette baked in) and committed as files.
 *  `service`: cards are served by public services (github-readme-stats, …). */
export type CardMode = 'svg' | 'service';
/** `images`: section titles and text-heavy blocks are rendered as animated images too. */
export type TextMode = 'markdown' | 'images';
export type HeadingEffect = 'gradient' | 'glitch' | 'neon' | 'typewriter' | 'wave';

export interface StyleSettings {
  themeId: string;
  palettes: { light: Palette; dark: Palette };
  badgeStyle: BadgeStyle;
  layout: Layout;
  themeMode: ThemeMode;
  cardMode: CardMode;
  animations: boolean;
  /** Corner radius for generated SVG cards. */
  radius: number;
  textMode: TextMode;
  headingEffect: HeadingEffect;
  /** Snow in December, pumpkins in October, confetti on your GitHub anniversary… */
  seasonal: boolean;
}

export interface ReadmeDoc {
  version: 1;
  username: string;
  blocks: Block[];
  style: StyleSettings;
  /** Folder (relative to repo root) where generated SVG assets are written. */
  assetsDir: string;
}

/* ------------------------------------------------------------------------- */
/* Live data                                                                  */
/* ------------------------------------------------------------------------- */

export interface Profile {
  login: string;
  name: string;
  bio: string;
  avatarUrl: string;
  htmlUrl: string;
  blog: string;
  twitter: string;
  company: string;
  location: string;
  followers: number;
  following: number;
  publicRepos: number;
  createdAt: string;
}

export interface RepoInfo {
  name: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  language: string;
  languageColor: string;
  topics: string[];
  isFork: boolean;
  isPrivate: boolean;
  pushedAt: string;
}

export interface LanguageStat {
  name: string;
  color: string;
  /** Bytes (token mode) or number of repositories (public mode). */
  size: number;
  percent: number;
}

export interface GitHubStats {
  stars: number;
  forks: number;
  repos: number;
  followers: number;
  commits?: number;
  prs?: number;
  issues?: number;
  contributedTo?: number;
}

export interface ContributionDay {
  date: string;
  count: number;
  /** 0..4 like GitHub's contribution levels. */
  level: number;
}

export interface Contributions {
  total: number;
  weeks: ContributionDay[][];
}

export interface Post {
  title: string;
  url: string;
  date: string;
}

export interface WakaTimeStats {
  range: string;
  totalText: string;
  languages: { name: string; text: string; percent: number }[];
}

export interface NowPlaying {
  track: string;
  artist: string;
  album: string;
  url: string;
  playing: boolean;
}

export interface ActivityEvent {
  kind: 'push' | 'pr' | 'merge' | 'issue' | 'star' | 'create' | 'release' | 'fork' | 'review' | 'comment';
  repo: string;
  text: string;
  date: string;
}

export type DataSource = 'sample' | 'public' | 'token';

export interface LiveData {
  source: DataSource;
  fetchedAt?: string;
  profile?: Profile;
  repos?: RepoInfo[];
  languages?: LanguageStat[];
  stats?: GitHubStats;
  contributions?: Contributions;
  /** Per-block data keyed by block id. */
  posts: Record<string, Post[]>;
  wakatime: Record<string, WakaTimeStats>;
  nowPlaying: Record<string, NowPlaying>;
  custom: Record<string, unknown>;
  /** simple-icons path data keyed by slug. */
  icons: Record<string, string>;
  events?: ActivityEvent[];
  /** Avatar embedded as a data: URI for SVG cards (deck hero). */
  avatarDataUri?: string;
  errors: string[];
  rateLimit?: { remaining: number; limit: number; reset: number };
}

export interface Tokens {
  github?: string;
  wakatime?: string;
  lastfm?: string;
}
