# README Dev-Editor

[![CI](https://github.com/danilkberlin/readme-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/danilkberlin/readme-generator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-f0641e.svg)](./LICENSE)

**Live editor: [danilkberlin.github.io/readme-generator](https://danilkberlin.github.io/readme-generator/)**

A visual dev-editor for GitHub **profile READMEs**. Pick blocks, connect open APIs, style everything with one
palette (even one pulled from your GitHub avatar), preview it exactly like GitHub renders it, and publish straight
to your `<username>/<username>` repository — with a GitHub Action that keeps it fresh.

> GitHub strips CSS and JavaScript from READMEs, so all custom styling is baked into generated **SVG cards and
> badges**. The editor renders those SVGs from live API data and commits them next to your README.

## Features

**Animated, image-only READMEs** (start from the *🎆 Animated showcase* template)

- **Images only mode**: section titles, the about section, posts and lists are rendered as animated SVGs — the
  README contains no static text. Heading effects: flowing gradient, glitch, neon flicker, typewriter, letter wave
- **Hero banners**: aurora (drifting blurred lights), starfield with meteors, glitch with scanlines, typewriter that
  cycles your taglines, matrix rain, retro sunset, neon horizon, blueprint, circuit board, ocean waves and a
  constellation — plus the classic wave / gradient / minimal shapes
- **Animated dividers**: flowing zig-zag, heartbeat pulse, dot wave, retro stripes, sparkles and a circuit trace
- **Contribution graph, animated**: diagonal wave, a snake that eats your contributions (SVG), a pixel-art
  **snake GIF**, and an isometric **3D contribution city** whose towers rise
- **Live terminal** that types commands and prints live stats via placeholders (`{stars}`, `{commits}`,
  `{topLanguage}`, `{years}`, …)
- **Gamified cards**: year in numbers (rings + rolling odometer counters), streak with a living flame, weekly &
  monthly coding rhythm, ten trophies with shine and ranks (C → SS), developer level with an XP bar
- **Showcase cards**: scrolling tech marquee and floating icon grid with real brand logos (simple-icons), language
  orbit & animated donut, skills radar, project carousel, live recent-activity timeline (GitHub Events API)
- **Changes every night**: quote of the day, “updated on” footer, relative activity times, and seasonal effects
  picked from the build date (snow in December, pumpkins in October, hearts on Valentine’s, confetti on your
  GitHub anniversary). The template switches on the nightly GitHub Action automatically
- Everything respects `prefers-reduced-motion`, follows the palette and stays valid when GitHub serves it via `<img>`

**Command deck style** (start from the *Command deck* template)

- Dark dotted cards with a pulsing `● LABEL · SUB` header, monospace type and one hot accent (Crimson, Amber CRT, Sakura palettes)
- Deck hero: your name with a drawn underline, typed roles with a block caret, a greeting/date/moon-phase line in your
  time zone and your real avatar embedded in an orbiting emblem
- Social pills, a stats board with rolling counters and a year-progress ring, a heatmap with a best-day callout and a
  scanning beam, a 90-day heartbeat, deck languages, a terminal with a tmux status bar, a local-time clock with working
  hours and a barcode footer stamped with the nightly build

**Editor**

- Block library: header/banner, about me, terminal, skills radar, tech stack, GitHub stats, top languages,
  projects, year in numbers, streak, coding rhythm, trophies, developer level, recent activity, socials, latest
  posts, contribution graph, quote, visitor counter, WakaTime, now playing, custom API, footer, custom Markdown,
  divider
- Add, remove, duplicate, hide and reorder blocks with drag & drop (from the library or within the list)
- Settings panel per block (text, links, alignment, size, column) generated from a typed schema; looks such as banner
  effects, graph displays and divider styles are picked from rendered previews of each option
- Live preview that looks like GitHub (light/dark viewer theme, desktop/mobile width) — click a section to edit it
- Visual mode ⇄ raw Markdown mode: raw edits are mapped back, untouched blocks keep their settings and edited parts
  become *Custom Markdown* blocks, so nothing is lost
- Undo / redo (⌘Z / ⇧⌘Z) with smart merging of typing
- Starter templates: animated showcase, developer showcase, minimal, open-source maintainer, writer, data
  scientist, neon terminal

**Live data with your own token**

- Enter your GitHub username to load your real profile through the public API (60 req/h)
- Add a GitHub token to switch to GraphQL: commits, contribution calendar, language bytes, 5 000 req/h
- dev.to / Medium / RSS posts, WakaTime stats, Last.fm “now playing”, and a generic **Custom API** block
  (URL + `{{path.to.field}}` template, or a live shields.io dynamic badge)
- Responses are cached (10 min) and the remaining rate limit is shown
- Tokens are kept in memory by default; optionally in the tab session or **encrypted on the device**
  (AES-GCM-256, key derived from your passphrase with PBKDF2-SHA256, 600k iterations). They are only sent to the API they belong to and are
  never written into the README or the config file

**Style & color palette**

- Theme presets (minimal, GitHub, dark, retro, neon, ocean, forest, sunset, dracula, nord, pastel)
- Badge styles: flat, flat-square, plastic, for-the-badge, social
- Layouts: one column, two columns, centered
- Light/dark images that follow the viewer’s GitHub theme (`<picture>` + `prefers-color-scheme`)
- Manual palette editor (primary, accent, background, text) for light and dark, palette presets
- Extract a palette from your GitHub avatar (k-means on the image pixels) or from any uploaded image
- WCAG contrast check for both palettes with one-click fix
- One palette drives every block, badge and SVG card; animated SVGs optional

**Export & publish**

- Copy Markdown, download `README.md`, or a `.zip` bundle with README, SVG assets, config and workflow
- Commit straight to `<username>/<username>` in a single commit (creates the repo if needed, prunes stale SVGs)
- Generate a GitHub Action that rebuilds the README on a schedule (nightly, hourly, weekly or custom cron)
- Save/load the setup as `.readme/config.json` — from a file or directly from your profile repo

## Documentation

Step-by-step guides live in [`docs/`](./docs/README.md) and inside the app at `#/docs`, where a live reference of
every block, template and theme is generated from the code:

1. [Getting started](./docs/01-getting-started.md)
2. [Editor tour](./docs/02-editor-tour.md)
3. [Working with blocks](./docs/03-blocks.md)
4. [Live data and tokens](./docs/04-live-data.md)
5. [Styles, themes and palettes](./docs/05-styling.md)
6. [Publishing and nightly updates](./docs/06-publishing.md)
7. [CLI and config file](./docs/07-cli-and-config.md)
8. [Self-hosting and forking](./docs/08-self-hosting.md)
9. [Troubleshooting and FAQ](./docs/09-troubleshooting.md)

## Start page

Open the app at `#/` for the start page: what the project does and why it is different, a live gallery of every template
(rendered by the real engine — click one to preview it full size or load it into the editor), a five-step guide, keyboard
shortcuts and an FAQ. The editor lives at `#/editor` and the documentation at `#/docs`; the logo in the editor's top bar
leads back home.

## Look and feel

The editor and the start page share a vintage modern retro style built around burnt orange:

- **Inks.** Burnt orange, with mustard, teal and cherry as supporting colours.
- **Surfaces.** Cream paper or dark espresso, ink outlines and hard offset shadows instead of blur.
- **Type.** Fraunces display headings, DM Sans for the interface and DM Mono for code. The fonts are bundled with the app, so they load without third-party requests.
- **Motion.** A slowly turning sunburst behind the editor, and a striped sun that sets behind the start-page preview, plus crossed marquee ribbons and a spinning text badge on the start page.
- **Theme.** The interface follows the system theme. The sun/moon button in the top bar switches between paper and espresso and remembers your choice.
- **README palette.** The Vintage palette and theme give your README the same look.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the editor with hot reload |
| `npm run build` | Type-check and build the static app into `dist/` |
| `npm test` | Run the unit and interface tests (Vitest, Testing Library in jsdom) |
| `npm run test:e2e` | Build, serve and run the Playwright smoke tests in a real browser. Set `E2E_BASE_URL` to test a deployed site instead |
| `npm run typecheck` | Type-check everything, including the end-to-end tests |
| `npm run build:cli` | Bundle the Node CLI into `dist-cli/readme-gen.mjs` |

The app is fully static (no backend), so `dist/` can be hosted on GitHub Pages, Netlify, Vercel, etc.

`npm run test:e2e` uses your installed Google Chrome locally. CI installs Playwright's Chromium instead.

### Continuous integration and deployment

- **CI** (`.github/workflows/ci.yml`) runs on every push and pull request:
  - the typecheck;
  - the unit and interface tests;
  - both builds and a CLI smoke run;
  - the Playwright suite (its report is uploaded when it fails).
- **Pages** (`.github/workflows/pages.yml`) tests, builds and publishes the editor from `main`. It then waits until the
  new build is served and runs the Playwright suite against the live site. Turn it on once under
  **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Trying it with your own data

1. Type your GitHub username in the top bar — the preview switches from sample data to your public profile.
2. Open the **Data** tab and paste a GitHub token. A
   [fine-grained token](https://github.com/settings/personal-access-tokens/new) with public read access is enough
   for live data; add **Contents: Read and write** on your profile repository to commit from the editor, and
   **Workflows: Read and write** to add the GitHub Action.
3. Optional: add WakaTime / Last.fm keys, choose how tokens are remembered, and press **Refresh** any time.
4. **Style → Extract palette from avatar** to theme everything from your profile picture.

> “Sign in with GitHub” uses a personal access token because a static site cannot keep an OAuth client secret.
> The token never leaves your browser except for requests to `api.github.com`.

## Publishing

Open **Export & publish**:

- **Copy & download** — Markdown, `README.md` or a zip bundle. If cards are set to *Generated SVG*, use the bundle
  or a commit so the images exist in your repo, or switch cards to *Public services*
  (github-readme-stats & co.) for copy-paste-only Markdown.
- **Commit to GitHub** — writes README, SVG assets (`assets/readme/`), `.readme/config.json` and optionally the
  workflow in one commit.
- **GitHub Action** — schedule, generator repository and secrets help. The workflow checks out this repository,
  builds the CLI and runs it against your config.

### CLI

The same generator runs in Node (used by the Action):

```bash
npm run build:cli
GITHUB_TOKEN=... node dist-cli/readme-gen.mjs build --config .readme/config.json --out .
```

Options: `--dry-run`, `--allow-sample` (by default the CLI refuses to publish sample data when GitHub fails).
Environment: `GITHUB_TOKEN`/`GH_TOKEN`, `WAKATIME_API_KEY`, `LASTFM_API_KEY`.

## Architecture

```
src/
  core/            framework-free logic shared by the editor and the CLI
    blocks/        block metadata + settings schema
    render/        Markdown generator, block renderers, service URLs, catalogs
    svg/           SVG generators: cards, hero banners, graphs, gamified cards, animation toolkit
    gif/           pixel-art GIF renderer (snake) encoded with gifenc
    metrics.ts     streaks, rhythm, trophies and developer level
    api/           GitHub REST/GraphQL, feeds, WakaTime, Last.fm, custom JSON, cache
    export/        repo files, zip bundle, GitHub Action workflow
    publish/       single-commit publishing through the Git Data API
    palette.ts     avatar palette extraction, derivation, contrast checks
    reconcile.ts   raw Markdown → blocks
    history.ts     undo/redo
  state/           zustand stores (document + history, live data, token vault, raw draft)
  ui/              React components (blocks, settings, preview, style, data, export)
  cli/             Node entry point for scheduled rebuilds
```

The preview renders Markdown with `marked`, sanitizes it with DOMPurify the way GitHub does (no styles, scripts or
classes) and shows it in a Shadow DOM with `github-markdown-css`, switching `<picture>` sources to simulate the
viewer’s theme.

## Roadmap

- Share templates with other users
- More animated SVG blocks
- Multi-language README support

## Security

See [SECURITY.md](./SECURITY.md) for the security model and how to report a vulnerability privately.

## License

[MIT](./LICENSE). Third-party brand logos come from [simple-icons](https://simpleicons.org) and stay the
trademarks of their owners.
