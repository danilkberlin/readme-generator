# Self-hosting and forking

The editor is a static site and the generator is a single Node file, so both are easy to run under your own control.

## Host the editor

```bash
npm install
npm run build
```

`dist/` now holds the complete app. It uses relative paths (`base: './'`) and hash routes (`#/editor`, `#/docs`), so
it works from any folder on any static host, such as GitHub Pages, Netlify, Vercel, Cloudflare Pages or an S3 bucket,
with no rewrite rules.

### GitHub Pages

Add `.github/workflows/pages.yml` to your fork:

```yaml
name: Deploy editor
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci && npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - id: deployment
        uses: actions/deploy-pages@v4
```

Then choose **Settings → Pages → Source: GitHub Actions** in the repository.

Hosting your own copy changes nothing about privacy: tokens stay in each visitor's browser and go straight to the
APIs they belong to.

## Use your fork in the GitHub Action

The workflow in your profile repository checks out the generator on every run. By default that is
`danilkberlin/readme-generator` on `main`, so you get fixes and new cards automatically. To control updates
yourself:

1. Fork the repository.
2. In **Export → Action**, set **Generator repository** to `<you>/readme-generator`.
3. Set **Ref** to a branch, a tag or a commit SHA. A tag or SHA pins the generator to an exact version.
4. Commit the workflow again, or edit `.github/workflows/update-readme.yml` in your profile repository by hand.

To make your fork the default for everyone who uses your hosted editor, change `DEFAULT_GENERATOR_REPO` in
`src/core/export/workflow.ts`.

## Run the generator anywhere

The CLI only needs Node and network access to the APIs, so any scheduler works: GitLab CI, a cron job or a
serverless function. See [CLI and config file](./07-cli-and-config.md).

## Development

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the editor with hot reload |
| `npm run build` | Type-check and build the static app into `dist/` |
| `npm test` | Run the unit tests (Vitest) |
| `npm run build:cli` | Bundle the Node CLI into `dist-cli/readme-gen.mjs` |

The code is split into framework-free logic in `src/core` (shared by the editor and the CLI), stores in `src/state` and
React components in `src/ui`. The [project README](../README.md#architecture) has the full map.
