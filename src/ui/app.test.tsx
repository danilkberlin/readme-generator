// @vitest-environment jsdom
/** Interface tests: the real app rendered in jsdom, driven the way a person would use it. */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { BLOCKS } from '../core/blocks/definitions';
import { createDoc } from '../core/document';
import { TEMPLATES } from '../core/templates';
import { useEditor } from '../state/store';
import { Root } from './Root';

const SLOW = { timeout: 15000 };

async function open(hash: string) {
  window.location.hash = hash;
  // jsdom delivers hashchange as a task.
  await act(async () => new Promise((r) => setTimeout(r, 0)));
}

const blockNames = () => [...document.querySelectorAll('.block-item .meta strong')].map((e) => e.textContent);
const doc = () => useEditor.getState().history.present;

async function renderEditor() {
  await open('#/editor');
  render(<Root />);
  await screen.findByRole('button', { name: 'Export' }, SLOW);
  await waitFor(() => expect(blockNames().length).toBeGreaterThan(0));
}

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  useEditor.setState({ selectedId: null, mode: 'visual', leftTab: 'blocks' });
  useEditor.getState().load(createDoc());
});

describe('routing', () => {
  it('moves between the start page, the editor and the docs', async () => {
    await open('#/');
    render(<Root />);
    expect(await screen.findByRole('heading', { level: 1, name: /Your GitHub profile/ }, SLOW)).toBeTruthy();

    await open('#/editor');
    expect(await screen.findByRole('button', { name: 'Export' }, SLOW)).toBeTruthy();

    await open('#/docs');
    expect(await screen.findByRole('heading', { level: 1, name: 'Getting started' }, SLOW)).toBeTruthy();
    expect(document.title).toContain('Getting started');
  });
});

describe('editor', () => {
  it('adds a block from the library and undoes it', async () => {
    await renderEditor();
    const before = blockNames().length;
    const item = screen.getAllByRole('button', { name: /Divider/ }).find((b) => b.classList.contains('library-item'))!;
    fireEvent.click(item);
    expect(blockNames()).toHaveLength(before + 1);
    expect(blockNames()).toContain('Divider');

    fireEvent.keyDown(window, { key: 'z', metaKey: true });
    expect(blockNames()).toHaveLength(before);
  });

  it('opens block settings and picks a divider style from rendered previews', async () => {
    useEditor.getState().addBlock('divider');
    await renderEditor();
    fireEvent.click(screen.getByText('Divider', { selector: '.block-item .meta strong' }));

    const group = await screen.findByRole('radiogroup', { name: 'Style' });
    const options = within(group).getAllByRole('radio');
    expect(options.map((o) => o.getAttribute('aria-label'))).toContain('Style: Retro stripes');
    // Previews are rendered from the generator (blob images here).
    await waitFor(() => expect(group.querySelectorAll('img').length).toBeGreaterThan(5), SLOW);

    fireEvent.click(within(group).getByRole('radio', { name: 'Style: Retro stripes' }));
    const divider = () => doc().blocks.find((b) => b.type === 'divider')!;
    expect(divider().props.variant).toBe('stripes');
    expect(within(group).getByRole('radio', { name: 'Style: Retro stripes' }).getAttribute('aria-checked')).toBe('true');

    fireEvent.keyDown(group, { key: 'ArrowRight' });
    expect(divider().props.variant).toBe('sparkles');
  });

  it('replaces the document with a template from the menu', async () => {
    await renderEditor();
    fireEvent.click(screen.getByRole('button', { name: 'Templates' }));
    const menu = await screen.findByRole('menu', { name: 'Templates' });
    fireEvent.click(within(menu).getByRole('menuitem', { name: /^Minimal/ }));

    const minimal = TEMPLATES.find((t) => t.id === 'minimal')!.build('');
    const labels = minimal.blocks.map((b) => BLOCKS.find((m) => m.type === b.type)!.label);
    await waitFor(() => expect(blockNames()).toEqual(labels));
  });

  it('switches the interface between paper and espresso and remembers it', async () => {
    await renderEditor();
    fireEvent.click(screen.getByRole('button', { name: /Switch to the dark theme/ }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('rg-ui-theme')).toBe('dark');
    fireEvent.click(screen.getByRole('button', { name: /Switch to the light theme/ }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('opens the export dialog and switches its tabs', async () => {
    await renderEditor();
    fireEvent.click(screen.getByRole('button', { name: 'Export' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('button', { name: /Copy Markdown/ })).toBeTruthy();
    fireEvent.click(within(dialog).getByRole('tab', { name: /Action/ }));
    expect((await within(dialog).findAllByText('Schedule')).length).toBeGreaterThan(0);
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('adds a block from the command palette', async () => {
    await renderEditor();
    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    const search = await screen.findByPlaceholderText(/Search actions, blocks, templates, themes/);
    fireEvent.change(search, { target: { value: 'divider' } });
    fireEvent.keyDown(search, { key: 'Enter' });
    await waitFor(() => expect(blockNames()).toContain('Divider'));
  });
});

describe('docs', () => {
  it('finds a section with search', async () => {
    await open('#/docs');
    render(<Root />);
    const input = await screen.findByRole('textbox', { name: 'Search the docs' }, SLOW);
    fireEvent.change(input, { target: { value: 'passphrase' } });
    const hit = await screen.findByRole('link', { name: /How tokens are stored/ });
    expect(hit.getAttribute('href')).toBe('#/docs/live-data/how-tokens-are-stored');
  });

  it('adds a block to the README from the live reference', async () => {
    await open('#/docs/block-reference');
    render(<Root />);
    const card = await screen.findByRole('heading', { level: 3, name: 'Divider' }, SLOW);
    fireEvent.click(within(card.closest('article')!).getByRole('button', { name: /Add to my README/ }));
    await waitFor(() => expect(window.location.hash).toBe('#/editor'));
    expect(doc().blocks.some((b) => b.type === 'divider')).toBe(true);
  });
});
