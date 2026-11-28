# Editor tour

The editor has three areas: the **top bar**, the **left panel** with the Blocks, Style and Data tabs, and the
**preview stage**. When a block is selected, its **settings panel** opens on the right. Settings that change a block's
look are picked from rendered previews; see [Choose a look visually](./03-blocks.md#choose-a-look-visually).

## Top bar

| Control | What it does |
| --- | --- |
| Logo | Back to the start page |
| `github.com/` field | Your GitHub username. Live data is loaded for it |
| **Templates** | Replace the document with a starter template |
| Undo / Redo | Step through your edit history (⌘Z / ⇧⌘Z) |
| **Visual / Markdown** | Switch between block editing and raw Markdown |
| Live pill | Shows the data source (sample, public API or token) and opens the Data tab |
| Sun / moon | Switch the editor between the paper and espresso themes. Your choice is remembered |
| Search, ⌘K | Command palette |
| **Export** | Copy, download, commit, set up the GitHub Action or save the config |

## Left panel

- **Blocks**: the blocks of your README (**Your README**) and the **Library** of blocks you can add.
  See [Working with blocks](./03-blocks.md).
- **Style**: themes, layout, card and text modes, motion, palette, avatar colours and contrast checks.
  See [Styles, themes and palettes](./05-styling.md).
- **Data**: your profile as the API returns it, tokens and how they are stored.
  See [Live data and tokens](./04-live-data.md).

## Preview stage

The preview renders your README the way GitHub does: Markdown is sanitised (no styles, scripts or classes) and shown
with GitHub's own stylesheet.

- **Click a section** to select its block and open its settings. Hovering shows the block's name.
- **⌘-click a link** to open it; a plain click only selects.
- Use the **sun / moon** switch in the stage toolbar to view the README as a light-theme or dark-theme GitHub visitor.
  Images with light and dark variants switch with it.
- Switch between the **desktop** and **mobile** frames to check narrow screens.
- Use **− / +** to zoom the preview.

## Visual and Markdown modes

**Visual** mode edits blocks. **Markdown** mode shows the generated Markdown in a code editor that you can change
freely. When you switch back:

- blocks whose Markdown you did not touch keep all their settings;
- edited parts become **Custom Markdown** blocks, so nothing you typed is lost.

Undo and redo are paused while you are in Markdown mode.

## Command palette

Press **⌘K** (Ctrl+K on Windows and Linux) to search actions, blocks, templates and themes. Use ↑ / ↓ to move,
Enter to run and Esc to close. From the palette you can, for example, add any block, apply a theme, toggle the
viewer theme or open the export dialog.

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| ⌘K | Command palette |
| ⌘Z | Undo |
| ⇧⌘Z or ⌘Y | Redo |
| ↑ ↓ | Move through menus and the palette |
| Esc | Close menus and dialogs |
| Click | Select a section in the preview |
| ⌘-click | Open a link inside the preview |

Text fields keep their own native undo while you type in them.
