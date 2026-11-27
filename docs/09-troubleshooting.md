# Troubleshooting and FAQ

## The images in my README are broken

Cards set to **Generated SVG** are files in your repository, and the Markdown points to them.

- Publish with **Export → Commit** or the zip bundle, not with *Copy Markdown* alone.
- Check that `assets/readme/` exists in the `<username>/<username>` repository and that the README sits in the same
  repository.
- If you only want to paste Markdown, switch **Style → Cards** to *Services*.

## The contribution graph, streak or commits say "Add a GitHub token"

The contribution calendar and commit counts are only available through GraphQL, which needs a token. Add one in the
**Data** tab for the preview, and a `README_GITHUB_TOKEN` secret for the Action. See
[Live data and tokens](./04-live-data.md).

## "API rate limit exceeded"

Without a token, GitHub allows 60 requests per hour per IP address. Add a token (5,000 per hour) or wait for the reset
time shown in the Data tab. Responses are cached for 10 minutes, so editing does not refetch on every keystroke.

## The commit fails with 403 or 404

- **403**: the token lacks **Contents: Read and write** on the repository, or **Workflows: Read and write** when the
  commit includes the Action.
- **404**: the token cannot see the repository. Fine-grained tokens list their repositories explicitly, so add
  `<username>/<username>` to the token. If the repository does not exist yet, create it on GitHub first or use a token
  that is allowed to create repositories.

## The Action fails

Open the failed run in the profile repository's **Actions** tab:

- *refusing to publish sample data*: GitHub data could not be loaded, so the run stopped instead of replacing your
  numbers. This is usually a temporary API problem or an invalid `README_GITHUB_TOKEN`.
- *Config has no "username"*: set `username` in `.readme/config.json`.
- *Unsupported config version* or *Config is not valid JSON*: the file was edited by hand. Fix it, or load it in the
  editor and commit it again.

## My README did not change overnight

- The workflow only commits when the output differs.
- Scheduled runs can start late when GitHub is busy.
- GitHub disables scheduled workflows in public repositories after 60 days without activity. Re-enable it in the
  **Actions** tab and run it once by hand.
- Browsers cache images for a while. A hard reload of your profile usually shows the new version.

## The animations do not move

- Animations stop when the viewer's system asks for reduced motion (`prefers-reduced-motion`). This is intentional.
- **Style → Animated SVGs** might be off.
- Some clients show SVG images without animation. GitHub in a desktop or mobile browser plays them.

## Where is my work saved?

The document is saved in your browser's local storage on every change. To move it to another device, download the config
(**Export → Config**) or commit it, then load it there.

## Is my token safe?

The token is used only in requests from your browser to the API it belongs to. It is never written into the README,
the config or a commit. By default it is kept in memory and forgotten on reload. See
[How tokens are stored](./04-live-data.md#how-tokens-are-stored).

## Can I use it for an organisation or a project README?

Yes. In **Export → Commit**, set the owner and repository you want; the README becomes that repository's README.
Data blocks such as stats and the contribution graph always describe the username in the top bar.

## Something else

Open an issue in the [generator repository](https://github.com/danilkberlin/readme-generator/issues) with the steps to
reproduce and, if possible, your config without any secrets.
