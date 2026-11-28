# Security

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub: open the repository's **Security** tab and choose
**Report a vulnerability**. Do not open a public issue. Include the steps to reproduce and, if possible, a config that
shows the problem with all tokens removed. Reports are handled as quickly as possible.

## How the app protects you

README Dev-Editor is a static site with no backend. Everything runs in your browser, and in the GitHub Action that
rebuilds your README.

### Tokens

- **Where they go:** tokens are sent only to the API they belong to, in a request header: GitHub tokens to
  `api.github.com`, WakaTime keys to `wakatime.com`. The Last.fm API only accepts its key in the URL. The optional
  CORS proxy never sees any token.
- **Where they are never written:** the README, `.readme/config.json`, commits and logs. Response caches are keyed by
  a hash of the token, never the token itself.
- **How they are stored:** in memory by default. Optionally in `sessionStorage`, or in `localStorage` encrypted with
  AES-GCM-256 under a key derived from your passphrase. The key uses PBKDF2-HMAC-SHA256 with 600,000 iterations and a
  random salt and IV for every save. Passphrases must be at least 10 characters.

### Rendering

- **The editor preview:** Markdown is sanitised with DOMPurify, which removes scripts, event handlers, styles, iframes
  and forms. Links open with `rel="noopener noreferrer"`.
- **Generated SVG cards:** all text from settings, GitHub, feeds and APIs is XML-escaped. Colours from API responses
  must be hex values, and brand icon paths may only contain path commands. A test renders every block and every option
  with hostile input and checks that no element, event handler or `javascript:` link gets through.
- **Links written into the README:** only `http`, `https`, `mailto` and relative URLs are kept.
- **The hosted site:** a Content-Security-Policy allows scripts only from the site's own origin, and the referrer is
  never sent to third parties.

### Publishing and the nightly Action

- **Commits:** the editor commits only to the repository you choose. When pruning it deletes only `.svg` and `.gif`
  files inside the assets folder. The CLI never writes outside its output folder.
- **The generated workflow:**
  - it keeps no credentials on disk while third-party code runs (`persist-credentials: false`);
  - it installs the generator's dependencies with `--ignore-scripts`;
  - your secrets reach only the regenerate step, and the push token only the final `git push`.
- **Build-time requests:** the CLI fetches only `https` URLs and refuses private and link-local addresses, so a config
  cannot point it at the runner or its cloud metadata.

## What you can do

- **Pin the generator.** In **Export → Action**, set the generator **Ref** to a tag or commit SHA so your nightly build
  runs code you have reviewed. See [Self-hosting and forking](./docs/08-self-hosting.md).
- **Keep token permissions minimal.** Use a fine-grained token limited to your profile repository. Give
  `README_GITHUB_TOKEN` only `read:user`.
- **If you self-host,** send `Content-Security-Policy: frame-ancestors 'none'` (or `X-Frame-Options: DENY`) as an HTTP
  header if your host allows it. A meta tag cannot set it.
