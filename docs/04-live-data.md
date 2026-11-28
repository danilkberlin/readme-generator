# Live data and tokens

Cards are rendered from real data. Where that data comes from depends on what you give the editor.

| Source | When | What you get | Rate limit |
| --- | --- | --- | --- |
| **Sample data** | No username yet | A realistic demo profile, so every block has something to show | none |
| **Public API** | A username, no token | Profile, repositories, stars, languages by primary language, recent events | 60 requests per hour |
| **GraphQL with a token** | A username and a GitHub token | Everything above plus commits, the contribution calendar, streaks, language bytes and private contribution counts | 5,000 requests per hour |

The live pill in the top bar always shows the current source. The **Data** tab shows the profile as it was loaded,
the remaining rate limit and any API errors.

Responses are cached for 10 minutes. Press **Refresh** in the Data tab, or *Refresh live data* in the command
palette, to fetch again.

## Add a GitHub token

1. Create a [fine-grained personal access token](https://github.com/settings/personal-access-tokens/new).
2. Choose its permissions by what you want to do:

   | Goal | Permissions |
   | --- | --- |
   | Live data only | Public repositories, read-only (the default) |
   | Commit from the editor | **Contents: Read and write** on your `<username>/<username>` repository |
   | Add the GitHub Action from the editor | **Workflows: Read and write** on the same repository |

3. Paste the token into the GitHub field in the **Data** tab. The preview reloads with full data.

**Import name, bio & links** in the Data tab copies your GitHub name, bio and profile links into the header,
about and socials blocks.

## How tokens are stored

Tokens never leave your browser except in requests to the API they belong to. They are never written into the
README, the config file or the commit. Choose how long the editor remembers them:

| Mode | Where | Lifetime |
| --- | --- | --- |
| **Memory** (default) | RAM only | Forgotten on reload. The safest choice |
| **Session** | `sessionStorage` | Kept until the tab is closed |
| **Encrypted** | `localStorage`, AES-GCM-256 with a key derived from your passphrase (PBKDF2-SHA256, 600,000 iterations; at least 10 characters) | Until you remove it. You enter the passphrase to unlock it on your next visit |

Removing the tokens in the Data tab wipes them from every store.

> Why a token instead of "Sign in with GitHub"? OAuth needs a client secret, and a static site cannot keep one.
> A personal access token gives you the same data without any server in between.

## Other providers

| Provider | Needed for | What to enter |
| --- | --- | --- |
| WakaTime | WakaTime block | Your WakaTime API key |
| Last.fm | Now playing block (Last.fm) | A Last.fm API key, plus your Last.fm username in the block |
| dev.to / Medium / RSS | Latest posts block | Only a username or feed URL in the block, no key |

### Custom API and CORS

The Custom API block fetches its JSON from your browser while you edit, and from the GitHub Action when it rebuilds.
The editor preview only works with endpoints that allow cross-origin requests (CORS). Most public APIs do. If yours
does not, use **Live badge** mode, which lets shields.io fetch the value instead.

During the nightly build the CLI fetches only `https` URLs. It refuses `localhost`, private networks and link-local
addresses such as cloud metadata endpoints, so a config cannot point the Action at the runner itself. The same rule
applies to RSS feeds.

## Private contributions

To count private contributions, turn on **Count private contributions** in the GitHub stats block and use a token
that can read them. In the GitHub Action, add a `README_GITHUB_TOKEN` secret (a classic token with `read:user`).
The built-in `github.token` only sees public data. See [Publishing and nightly updates](./06-publishing.md).
