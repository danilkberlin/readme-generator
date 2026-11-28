# Working with blocks

A README is a list of **blocks**. Each block renders one section: a banner, a stats card, a list of posts and so on.
The order of the list is the order on your profile.

## Add, arrange and remove

- **Add**: click a block in the **Library** (Blocks tab, below your list), drag it into the list at the position you
  want, or search for it in the command palette (⌘K). The search box above the library filters by name.
- **Reorder**: drag a block by its handle.
- **Select**: click a block in the list or click its section in the preview. Its settings open on the right.
- **Duplicate, hide or remove**: use the buttons that appear when you hover a block. A hidden block stays in your
  document but is left out of the README, which is handy for seasonal sections.
- **Delete** from the settings panel with the trash button. Every change can be undone with ⌘Z.

## Common settings

Every block has a **Layout** row at the top of its settings:

| Setting | Values | Notes |
| --- | --- | --- |
| Align | left, center, right | In the *Centered* layout, left-aligned blocks are centred too |
| Size | S, M, L | Only for blocks where size makes sense, such as cards and banners |
| Column | full width, left, right | Neighbouring left and right blocks sit side by side |

Most blocks also have a **Section title**. Leave it empty to hide the heading.

## Choose a look visually

Settings that change how a block looks are shown as a grid of previews instead of a dropdown. Examples are the
banner effect, the contribution graph display, the language layout and the divider style. Each preview is the block
itself, rendered with your settings, palette and data in the light or dark theme chosen above the preview. Click a
card, or use the arrow keys, to switch.

- Options that only produce Markdown, such as a horizontal rule or a table, are shown as small sketches.
- Options served by an external service show that service's image, or a placeholder if it cannot be reached.
- Without a token, previews of blocks that need the contribution calendar borrow sample data so you can still compare
  the styles. A note under the grid says so.

## Block catalog

This table is a quick overview. In the app, **Docs → Live reference → Blocks** is generated from the code and lists every
setting of every block, including blocks added after this page was written.

| Category | Block | What it shows |
| --- | --- | --- |
| Intro | Header / banner | Greeting, name and an animated banner (see [Banner effects](#banner-effects)) |
| Intro | About me | A short bio (taken from GitHub when empty) and a list of facts |
| Intro | Terminal | A terminal window that types commands and prints live stats |
| Intro | Skills radar | A radar chart of skill levels you set |
| Intro | Tech stack | Your tools as a scrolling marquee, a floating icon grid, shields.io badges or skillicons |
| Intro | Socials | Links to your profiles as badges, icons or text links |
| GitHub | GitHub stats | Stars, commits, pull requests, issues, contributed-to and followers |
| GitHub | Top languages | Languages across your repositories as an orbit, a donut, a stacked bar or bars |
| GitHub | Projects | Top-starred or hand-picked repositories as a carousel, cards, a table or a list |
| GitHub | Year in numbers | Rings with rolling counters for the year |
| GitHub | Streak | Current and longest streak with a living flame |
| GitHub | Coding rhythm | Busiest weekday and monthly activity |
| GitHub | Trophies | Achievements with ranks from C to SS |
| GitHub | Developer level | An XP bar and a level title |
| GitHub | Recent activity | Pushes, pull requests, stars and releases from the Events API |
| GitHub | Contribution graph | Animated wave, a snake (SVG or GIF), a 3D isometric city or a classic heatmap |
| Content | Latest posts | Posts from dev.to, Medium or any RSS or Atom feed |
| Content | Quote | A quote of the day that changes nightly, a random dev quote, or your own quote as a card or blockquote |
| Integrations | WakaTime | Coding time by language |
| Integrations | Now playing | Last.fm, or Spotify through a self-hosted image service |
| Integrations | Custom API | Any JSON API mapped to text, or a live shields.io badge |
| Misc | Visitor counter | A profile views badge |
| Misc | Footer | An animated wave with a "last updated" stamp |
| Misc | Custom Markdown | Any Markdown or HTML you write |
| Misc | Divider | A line, a spacer or an animated separator (see [Dividers](#dividers)) |

Blocks that need a token for their full data, such as the contribution graph, streak and commit counts, show a hint
in the preview until you add one. See [Live data and tokens](./04-live-data.md).

## Banner effects

Choose them under **Header / banner → Banner effect**. All of them follow your palette, come in light and dark
variants and stop moving when animations are off or the viewer prefers reduced motion.

| Effect | What moves |
| --- | --- |
| Aurora | Blurred lights drifting behind your name |
| Starfield & meteors | Twinkling stars and shooting meteors |
| Glitch | RGB-split name with scanlines |
| Typewriter | Your typing lines, typed and erased |
| Matrix rain | Falling glyph columns |
| Retro sunset | A striped sun behind layered mountains, drifting clouds and stars |
| Neon horizon | A perspective grid rolling towards you under a striped sun |
| Blueprint | Grid paper with a measured title, a turning compass and a title block with your handle and the build date |
| Circuit board | Your name on a chip with signal pulses running along the traces |
| Ocean waves | Four layers of waves at different speeds under a moon with glitter on the water |
| Constellation | A slowly turning sky with a constellation that draws itself |
| Wave, Gradient, Minimal | Classic capsule banners, also available from the public service |

## Dividers

The **Divider** block separates sections. *Horizontal rule* and *Empty space* are plain Markdown; the rest are
1200×48 images.

| Style | Look |
| --- | --- |
| Gradient line | A soft line that pulses |
| Flowing zig-zag | A dashed zig-zag with a moving gradient |
| Heartbeat pulse | A flat line with a heartbeat, and a light that travels along it |
| Dot wave | A row of dots rising and falling |
| Retro stripes | Three wavy stripes sliding sideways |
| Sparkles | Four-point stars twinkling in turn along a line |
| Circuit trace | A trace with nodes and two signals running in opposite directions |

## Blocks with special syntax

### Terminal

Lines that start with `$ ` are typed as commands; the other lines are printed as output. These placeholders are
replaced with live data:

```text
{name} {login} {bio} {location} {stars} {repos} {followers} {commits} {prs} {issues}
{contributions} {topLanguage} {languages} {years} {date}
```

Example script:

```text
$ whoami
{name} · {location}
$ cat stats.json
{ "stars": {stars}, "repos": {repos}, "followers": {followers} }
```

Turn on **Replay forever** to loop the animation.

### Custom API

- **JSON URL**: any public JSON endpoint, for example `https://api.github.com/repos/vercel/next.js`.
- **Render as: Text from template** fetches the JSON when the README is built and fills a template.
  Use `{{path.to.field}}` or `{{items[0].name}}`:

  ```text
  ⭐ {{stargazers_count}} stars · {{owner.login}}
  ```

- **Render as: Live badge** creates a shields.io dynamic badge that GitHub refreshes on every view. Set a
  **Badge label** and a **JSONPath** such as `$.stargazers_count`.

### Latest posts

Choose **dev.to** or **Medium** and a username (defaults to your GitHub username), or **RSS / Atom feed** and a feed URL.

### Now playing

**Last.fm** needs a Last.fm username and an API key in the Data tab. Spotify requires OAuth, which a static site
cannot do, so the Spotify option embeds an image from a now-playing service you host yourself (for example novatorem).

### Custom Markdown

Write any Markdown or HTML that GitHub accepts. Raw edits made in Markdown mode also end up in these blocks.

## Two columns

Choose **Style → Layout → Two columns**, then set a block's **Column** to *Left* or *Right*. Two neighbouring blocks with
left and right columns are placed side by side in an HTML table, which is the only way to get columns on GitHub.
Full-width blocks break the row.
