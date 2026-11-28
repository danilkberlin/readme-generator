# CLI and config file

The generator behind the editor also runs in Node. The GitHub Action uses it, and you can run it yourself, for example
in another CI system or to preview a nightly build locally.

## Build the CLI

```bash
npm install
npm run build:cli
```

This writes a single file, `dist-cli/readme-gen.mjs`, that needs only Node 20 or newer.

## Usage

```bash
GITHUB_TOKEN=ghp_xxx node dist-cli/readme-gen.mjs build --config .readme/config.json --out .
```

| Option | Default | Meaning |
| --- | --- | --- |
| `build` | | The only command: fetch data, generate the README and its cards |
| `--config <path>` | `.readme/config.json` | The config file to read |
| `--out <dir>` | `.` | Where `README.md` and the assets folder are written |
| `--dry-run` | off | Fetch and generate, print what would change, write nothing |
| `--allow-sample` | off | Publish sample data when GitHub cannot be reached. Off by default, so a failed API call never replaces your real numbers |
| `-h`, `--help` | | Print help |

| Environment variable | Meaning |
| --- | --- |
| `GITHUB_TOKEN` or `GH_TOKEN` | GitHub token. Enables GraphQL: commits, the contribution calendar, streaks |
| `WAKATIME_API_KEY` | WakaTime API key |
| `LASTFM_API_KEY` | Last.fm API key |

A run:

1. Reads and validates the config.
2. Fetches live data, using the public API when no token is set, and prints any API warnings. Custom API and feed URLs
   must be `https` and may not point at `localhost`, private networks or link-local addresses.
3. Writes `README.md` and every generated card into the assets folder.
4. Deletes `.svg` and `.gif` files in the assets folder that the README no longer references.

The process exits with code 1 and a message on any error, which fails the CI job.

## Config file

`.readme/config.json` is the editor document as JSON. **Export → Config** downloads it, and a commit can include it.
It never contains tokens, so it is safe to commit to a public repository.

```json
{
  "$generator": "readme-generator",
  "version": 1,
  "username": "octocat",
  "assetsDir": "assets/readme",
  "style": {
    "themeId": "vintage",
    "palettes": {
      "light": { "primary": "#b8430f", "accent": "#236b64", "background": "#f6ead6", "text": "#2a1a10" },
      "dark": { "primary": "#ff7a2f", "accent": "#f2b544", "background": "#1f150e", "text": "#f6ead6" }
    },
    "badgeStyle": "for-the-badge",
    "layout": "single",
    "themeMode": "auto",
    "cardMode": "svg",
    "animations": true,
    "radius": 14,
    "textMode": "markdown",
    "headingEffect": "gradient",
    "seasonal": true
  },
  "blocks": [
    {
      "id": "b1",
      "type": "header",
      "align": "center",
      "size": "lg",
      "column": "full",
      "props": { "variant": "banner", "bannerShape": "aurora", "greeting": "Hi there, I'm" }
    },
    {
      "id": "b2",
      "type": "githubStats",
      "align": "center",
      "size": "md",
      "column": "full",
      "props": { "showStars": true, "showCommits": true }
    }
  ]
}
```

### Top level

| Field | Type | Notes |
| --- | --- | --- |
| `version` | `1` | Other versions are rejected |
| `username` | string | Required by the CLI |
| `assetsDir` | string | Folder for generated cards. Relative path without `..`. Default `assets/readme` |
| `style` | object | See below. Missing fields fall back to the defaults |
| `blocks` | array | The README sections, in order |

### `style`

| Field | Values |
| --- | --- |
| `themeId` | Any theme id, for example `github`, `retro`, `vintage`, `neon` |
| `palettes.light`, `palettes.dark` | `primary`, `accent`, `background`, `text` as hex colours |
| `badgeStyle` | `flat`, `flat-square`, `plastic`, `for-the-badge`, `social` |
| `layout` | `single`, `two-column`, `centered` |
| `themeMode` | `auto` (light and dark variants), `light`, `dark` |
| `cardMode` | `svg` (generated cards), `service` (public services) |
| `animations` | `true` or `false` |
| `radius` | 0–30 |
| `textMode` | `markdown`, `images` |
| `headingEffect` | `gradient`, `glitch`, `neon`, `typewriter`, `wave` |
| `seasonal` | `true` or `false` |

### Blocks

| Field | Values |
| --- | --- |
| `id` | Any unique string. Duplicates are renumbered |
| `type` | A block type such as `header`, `about`, `terminal`, `githubStats`, `topLanguages`, `contributionGraph` |
| `align` | `left`, `center`, `right` |
| `size` | `sm`, `md`, `lg` |
| `column` | `full`, `left`, `right` |
| `hidden` | `true` to keep the block but leave it out of the README |
| `props` | Block settings. Missing keys use the block's defaults; unknown keys are ignored |

Blocks with an unknown `type` are dropped. The easiest way to discover the `props` of a block is to configure it in the
editor and download the config.

## Editing the config by hand

You can edit `.readme/config.json` directly on GitHub. If the Action has **Also rebuild when the config changes**
turned on, pushing the change rebuilds the README right away. To continue in the editor, use
**Export → Config → Load from `<user>/<user>`**.
