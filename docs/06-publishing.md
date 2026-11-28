# Publishing and nightly updates

Press **Export** in the top bar. The dialog has four tabs: **Download**, **Commit**, **Action** and **Config**.

## What gets published

| Path | Content |
| --- | --- |
| `README.md` | The generated Markdown |
| `assets/readme/` | Generated SVG and GIF cards (light and dark variants), when cards are set to *Generated SVG* |
| `.readme/config.json` | Your editor document, so the Action and the editor can rebuild or reopen it |
| `.github/workflows/update-readme.yml` | The GitHub Action, if you turn it on |

Tokens are never part of any of these files.

## Download

- **Copy Markdown** copies the README to the clipboard.
- **README.md** downloads only the Markdown file.
- **Bundle (.zip)** downloads everything from the table above, ready to unpack into your profile repository.

If your README references generated SVG files, copying only the Markdown is not enough: the images must exist in the
repository. Use the bundle or a commit, or switch **Style → Cards** to *Services* for Markdown that works on its own.

## Commit to GitHub

Writes all files to your profile repository in **one commit** through the GitHub API.

1. Add a token with **Contents: Read and write** on the repository in the Data tab (and **Workflows: Read and write** if
   you include the Action). See [Live data and tokens](./04-live-data.md).
2. Check **Owner** and **Repository**. Profile READMEs live in a repository named exactly like your username. If it
   does not exist and the token belongs to you, it is created.
3. Edit the **Commit message** if you like, and choose the options:
   - **Save editor config** includes `.readme/config.json`.
   - **Add GitHub Action** includes the workflow.
   - **Remove stale SVGs** deletes cards in `assets/readme/` that the README no longer uses.
4. Open the file list to see exactly what will be committed, then press **Commit to GitHub**. The result links to the
   new commit.

## GitHub Action

The Action rebuilds the README and its cards on a schedule with fresh data, so streaks, counters, the quote of the day
and seasonal effects stay current without opening the editor.

| Setting | What it does |
| --- | --- |
| **Schedule** | Nightly (03:00 UTC), every 6 hours, hourly, weekly on Mondays, or a custom cron expression in UTC |
| **Generator repository** and **Ref** | Where the Action gets the generator from. Defaults to `danilkberlin/readme-generator` on `main`. Point it at your fork to control updates (see [Self-hosting and forking](./08-self-hosting.md)) |
| **Also rebuild when the config changes** | Also runs the Action when you push a new `.readme/config.json` |
| **Include in commit & bundle** | Adds the workflow file to the commit and to the zip bundle |

Templates marked *nightly*, such as Animated showcase, switch the Action on for you.

What the workflow does on every run:

1. Checks out your profile repository and the generator repository without leaving credentials on disk.
2. Builds the generator CLI with Node 22, installing its dependencies with `--ignore-scripts`.
3. Runs `readme-gen build` against `.readme/config.json`. This is the only step that sees your secrets.
4. Commits `README.md` and the assets folder as `github-actions[bot]`, but only if something changed. The workflow's
   own token is used only for this push.

The workflow runs the generator's code with your secrets, so treat the **Ref** like any dependency. A tag or commit
SHA means nothing changes without you updating it.

You can also start it by hand from the repository's **Actions** tab (*Update README → Run workflow*).

### Secrets

Add these under the profile repository's **Settings → Secrets and variables → Actions**. All are optional.

| Secret | Purpose |
| --- | --- |
| `README_GITHUB_TOKEN` | A classic token with `read:user`. Needed for private contributions and the full contribution calendar. Without it, the Action uses the built-in `github.token`, which sees public data only |
| `WAKATIME_API_KEY` | Data for the WakaTime block |
| `LASTFM_API_KEY` | Data for the Now playing block (Last.fm) |

If GitHub data cannot be fetched, the Action fails instead of publishing sample numbers.

## Config

- **Download config** saves `.readme/config.json` to your computer.
- **Load from file** opens a config you saved earlier.
- **Load from `<user>/<user>`** reads the config from your profile repository, so you can continue where the
  Action left off on any device.

The format is described in [CLI and config file](./07-cli-and-config.md).
