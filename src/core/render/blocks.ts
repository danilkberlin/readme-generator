/** Markdown renderers for every block type. */
import { mix, safeColor } from '../color';
import { samplePosts, sampleNowPlaying, sampleWakaTime } from '../sample';
import {
  bannerSvg,
  dividerSvg,
  heatmapSvg,
  languagesSvg,
  nowPlayingSvg,
  quoteSvg,
  repoSvg,
  statsSvg,
  wakatimeSvg,
  type StatsOptions,
} from '../svg/cards';
import type { Block, BlockType, GitHubStats, LanguageStat, RepoInfo } from '../types';
import { level, monthTotals, streaks, trophies, weekdayTotals } from '../metrics';
import { levelSvg, rhythmSvg, streakSvg, trophiesSvg, yearStatsSvg } from '../svg/gamify';
import { citySvg, snakeSvg, waveHeatmapSvg } from '../svg/graph';
import { snakeGif } from '../gif/snake';
import { headingSvg } from '../svg/heading';
import { marqueeSvg, techGridSvg } from '../svg/showcase';
import { activitySvg } from '../svg/activity';
import { carouselSvg } from '../svg/carousel';
import { donutSvg, orbitSvg } from '../svg/languages';
import { radarSvg } from '../svg/radar';
import { currentSeason, footerSvg, heroSvg, type HeroShape, seasonalOverlay } from '../svg/hero';
import { isPackHeroShape, packHeroSvg } from '../svg/heroPack';
import { isPackDivider, packDividerSvg } from '../svg/dividerPack';
import { quoteOfTheDay } from '../quotes';
import { deckHeroSvg } from '../svg/deckHero';
import { pillSvg, statsBoardSvg, type BoardTile } from '../svg/deckStats';
import { deckHeatmapSvg, heartbeatSvg } from '../svg/deckGraphs';
import { barcodeFooterSvg, clockSvg, deckLanguagesSvg } from '../svg/deckMisc';
import { localTime } from '../clock';
import { parseScript, postRowSvg, terminalSvg, type TermLine } from '../svg/terminal';
import { fillPlaceholders, stripMarkdown } from './placeholders';
import { getTech, SOCIALS, socialUrl } from './catalog';
import {
  assetName,
  bool,
  card,
  gifAsset,
  list,
  num,
  type RenderContext,
  sizeWidth,
  str,
  svgAsset,
  themedImage,
} from './context';
import { escapeHtml, escapeMdLabel, heading, img, joinBlocks, link, mdUrl } from './html';
import * as svc from './services';
import { renderTemplate } from './template';

type Renderer = (block: Block, ctx: RenderContext) => string;

/** Section title: Markdown heading, or an animated heading image in image-only mode. */
const HERO_SHAPES: HeroShape[] = ['aurora', 'particles', 'glitch', 'typewriter', 'matrix', 'deck'];

const imageMode = (ctx: RenderContext) => ctx.style.textMode === 'images';

/** Editor hint for unconfigured blocks; hidden in image-only mode (no static text). */
const hint = (ctx: RenderContext, text: string) => (imageMode(ctx) ? '' : `_${text}_`);
/** Unconfigured block: hint in Markdown mode, nothing at all in image-only mode. */
const emptyState = (block: Block, ctx: RenderContext, text: string) => (imageMode(ctx) ? '' : joinBlocks(sectionTitle(block, ctx), hint(ctx, text)));

/** Terminal card image used by the Terminal block and by text blocks in image-only mode. */
function terminalImage(block: Block, ctx: RenderContext, kind: string, title: string, lines: TermLine[], loop = true, statusBar?: { left: string; right: string }): string {
  return svgAsset(ctx, {
    name: assetName(block, kind),
    alt: lines.map((l) => l.text).join(' · ').slice(0, 120) || title,
    width: sizeWidth(block.size, 760),
    render: (style) => terminalSvg({ title, lines, loop, statusBar }, style),
  });
}

function sectionTitle(block: Block, ctx?: RenderContext): string {
  const title = str(block.props.title).trim();
  if (!title) return '';
  if (!ctx || ctx.style.textMode !== 'images') return heading(title);
  return svgAsset(ctx, {
    name: assetName(block, 'title'),
    alt: title,
    width: '100%',
    render: (style) => headingSvg({ text: title, effect: ctx.style.headingEffect, align: block.align, framed: ctx.style.themeMode !== 'auto' }, style),
  });
}

/* ------------------------------------------------------------------------- */

const header: Renderer = (block, ctx) => {
  const p = block.props;
  const name = str(p.name) || ctx.displayName;
  const greeting = str(p.greeting);
  const subtitle = str(p.subtitle);
  const variant = str(p.variant, 'banner');
  const avatar =
    bool(p.showAvatar) && ctx.live.profile?.avatarUrl
      ? img({ src: ctx.live.profile.avatarUrl, alt: name, width: block.size === 'sm' ? 80 : block.size === 'lg' ? 140 : 110 })
      : '';

  if (variant === 'text' && !imageMode(ctx)) {
    const level = block.size === 'sm' ? 3 : block.size === 'md' ? 2 : 1;
    return joinBlocks(avatar, heading(`${greeting} ${name}`.trim(), level), subtitle && `**${subtitle}**`);
  }

  const lines = str(p.typingLines)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const season = ctx.style.seasonal ? currentSeason(ctx.now, ctx.live.profile?.createdAt) : null;
  const heroShape = (variant === 'typing' && imageMode(ctx) ? 'typewriter' : str(p.bannerShape)) as HeroShape;
  if ((variant === 'banner' || (variant === 'typing' && imageMode(ctx))) && HERO_SHAPES.includes(heroShape)) {
    const hero = svgAsset(ctx, {
      name: assetName(block, `hero-${heroShape}`),
      alt: `${greeting} ${name}`.trim(),
      width: '100%',
      render: (style) =>
        heroShape === 'deck'
          ? deckHeroSvg(
              {
                name,
                roles: lines.length ? lines : [subtitle || 'Software engineer'],
                now: ctx.now,
                timeZone: str(p.timeZone, 'UTC'),
                avatar: ctx.live.avatarDataUri,
                initials: name.split(/\s+/).map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase() || '?',
              },
              style,
            )
          : heroSvg(
          { shape: heroShape, greeting, name, subtitle, typingLines: lines, align: block.align, seed: `${ctx.username}:${block.id}`, overlay: seasonalOverlay(season, 1200, 280, block.id) },
          style,
        ),
    });
    return joinBlocks(hero, avatar);
  }

  const packShape = str(p.bannerShape);
  if (variant === 'banner' && isPackHeroShape(packShape)) {
    const hero = svgAsset(ctx, {
      name: assetName(block, `hero-${packShape}`),
      alt: `${greeting} ${name}`.trim(),
      width: '100%',
      render: (style) =>
        packHeroSvg(
          { shape: packShape, greeting, name, subtitle, align: block.align, seed: `${ctx.username}:${block.id}`, login: ctx.username, now: ctx.now, overlay: seasonalOverlay(season, 1200, 280, block.id) },
          style,
        ),
    });
    return joinBlocks(hero, avatar);
  }

  if (variant === 'typing') {
    const typing = themedImage(ctx, {
      alt: 'Typing SVG',
      src: (palette) => svc.typingSvgUrl(lines.length ? lines : [subtitle || 'Hello world'], palette, block.align === 'center'),
    });
    return joinBlocks(avatar, imageMode(ctx) ? '' : heading(`${greeting} ${name}`.trim(), 1), typing);
  }

  const shape = (variant === 'text' ? 'minimal' : str(p.bannerShape, 'wave')) as 'wave' | 'gradient' | 'minimal';
  const banner = card(ctx, {
    name: assetName(block, 'banner'),
    alt: `${greeting} ${name}`.trim(),
    width: '100%',
    svg: (style) => {
      const svg = bannerSvg({ greeting, name, subtitle, shape, align: block.align }, style);
      const overlay = seasonalOverlay(season, 1200, shape === 'minimal' ? 200 : 260, block.id);
      return overlay ? svg.replace(/<\/svg>\s*$/, `${overlay}</svg>`) : svg;
    },
    service: (palette) => svc.capsuleUrl({ greeting, name, subtitle, shape, animations: ctx.style.animations }, palette),
  });
  return joinBlocks(banner, avatar);
};

const about: Renderer = (block, ctx) => {
  const p = block.props;
  const bio = str(p.bio) || ctx.live.profile?.bio || '';
  const items = list<{ emoji?: string; text?: string }>(p.items)
    .filter((i) => str(i.text).trim())
    .map((i) => `- ${str(i.emoji) ? `${str(i.emoji)} ` : ''}${str(i.text)}`)
    .join('\n');
  if (imageMode(ctx)) {
    const lines: TermLine[] = [{ kind: 'cmd', text: 'cat about.md' }];
    if (bio) lines.push({ kind: 'out', text: stripMarkdown(bio) });
    for (const i of list<{ emoji?: string; text?: string }>(p.items)) {
      if (str(i.text).trim()) lines.push({ kind: 'out', text: `${str(i.emoji)} ${stripMarkdown(str(i.text))}`.trim() });
    }
    return joinBlocks(sectionTitle(block, ctx), terminalImage(block, ctx, 'about', `~/${ctx.username}/about.md`, lines));
  }
  return joinBlocks(sectionTitle(block, ctx), bio, items);
};

const terminal: Renderer = (block, ctx) => {
  const p = block.props;
  const lines = parseScript(fillPlaceholders(str(p.script), ctx)).filter((l, i, all) => l.text.trim() || i < all.length - 1);
  const t = localTime(ctx.now, 'UTC');
  const bar = bool(p.statusBar)
    ? {
        left: `[${ctx.username}] 0:zsh*`,
        right: `git:main · ${fillPlaceholders('{followers}', ctx)} followers · ${t.timeText} ${ctx.now.toISOString().slice(0, 10)}`,
      }
    : undefined;
  return joinBlocks(sectionTitle(block, ctx), terminalImage(block, ctx, 'terminal', fillPlaceholders(str(p.windowTitle, '~ — zsh'), ctx), lines, bool(p.loop, true), bar));
};

const techStack: Renderer = (block, ctx) => {
  const p = block.props;
  const ids = list<string>(p.items).filter((x) => typeof x === 'string');
  if (!ids.length) return emptyState(block, ctx, 'Add technologies in the block settings.');
  if (str(p.display) === 'marquee' || str(p.display) === 'grid') {
    const techs = ids.map((id) => {
      const tech = getTech(id);
      return { label: tech.label, color: tech.color, path: ctx.live.icons[tech.logo] };
    });
    const grid = str(p.display) === 'grid';
    const image = svgAsset(ctx, {
      name: assetName(block, grid ? 'tech-grid' : 'tech-marquee'),
      alt: ids.map((id) => getTech(id).label).join(', '),
      width: grid ? undefined : '100%',
      render: (style) => (grid ? techGridSvg(techs, style) : marqueeSvg(techs, style)),
    });
    return joinBlocks(sectionTitle(block, ctx), image);
  }
  if (str(p.display) === 'icons') {
    const icons = ids.map((id) => getTech(id).icon).filter((x): x is string => !!x);
    const perLine = num(p.perLine, 8);
    const image = themedImage(ctx, {
      alt: ids.map((id) => getTech(id).label).join(', '),
      src: (_, v) => svc.skillIconsUrl([...new Set(icons)], v === 'dark', perLine),
    });
    return joinBlocks(sectionTitle(block, ctx), image);
  }
  const palette = ctx.style.palettes[ctx.style.themeMode === 'dark' ? 'dark' : 'light'];
  const usePalette = str(p.colorMode) === 'palette';
  const badges = ids
    .map((id) => {
      const tech = getTech(id);
      return img({
        src: svc.shieldsBadge(tech.label, usePalette ? palette.primary : tech.color, ctx.style.badgeStyle, tech.logo),
        alt: tech.label,
      });
    })
    .join(' ');
  return joinBlocks(sectionTitle(block, ctx), badges);
};

function statsData(ctx: RenderContext): GitHubStats {
  return ctx.live.stats ?? { stars: 0, forks: 0, repos: 0, followers: 0 };
}

const githubStats: Renderer = (block, ctx) => {
  const p = block.props;
  const title = str(p.cardTitle) || `${ctx.displayName}'s GitHub stats`;
  const rows: StatsOptions['rows'] = [];
  if (bool(p.showStars, true)) rows.push({ key: 'stars', label: 'Total stars earned' });
  if (bool(p.showCommits, true)) rows.push({ key: 'commits', label: `Commits (${new Date().getFullYear()})` });
  if (bool(p.showPRs, true)) rows.push({ key: 'prs', label: 'Pull requests' });
  if (bool(p.showIssues, true)) rows.push({ key: 'issues', label: 'Issues' });
  if (bool(p.showContribs, true)) rows.push({ key: 'contributedTo', label: 'Contributed to' });
  if (bool(p.showFollowers)) rows.push({ key: 'followers', label: 'Followers' });
  const hide = [
    !bool(p.showStars, true) && 'stars',
    !bool(p.showCommits, true) && 'commits',
    !bool(p.showPRs, true) && 'prs',
    !bool(p.showIssues, true) && 'issues',
    !bool(p.showContribs, true) && 'contribs',
  ].filter((x): x is string => !!x);
  const image = card(ctx, {
    name: assetName(block, 'stats'),
    alt: title,
    width: sizeWidth(block.size, 495),
    href: `https://github.com/${ctx.username}`,
    svg: (style) => statsSvg({ title, rows }, statsData(ctx), style),
    service: (palette) =>
      svc.statsCardUrl(ctx.username, palette, ctx.style.radius, { hide, title: str(p.cardTitle), includePrivate: bool(p.includePrivate) }),
  });
  return joinBlocks(sectionTitle(block, ctx), image);
};

export function pickLanguages(langs: LanguageStat[], count: number, exclude: string[], usePalette?: { from: string; to: string }): LanguageStat[] {
  const excluded = new Set(exclude.map((x) => x.trim().toLowerCase()).filter(Boolean));
  const kept = langs.filter((l) => !excluded.has(l.name.toLowerCase())).slice(0, count);
  const total = kept.reduce((sum, l) => sum + l.size, 0) || 1;
  return kept.map((l, i) => ({
    ...l,
    percent: (l.size / total) * 100,
    color: usePalette ? mix(usePalette.from, usePalette.to, kept.length > 1 ? i / (kept.length - 1) : 0) : safeColor(l.color, '#8b949e'),
  }));
}

const topLanguages: Renderer = (block, ctx) => {
  const p = block.props;
  const count = num(p.count, 6);
  const exclude = str(p.exclude).split(',');
  const rawLayout = str(p.layout);
  if (rawLayout === 'deck') {
    const owned = (ctx.live.repos ?? []).filter((r) => !r.isFork).length;
    const footnote = ctx.live.source === 'token' ? `by bytes across ${owned} owned repositories` : `by primary language of ${owned} repositories`;
    return joinBlocks(
      sectionTitle(block, ctx),
      svgAsset(ctx, {
        name: assetName(block, 'languages-deck'),
        alt: 'Languages',
        width: block.size === 'lg' ? '100%' : sizeWidth(block.size, 900),
        render: (style) => deckLanguagesSvg(pickLanguages(ctx.live.languages ?? [], count, exclude), footnote, style),
      }),
    );
  }
  if (rawLayout === 'donut' || rawLayout === 'orbit') {
    const title = str(p.cardTitle) || 'Most used languages';
    const langs = (style: { palette: { primary: string; accent: string } }) =>
      pickLanguages(ctx.live.languages ?? [], count, exclude, str(p.colors) === 'palette' ? { from: style.palette.primary, to: style.palette.accent } : undefined);
    return joinBlocks(
      sectionTitle(block, ctx),
      svgAsset(ctx, {
        name: assetName(block, `languages-${rawLayout}`),
        alt: title,
        width: sizeWidth(block.size, 860),
        render: (style) => (rawLayout === 'donut' ? donutSvg(title, langs(style), style) : orbitSvg(title, langs(style), style)),
      }),
    );
  }
  const layout = rawLayout === 'bars' ? 'bars' : 'compact';
  const title = str(p.cardTitle) || 'Most used languages';
  const image = card(ctx, {
    name: assetName(block, 'languages'),
    alt: title,
    width: sizeWidth(block.size, 350),
    svg: (style) =>
      languagesSvg(
        title,
        pickLanguages(
          ctx.live.languages ?? [],
          count,
          exclude,
          str(p.colors) === 'palette' ? { from: style.palette.primary, to: style.palette.accent } : undefined,
        ),
        layout,
        style,
      ),
    service: (palette) => svc.topLangsUrl(ctx.username, palette, ctx.style.radius, { count, layout, exclude: exclude.map((x) => x.trim()).filter(Boolean) }),
  });
  return joinBlocks(sectionTitle(block, ctx), image);
};

function resolveRepos(block: Block, ctx: RenderContext): { repo: RepoInfo; description: string }[] {
  const p = block.props;
  const all = ctx.live.repos ?? [];
  if (str(p.source) === 'manual') {
    return list<{ repo?: string; description?: string }>(p.repos)
      .filter((r) => str(r.repo).trim())
      .map((r) => {
        const full = str(r.repo).trim();
        const [owner, name] = full.includes('/') ? full.split('/', 2) : [ctx.username, full];
        const found = all.find((x) => x.name.toLowerCase() === name.toLowerCase());
        const repo: RepoInfo = found ?? {
          name,
          description: '',
          url: `https://github.com/${owner}/${name}`,
          stars: 0,
          forks: 0,
          language: '',
          languageColor: '#8b949e',
          topics: [],
          isFork: false,
          isPrivate: false,
          pushedAt: '',
        };
        return { repo: { ...repo, url: found?.url ?? `https://github.com/${owner}/${name}` }, description: str(r.description) || repo.description };
      });
  }
  return all
    .filter((r) => !r.isPrivate && (bool(p.includeForks) || !r.isFork))
    .filter((r) => r.name.toLowerCase() !== ctx.username.toLowerCase())
    .sort((a, b) => b.stars - a.stars)
    .slice(0, num(p.count, 4))
    .map((repo) => ({ repo, description: repo.description }));
}

const projects: Renderer = (block, ctx) => {
  const repos = resolveRepos(block, ctx);
  const display = imageMode(ctx) && ['list', 'table'].includes(str(block.props.display)) ? 'cards' : str(block.props.display, 'cards');
  if (!repos.length) return emptyState(block, ctx, 'No repositories yet — load live data or pick repositories manually.');
  if (display === 'carousel') {
    const image = svgAsset(ctx, {
      name: assetName(block, 'carousel'),
      alt: repos.map((r) => r.repo.name).join(', '),
      width: sizeWidth(block.size, 860),
      href: `https://github.com/${ctx.username}?tab=repositories`,
      render: (style) => carouselSvg(repos, style),
    });
    return joinBlocks(sectionTitle(block, ctx), image);
  }
  if (display === 'list') {
    const items = repos
      .map(({ repo, description }) => `- [**${escapeMdLabel(repo.name)}**](${mdUrl(repo.url)})${description ? ` — ${description}` : ''}${repo.stars ? ` ⭐ ${repo.stars}` : ''}`)
      .join('\n');
    return joinBlocks(sectionTitle(block, ctx), items);
  }
  if (display === 'table') {
    const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');
    const rows = repos
      .map(({ repo, description }) => `| [${escapeMdLabel(repo.name)}](${mdUrl(repo.url)}) | ${cell(description)} | ${cell(repo.language)} | ${repo.stars} |`)
      .join('\n');
    return joinBlocks(sectionTitle(block, ctx), `| Project | Description | Language | ⭐ |\n| --- | --- | --- | ---: |\n${rows}`);
  }
  const width = block.size === 'lg' ? '49%' : block.size === 'sm' ? 300 : 400;
  const cards = repos.map(({ repo, description }) => {
    const owner = repo.url.split('/').slice(-2, -1)[0] || ctx.username;
    return card(ctx, {
      name: assetName(block, `repo-${repo.name.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`),
      alt: repo.name,
      width,
      href: repo.url,
      svg: (style) => repoSvg(repo, description, style),
      service: (palette) => svc.pinCardUrl(owner, repo.name, palette, ctx.style.radius),
    });
  });
  return joinBlocks(sectionTitle(block, ctx), cards.join('\n'));
};

const socials: Renderer = (block, ctx) => {
  const p = block.props;
  const display = imageMode(ctx) && str(p.display) === 'links' ? 'badges' : str(p.display, 'badges');
  const links = list<{ network?: string; value?: string }>(p.links)
    .map((l) => ({ network: str(l.network, 'website'), value: str(l.value).trim() }))
    .map((l) => ({ ...l, value: l.value || (l.network === 'github' ? ctx.username : '') }))
    .filter((l) => l.value);
  if (!links.length) return emptyState(block, ctx, 'Add your profiles in the block settings.');
  const items = links.map((l, i) => {
    const net = SOCIALS[l.network] ?? SOCIALS.website;
    const url = socialUrl(l.network, l.value);
    if (display === 'links') return `[${net.label}](${mdUrl(url)})`;
    if (display === 'pills') {
      const handleText = url.replace(/^mailto:/, '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
      const shortHandle = l.network === 'github' || l.network === 'x' ? `@${l.value.replace(/^@/, '').split('/').pop()}` : l.network === 'linkedin' ? `in/${l.value.replace(/^.*\/in\//, '').replace(/\/$/, '')}` : handleText;
      return svgAsset(ctx, {
        name: assetName(block, `pill-${i}`),
        alt: `${net.label} ${shortHandle}`,
        href: url,
        width: 216,
        render: (style) =>
          pillSvg({ label: net.label, handle: shortHandle, iconPath: ctx.live.icons[net.logo], glyph: l.network === 'email' ? 'mail' : l.network === 'website' ? 'globe' : l.network === 'linkedin' ? 'linkedin' : 'link', index: i }, style),
      });
    }
    if (display === 'icons' && net.icon) {
      return themedImage(ctx, { alt: net.label, href: url, width: 40, src: (_, v) => svc.skillIconsUrl([net.icon!], v === 'dark', 1) });
    }
    return link(url, img({ src: svc.shieldsBadge(net.label, net.color, ctx.style.badgeStyle, net.logo), alt: net.label }));
  });
  return joinBlocks(sectionTitle(block, ctx), items.join(display === 'links' ? ' · ' : display === 'pills' ? ' ' : '\n'));
};

const latestPosts: Renderer = (block, ctx) => {
  const p = block.props;
  const posts = (ctx.live.posts[block.id] ?? (ctx.live.source === 'sample' ? samplePosts() : [])).slice(0, num(p.count, 5));
  if (!posts.length) return emptyState(block, ctx, 'No posts found yet.');
  const showDate = bool(p.showDate, true);
  if (imageMode(ctx)) {
    const rows = posts.map((post, i) =>
      svgAsset(ctx, {
        name: assetName(block, `post-${i + 1}`),
        alt: post.title,
        width: '100%',
        href: post.url,
        render: (style) => postRowSvg({ ...post, date: showDate ? post.date : '' }, i, style),
      }),
    );
    return joinBlocks(sectionTitle(block, ctx), rows.join('\n'));
  }
  const items = posts
    .map((post) => {
      const date = showDate && post.date ? ` <sub>${escapeHtml(post.date.slice(0, 10))}</sub>` : '';
      return `- [${escapeMdLabel(post.title)}](${mdUrl(post.url)})${date}`;
    })
    .join('\n');
  return joinBlocks(sectionTitle(block, ctx), items);
};

const contributionGraph: Renderer = (block, ctx) => {
  const display = str(block.props.display, 'heatmap');
  const width = sizeWidth(block.size, 800);
  let image: string;
  if (display === 'activity') {
    image = themedImage(ctx, { alt: 'Activity graph', width, src: (palette) => svc.activityGraphUrl(ctx.username, palette, ctx.style.radius) });
  } else if (display === 'streak') {
    image = themedImage(ctx, { alt: 'GitHub streak', width: sizeWidth(block.size, 495), src: (palette) => svc.streakUrl(ctx.username, palette, ctx.style.radius) });
  } else if (display === 'deck') {
    const data = ctx.live.contributions ?? { total: 0, weeks: [] };
    image = svgAsset(ctx, { name: assetName(block, 'contrib-deck'), alt: 'Contribution heatmap', width: block.size === 'lg' ? '100%' : sizeWidth(block.size, 900), render: (style) => deckHeatmapSvg(data, style) });
  } else if (display === 'snake-gif') {
    const data = ctx.live.contributions;
    image = data?.weeks.length
      ? gifAsset(ctx, { name: assetName(block, 'contrib-snake'), alt: 'Snake eating my contributions', width: block.size === 'lg' ? '100%' : sizeWidth(block.size, 562), render: (palette) => snakeGif(data, palette) })
      : svgAsset(ctx, { name: assetName(block, 'contrib-snake'), alt: 'Contribution snake', width: sizeWidth(block.size, 800), render: (style) => snakeSvg(str(block.props.cardTitle), { total: 0, weeks: [] }, style) });
  } else if (display === 'wave' || display === 'snake' || display === 'city') {
    const data = ctx.live.contributions ?? { total: 0, weeks: [] };
    const title = str(block.props.cardTitle);
    const render = { wave: waveHeatmapSvg, snake: snakeSvg, city: citySvg }[display];
    image = svgAsset(ctx, {
      name: assetName(block, `contrib-${display}`),
      alt: `Contribution graph (${display})`,
      width: block.size === 'lg' ? '100%' : sizeWidth(block.size, display === 'city' ? 820 : 790),
      render: (style) => render(title, data, style),
    });
  } else {
    const contributions = ctx.live.contributions;
    image = card(ctx, {
      name: assetName(block, 'contributions'),
      alt: 'Contribution graph',
      width,
      svg: (style) => heatmapSvg(str(block.props.cardTitle), contributions ?? { total: 0, weeks: [] }, style),
      service: (palette) => svc.ghChartUrl(ctx.username, palette),
    });
  }
  return joinBlocks(sectionTitle(block, ctx), image);
};

const quote: Renderer = (block, ctx) => {
  const p = block.props;
  const variant = str(p.variant, 'card');
  const daily = variant === 'daily' ? quoteOfTheDay(ctx.now) : undefined;
  const text = daily?.text ?? str(p.text).trim();
  const author = daily?.author ?? str(p.author).trim();
  if (variant === 'random') {
    return themedImage(ctx, { alt: 'Random dev quote', width: sizeWidth(block.size, 600), src: (_, v) => svc.randomQuoteUrl(v === 'dark') });
  }
  if (!imageMode(ctx) && !daily && (variant === 'blockquote' || ctx.style.cardMode === 'service')) {
    const body = text.split('\n').map((line) => `> ${line}`).join('\n');
    return `${body}${author ? `\n>\n> — **${author}**` : ''}`;
  }
  return svgAsset(ctx, { name: assetName(block, 'quote'), alt: `“${text}” — ${author}`, width: sizeWidth(block.size, 495), render: (style) => quoteSvg(text, author, style, daily ? `Quote of the day · ${ctx.now.toISOString().slice(0, 10)}` : undefined) });
};

const visitorCounter: Renderer = (block, ctx) => {
  const palette = ctx.style.palettes[ctx.style.themeMode === 'dark' ? 'dark' : 'light'];
  return img({ src: svc.visitorCounterUrl(ctx.username, str(block.props.label, 'Profile views'), palette.primary, ctx.style.badgeStyle), alt: 'Profile views' });
};

const wakatime: Renderer = (block, ctx) => {
  const p = block.props;
  const user = str(p.wakaUser) || ctx.username;
  const count = num(p.count, 5);
  const range = str(p.range, 'last_7_days');
  const data = ctx.live.wakatime[block.id] ?? sampleWakaTime();
  const image = card(ctx, {
    name: assetName(block, 'wakatime'),
    alt: 'WakaTime stats',
    width: sizeWidth(block.size, 495),
    href: `https://wakatime.com/@${user}`,
    svg: (style) => wakatimeSvg('Coding activity', data, count, style),
    service: (palette) => svc.wakatimeCardUrl(user, palette, ctx.style.radius, { count, range }),
  });
  return joinBlocks(sectionTitle(block, ctx), image);
};

const nowPlaying: Renderer = (block, ctx) => {
  const p = block.props;
  const href = str(p.link) || undefined;
  if (str(p.provider) === 'spotify') {
    const src = str(p.spotifyImageUrl).trim();
    return joinBlocks(sectionTitle(block, ctx), src ? link(href, img({ src, alt: 'Spotify now playing', width: sizeWidth(block.size, 400) })) : hint(ctx, 'Set a Spotify card image URL in the block settings.'));
  }
  const track = ctx.live.nowPlaying[block.id] ?? sampleNowPlaying();
  const lastfmUrl = href ?? (str(p.lastfmUser) ? `https://www.last.fm/user/${str(p.lastfmUser)}` : track.url);
  if (ctx.style.cardMode === 'service') {
    return joinBlocks(sectionTitle(block, ctx), `🎧 ${track.playing ? 'Now playing' : 'Last played'}: [**${escapeMdLabel(track.track)}** — ${escapeMdLabel(track.artist)}](${mdUrl(lastfmUrl)})`);
  }
  const image = svgAsset(ctx, { name: assetName(block, 'now-playing'), alt: `${track.track} by ${track.artist}`, width: sizeWidth(block.size, 495), href: lastfmUrl, render: (style) => nowPlayingSvg(track, style) });
  return joinBlocks(sectionTitle(block, ctx), image);
};

const customApi: Renderer = (block, ctx) => {
  const p = block.props;
  const url = str(p.url).trim();
  if (!url) return emptyState(block, ctx, 'Set a JSON URL in the block settings.');
  if (str(p.mode) === 'live-badge') {
    const palette = ctx.style.palettes[ctx.style.themeMode === 'dark' ? 'dark' : 'light'];
    return joinBlocks(sectionTitle(block, ctx), img({ src: svc.shieldsDynamicJson(url, str(p.badgeQuery, '$'), str(p.badgeLabel), palette.primary, ctx.style.badgeStyle), alt: str(p.badgeLabel, 'value') }));
  }
  const template = str(p.template) || '{{.}}';
  const data = ctx.live.custom[block.id];
  const text = data === undefined ? 'Data will appear here once the API is fetched.' : renderTemplate(template, data);
  if (imageMode(ctx)) {
    let host = url;
    try {
      host = new URL(url).host;
    } catch {
      /* keep raw */
    }
    const lines: TermLine[] = [{ kind: 'cmd', text: `curl -s ${host}` }, ...text.split('\n').map((t): TermLine => ({ kind: 'out', text: stripMarkdown(t) }))];
    return joinBlocks(sectionTitle(block, ctx), terminalImage(block, ctx, 'api', host, lines));
  }
  return joinBlocks(sectionTitle(block, ctx), data === undefined ? hint(ctx, 'Data will appear here once the API is fetched.') : text);
};

const markdown: Renderer = (block) => str(block.props.content);

const divider: Renderer = (block, ctx) => {
  const variant = str(block.props.variant, 'line');
  if (variant === 'space') return '<br />';
  if (variant === 'wave') return svgAsset(ctx, { name: assetName(block, 'divider'), alt: '', width: '100%', render: (style) => dividerSvg(style) });
  if (isPackDivider(variant)) return svgAsset(ctx, { name: assetName(block, `divider-${variant}`), alt: '', width: '100%', render: (style) => packDividerSvg(variant, style) });
  return '---';
};

/** Cards that need the contribution calendar fall back to an explanatory card without it. */
const noCalendar = (title: string) => (style: Parameters<typeof waveHeatmapSvg>[2]) => waveHeatmapSvg(title, { total: 0, weeks: [] }, style);

const yearStats: Renderer = (block, ctx) => {
  const s = ctx.live.stats;
  const items = [
    { label: 'Contributions', icon: '🌱', value: ctx.live.contributions?.total ?? s?.commits, target: 2000 },
    { label: 'Pull requests', icon: '🔀', value: s?.prs, target: 300 },
    { label: 'Stars earned', icon: '⭐', value: s?.stars, target: 1000 },
    { label: 'Followers', icon: '👥', value: ctx.live.profile?.followers ?? s?.followers, target: 1000 },
  ];
  return joinBlocks(
    sectionTitle(block, ctx),
    svgAsset(ctx, { name: assetName(block, 'year'), alt: 'Year in numbers', width: sizeWidth(block.size, 860), render: (style) => yearStatsSvg(str(block.props.cardTitle), items, style) }),
  );
};

const streak: Renderer = (block, ctx) => {
  const c = ctx.live.contributions;
  const first = c?.weeks.flat()[0]?.date;
  return joinBlocks(
    sectionTitle(block, ctx),
    svgAsset(ctx, {
      name: assetName(block, 'streak'),
      alt: c ? `Current streak: ${streaks(c, ctx.now).current} days` : 'Streak',
      width: sizeWidth(block.size, 760),
      render: c?.weeks.length ? (style) => streakSvg(streaks(c, ctx.now), style, first) : noCalendar('Streak'),
    }),
  );
};

const rhythm: Renderer = (block, ctx) => {
  const c = ctx.live.contributions;
  return joinBlocks(
    sectionTitle(block, ctx),
    svgAsset(ctx, {
      name: assetName(block, 'rhythm'),
      alt: 'Coding rhythm',
      width: sizeWidth(block.size, 860),
      render: c?.weeks.length ? (style) => rhythmSvg(weekdayTotals(c), monthTotals(c), style) : noCalendar('Coding rhythm'),
    }),
  );
};

const trophiesBlock: Renderer = (block, ctx) =>
  joinBlocks(
    sectionTitle(block, ctx),
    svgAsset(ctx, {
      name: assetName(block, 'trophies'),
      alt: 'GitHub trophies',
      width: sizeWidth(block.size, 860),
      render: (style) => trophiesSvg(trophies(ctx.live, ctx.now), style, bool(block.props.showLocked, true)),
    }),
  );

const levelBlock: Renderer = (block, ctx) => {
  const lv = level(ctx.live);
  return joinBlocks(
    sectionTitle(block, ctx),
    svgAsset(ctx, { name: assetName(block, 'level'), alt: `Level ${lv.level}: ${lv.title}`, width: sizeWidth(block.size, 860), render: (style) => levelSvg(lv, style) }),
  );
};

const activity: Renderer = (block, ctx) => {
  const events = (ctx.live.events ?? []).slice(0, num(block.props.count, 6));
  return joinBlocks(
    sectionTitle(block, ctx),
    svgAsset(ctx, {
      name: assetName(block, 'activity'),
      alt: events[0]?.text ?? 'Recent activity',
      width: sizeWidth(block.size, 860),
      href: `https://github.com/${ctx.username}?tab=overview`,
      render: (style) => activitySvg(events, style, ctx.now, str(block.props.cardTitle, 'Recent activity')),
    }),
  );
};

const skills: Renderer = (block, ctx) => {
  const items = list<{ name?: string; level?: number }>(block.props.skills)
    .filter((s) => str(s.name).trim())
    .map((s) => ({ name: str(s.name), level: num(s.level, 50) }));
  if (items.length < 3) return emptyState(block, ctx, 'Add at least three skills in the block settings.');
  return joinBlocks(
    sectionTitle(block, ctx),
    svgAsset(ctx, { name: assetName(block, 'skills'), alt: items.map((s) => `${s.name} ${s.level}`).join(', '), width: sizeWidth(block.size, 860), render: (style) => radarSvg(str(block.props.cardTitle, 'Skill radar'), items, style) }),
  );
};

const footer: Renderer = (block, ctx) => {
  const p = block.props;
  const updated = bool(p.showUpdated, true)
    ? `Updated ${ctx.now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })} · refreshed nightly by GitHub Actions`
    : undefined;
  const season = ctx.style.seasonal ? currentSeason(ctx.now, ctx.live.profile?.createdAt) : null;
  if (str(p.variant) === 'barcode') {
    const stamp = ctx.now.toISOString().replace('T', ' ').slice(0, 16);
    return svgAsset(ctx, {
      name: assetName(block, 'footer'),
      alt: str(p.text, 'Rebuilt every night'),
      width: '100%',
      render: (style) => barcodeFooterSvg({ now: ctx.now, title: str(p.text, 'rebuilt every night'), detail: `last build ${stamp} UTC · refreshed nightly by GitHub Actions` }, style),
    });
  }
  return svgAsset(ctx, {
    name: assetName(block, 'footer'),
    alt: str(p.text, 'Thanks for visiting'),
    width: '100%',
    render: (style) => footerSvg({ text: str(p.text, 'Thanks for visiting ✨'), updated, overlay: seasonalOverlay(season, 1200, 210, `${block.id}f`) }, style),
  });
};

const statsBoard: Renderer = (block, ctx) => {
  const c = ctx.live.contributions;
  const s = ctx.live.stats;
  const year = String(ctx.now.getUTCFullYear());
  const days = c ? c.weeks.flat() : [];
  const st = c?.weeks.length ? streaks(c, ctx.now) : undefined;
  const tiles: BoardTile[] = [
    {
      icon: 'zap',
      label: `Contributions ${year}`,
      value: c?.weeks.length ? days.filter((d) => d.date.startsWith(year)).reduce((sum, d) => sum + d.count, 0) : s?.commits,
      bars: c?.weeks.slice(-10).map((w) => w.reduce((sum, d) => sum + d.count, 0)),
    },
    { icon: 'star', label: 'Stars earned', value: s?.stars },
    { icon: 'flame', label: 'Current streak', value: st?.current, unit: 'd', dots: days.slice(-7).map((d) => d.count > 0) },
    { icon: 'trophy', label: 'Longest streak', value: st?.longest, unit: 'd' },
    { icon: 'users', label: 'Followers', value: ctx.live.profile?.followers ?? s?.followers },
    { icon: 'merge', label: 'Pull requests', value: s?.prs },
  ];
  return joinBlocks(
    sectionTitle(block, ctx),
    svgAsset(ctx, { name: assetName(block, 'board'), alt: 'GitHub stats board', width: block.size === 'lg' ? '100%' : sizeWidth(block.size, 900), render: (style) => statsBoardSvg(tiles, ctx.now, style) }),
  );
};

const heartbeat: Renderer = (block, ctx) =>
  joinBlocks(
    sectionTitle(block, ctx),
    svgAsset(ctx, {
      name: assetName(block, 'heartbeat'),
      alt: 'Contribution heartbeat',
      width: block.size === 'lg' ? '100%' : sizeWidth(block.size, 900),
      render: (style) => heartbeatSvg(ctx.live.contributions ?? { total: 0, weeks: [] }, style),
    }),
  );

const localTimeBlock: Renderer = (block, ctx) => {
  const p = block.props;
  return joinBlocks(
    sectionTitle(block, ctx),
    svgAsset(ctx, {
      name: assetName(block, 'clock'),
      alt: 'Local time',
      width: block.size === 'lg' ? '100%' : sizeWidth(block.size, 900),
      render: (style) => clockSvg({ now: ctx.now, timeZone: str(p.timeZone, 'UTC'), place: str(p.place), workStart: num(p.workStart, 9), workEnd: num(p.workEnd, 18) }, style),
    }),
  );
};

export const RENDERERS: Record<BlockType, Renderer> = {
  header,
  about,
  techStack,
  githubStats,
  topLanguages,
  projects,
  socials,
  latestPosts,
  contributionGraph,
  quote,
  visitorCounter,
  wakatime,
  nowPlaying,
  customApi,
  markdown,
  divider,
  terminal,
  yearStats,
  streak,
  rhythm,
  trophies: trophiesBlock,
  level: levelBlock,
  activity,
  skills,
  footer,
  statsBoard,
  heartbeat,
  localTime: localTimeBlock,
};
