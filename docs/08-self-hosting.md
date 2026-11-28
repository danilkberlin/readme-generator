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

The repository already includes `.github/workflows/pages.yml`. On every push to `main` it runs the tests, builds the
app and publishes `dist/`. In your fork:

1. Open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
2. Push to `main`, or run the *Deploy to GitHub Pages* workflow by hand from the **Actions** tab.

The site appears at `https://<you>.github.io/readme-generator/`. A test failure stops the deployment, so a broken build
is never published. After each deployment the workflow waits until the new build is served and runs the Playwright
smoke tests against the live URL.

Hosting your own copy changes nothing about privacy: tokens stay in each visitor's browser and go straight to the
APIs they belong to.

The build ships a Content-Security-Policy meta tag (scripts only from your origin) and a `no-referrer` policy. Hosts
that let you set HTTP headers can add `Content-Security-Policy: frame-ancestors 'none'` to forbid framing; a meta tag
cannot do that. See [SECURITY.md](../SECURITY.md) for the full security model.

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
| `npm test` | Run the unit and interface tests (Vitest, Testing Library in jsdom) |
| `npm run test:e2e` | Build, serve and run the Playwright smoke tests in a real browser. Set `E2E_BASE_URL` to test a deployed site instead |
| `npm run typecheck` | Type-check everything, including the end-to-end tests |
| `npm run build:cli` | Bundle the Node CLI into `dist-cli/readme-gen.mjs` |

The code is split into framework-free logic in `src/core` (shared by the editor and the CLI), stores in `src/state` and
React components in `src/ui`. The [project README](../README.md#architecture) has the full map.

Every push and pull request runs `.github/workflows/ci.yml`:
- the typecheck;
- the unit and interface tests;
- both builds and a CLI smoke run;
- the Playwright suite.

The Playwright suite checks that every page loads without console errors and that nothing scrolls sideways on phones
or desktops. It also covers the top bar layout, the visual picker and docs anchors.
