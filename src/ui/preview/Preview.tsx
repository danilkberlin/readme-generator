import darkCss from 'github-markdown-css/github-markdown-dark.css?raw';
import lightCss from 'github-markdown-css/github-markdown-light.css?raw';
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { Asset } from '../../core/render/context';
import type { Unit } from '../../core/render/generate';
import { postProcess, renderMarkdown } from './render';
import { useAssetUrls } from './useAssetUrls';

const FRAME_CSS = `
  :host { display: block; }
  .frame { margin: 0 auto; overflow: hidden; }
  .frame.light { background: #ffffff; }
  .frame.dark { background: #0d1117; }
  .frame-head { display: flex; align-items: center; gap: 6px; padding: 10px 16px; font: 600 12px ui-monospace, SFMono-Regular, Menlo, monospace; }
  .light .frame-head { color: #59636e; border-bottom: 1px solid #d1d9e0; background: #f6f8fa; }
  .dark .frame-head { color: #9198a1; border-bottom: 1px solid #3d444d; background: #151b23; }
  .markdown-body { padding: 24px 32px 32px; box-sizing: border-box; min-height: 240px; font-size: 16px; }
  .mobile .markdown-body { padding: 16px; }
  .rg-unit { position: relative; border-radius: 6px; outline: 2px dashed transparent; outline-offset: 6px; transition: outline-color .12s; margin-bottom: 16px; }
  .rg-unit::after { content: ""; display: table; clear: both; }
  .rg-unit > :first-child { margin-top: 0 !important; }
  .rg-unit > :last-child { margin-bottom: 0 !important; }
  .selectable .rg-unit { cursor: pointer; }
  .selectable .rg-unit:hover { outline-color: color-mix(in srgb, var(--glow-1, #f0641e) 55%, transparent); }
  .selectable .rg-unit[data-label]:hover::before { content: attr(data-label); position: absolute; top: -18px; left: -6px; z-index: 2; padding: 2px 8px; border-radius: 6px 6px 6px 0; font: 500 10.5px 'DM Mono', ui-monospace, monospace; letter-spacing: .06em; color: #2a1a10; background: var(--orange, #f0641e); box-shadow: inset 0 0 0 1.5px #2a1a10, 2px 2px 0 #2a1a10; pointer-events: none; animation: tag .25s ease-out; }
  .rg-unit.selected { outline: 2px solid var(--glow-1, #f0641e); animation: spot 2.4s ease-in-out infinite; }
  @keyframes spot { 0%, 100% { box-shadow: 0 0 0 6px color-mix(in srgb, var(--glow-1, #f0641e) 10%, transparent); } 50% { box-shadow: 0 0 0 12px color-mix(in srgb, var(--glow-1, #f0641e) 4%, transparent), 0 0 40px color-mix(in srgb, var(--glow-1, #f0641e) 25%, transparent); } }
  @keyframes tag { from { opacity: 0; transform: translateY(4px); } }
  @media (prefers-reduced-motion: reduce) { .rg-unit.selected, .rg-unit::before { animation: none !important; } }
  .markdown-body img { background-color: transparent; }
`;

interface Props {
  units?: Unit[];
  /** Block labels shown as a tag when hovering a section. */
  labels?: Record<string, string>;
  markdown?: string;
  assets: Asset[];
  theme: 'light' | 'dark';
  device: 'desktop' | 'mobile';
  username: string;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

export function Preview({ units, labels, markdown = '', assets, theme, device, username, selectedId, onSelect }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<ShadowRoot | null>(null);
  const rendered = useRef<{ theme: string; device: string; htmls: string[]; urls: Map<string, string>; username: string } | null>(null);
  const assetUrls = useAssetUrls(assets);

  useLayoutEffect(() => {
    if (hostRef.current && !shadowRef.current) {
      shadowRef.current = hostRef.current.shadowRoot ?? hostRef.current.attachShadow({ mode: 'open' });
    }
  }, []);

  // Render units, re-rendering only those whose Markdown changed.
  useEffect(() => {
    const root = shadowRef.current;
    if (!root) return;
    const chunks = units ?? [{ blockIds: [], text: markdown }];
    const htmls = chunks.map((u) => renderMarkdown(u.text));
    const prev = rendered.current;
    let body = root.querySelector<HTMLElement>('.markdown-body');
    const rebuild = !prev || !body || prev.theme !== theme || prev.device !== device || prev.username !== username || prev.htmls.length !== htmls.length;

    if (rebuild) {
      root.innerHTML = `<style>${theme === 'dark' ? darkCss : lightCss}${FRAME_CSS}</style>
        <div class="frame ${theme} ${device}">
          <div class="frame-head"><span>${(username || 'your-username').replace(/[^\w.-]/g, '')}</span><span>/</span><span>README.md</span></div>
          <article class="markdown-body${onSelect ? ' selectable' : ''}"></article>
        </div>`;
      body = root.querySelector<HTMLElement>('.markdown-body')!;
      chunks.forEach((chunk, i) => {
        const el = document.createElement('div');
        el.className = 'rg-unit';
        el.dataset.ids = chunk.blockIds.join(' ');
        const label = chunk.blockIds[0] && labels?.[chunk.blockIds[0]];
        if (label) el.dataset.label = label;
        el.innerHTML = htmls[i];
        postProcess(el, theme, assetUrls);
        body!.appendChild(el);
      });
    } else {
      const urlsChanged = prev.urls !== assetUrls;
      const els = body!.querySelectorAll<HTMLElement>(':scope > .rg-unit');
      chunks.forEach((chunk, i) => {
        const el = els[i];
        el.dataset.ids = chunk.blockIds.join(' ');
        const label = chunk.blockIds[0] && labels?.[chunk.blockIds[0]];
        if (label) el.dataset.label = label;
        else delete el.dataset.label;
        if (urlsChanged || prev.htmls[i] !== htmls[i]) {
          el.innerHTML = htmls[i];
          postProcess(el, theme, assetUrls);
        }
      });
    }
    rendered.current = { theme, device, htmls, urls: assetUrls, username };
  }, [units, markdown, theme, device, assetUrls, username, onSelect]);

  // Selection highlight.
  useEffect(() => {
    const root = shadowRef.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>('.rg-unit').forEach((el) => {
      el.classList.toggle('selected', !!selectedId && (el.dataset.ids ?? '').split(' ').includes(selectedId));
    });
  });

  return (
    <div
      ref={hostRef}
      className="preview-host"
      onClick={(e) => {
        if (!onSelect) return;
        const path = e.nativeEvent.composedPath();
        const anchor = path.find((n): n is HTMLAnchorElement => n instanceof HTMLAnchorElement);
        if (anchor && !(e.metaKey || e.ctrlKey)) e.preventDefault();
        const unit = path.find((n): n is HTMLElement => n instanceof HTMLElement && n.classList.contains('rg-unit'));
        const id = unit?.dataset.ids?.split(' ').filter(Boolean)[0];
        if (id) onSelect(id);
      }}
    />
  );
}
