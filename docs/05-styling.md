# Styles, themes and palettes

One palette drives every block, badge and generated card, so the whole README changes together. Everything on this
page lives in the **Style** tab.

## Themes

A theme is a ready-made combination of palette, badge style, corner radius and motion. Choosing a theme replaces those
settings; you can still adjust each one afterwards. The built-in themes include Minimal, GitHub, Dark, Retro, Vintage,
Neon, Ocean, Forest, Sunset, Dracula, Nord and Pastel. In the app, **Docs → Live reference → Themes** shows each
palette.

## Layout and output

| Setting | Options | What it changes |
| --- | --- | --- |
| **Layout** | One column, Two columns, Centered | How blocks are arranged. Two columns works with each block's *Column* setting |
| **Light or dark** | Follow the viewer's GitHub theme, Always light, Always dark | Whether images come in light and dark variants (`<picture>` with `prefers-color-scheme`) or in one variant |
| **Cards** | Generated SVG, Services | Generated SVG renders cards here and commits them with the README. Services links to public services such as github-readme-stats instead |
| **Text mode** | Markdown, Images only | Images only renders section titles, the about section, posts and lists as animated SVGs, so the README has no static text |

Choosing between the card modes:

- **Generated SVG** gives you every animated card and the exact palette. The image files must exist in your
  repository, so publish with a commit or the zip bundle.
- **Services** produces copy-paste-only Markdown, because the images are served by third-party sites. Those sites
  can be rate-limited or go down, and many animated blocks are not available there.

## Motion and shape

- **Heading animation**: the effect for section titles in *Images only* mode. Choose gradient, glitch, neon,
  typewriter or wave.
- **Animated SVGs**: turn all card animations on or off. Animations always respect the viewer's
  `prefers-reduced-motion` setting.
- **Seasonal effects**: decorations picked from the build date: snow in December, pumpkins in October, hearts on
  Valentine's Day and confetti on your GitHub anniversary. They change only when the README is rebuilt, so pair them
  with the nightly Action.
- **Corner radius**: rounding of cards and banners, from 0 to 30 px.
- **Badge style**: flat, flat-square, plastic, for-the-badge or social, for every shields.io badge.

## Palette

A palette has four colours: **Primary**, **Accent**, **Background** and **Text**. There is one palette for light mode and
one for dark mode; switch between them with **Palette variant**.

- Click a swatch or type a hex value to edit a colour.
- **Derive dark from light** builds a matching dark palette from the light one.
- The preset strip applies a palette without changing the rest of the theme.

### From your avatar

**Extract palette** reads your GitHub avatar and finds its dominant colours with k-means clustering. **Upload image**
does the same for any picture, such as a logo. Both fill the light and dark palettes in one step.

### Contrast

The contrast gauges check text and primary colours against the background for both palettes using the WCAG
ratios (AA needs 4.5:1 for normal text). When a pair fails, **Fix** adjusts the colour until it passes.

## Tips

- Check both viewer themes with the sun / moon switch above the preview before you publish.
- If your README should look identical for every visitor, choose **Always light** or **Always dark**.
- Pick **Images only** for a fully animated profile, and **Markdown** if you want text that search engines and screen
  readers can read directly. Generated images carry alt text either way.
