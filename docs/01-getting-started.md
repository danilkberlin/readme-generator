# Getting started

README Dev-Editor builds a GitHub **profile README**: the page shown on `github.com/<you>`. You assemble it from blocks,
feed it live data, give it one colour palette and publish it to your `<username>/<username>` repository. A GitHub
Action can then rebuild it every night.

GitHub strips CSS and JavaScript from READMEs. Every custom look, from banners and stat cards to the contribution
city and the snake, is therefore **generated as an SVG or GIF image** and committed next to your README.

## What you need

- A GitHub account. Your profile README lives in a public repository named exactly like your username, for example
  `octocat/octocat`. The editor creates it for you when you commit.
- A modern browser. Everything runs in the browser; there is no server and no sign-up.
- Optional: a GitHub token for full live data and one-click publishing. See [Live data and tokens](./04-live-data.md).

## Open the editor

Open the hosted editor at [danilkberlin.github.io/readme-generator](https://danilkberlin.github.io/readme-generator/), or run it locally:

```bash
git clone https://github.com/danilkberlin/readme-generator.git
cd readme-generator
npm install
npm run dev
```

Vite prints the local address (by default `http://localhost:5173`).

- `#/` is the start page with the template gallery.
- `#/editor` is the editor.
- `#/docs` is this documentation.

## Your first README in five minutes

1. **Pick a template.** On the start page press **Use template** under any preview, or open **Templates** in the
   editor's top bar. Templates are full documents: blocks, theme and settings. You can change everything afterwards.
2. **Enter your username.** Type it into the `github.com/` field in the top bar and press Enter. The preview switches
   from sample data to your public profile.
3. **Edit blocks.** Click a block in the list, or click a section in the preview, to open its settings. Drag blocks to
   reorder them and add new ones from the **Library** below the list.
4. **Style it.** In the **Style** tab choose a theme, or press **Extract palette** to colour everything from your avatar.
5. **Publish.** Press **Export** and either download the files or commit them straight to your profile repository.
   Turn on the GitHub Action if you want the numbers to refresh every night.

Your work is saved in the browser automatically. The start page then offers **Continue editing**.

## Next steps

- [Editor tour](./02-editor-tour.md): every panel and control.
- [Working with blocks](./03-blocks.md): adding, arranging and configuring sections.
- [Publishing and nightly updates](./06-publishing.md): commit, bundle and the GitHub Action.
