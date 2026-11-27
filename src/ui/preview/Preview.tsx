import darkCss from 'github-markdown-css/github-markdown-dark.css?raw';
import lightCss from 'github-markdown-css/github-markdown-light.css?raw';
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { Asset } from '../../core/render/context';
import type { Unit } from '../../core/render/generate';
import { postProcess, renderMarkdown } from './render';
import { useAssetUrls } from './useAssetUrls';

const FRAME_CSS = `
  :host { display: block; }
  .frame { border-radius: 8px; margin: 0 auto; overflow: hidden; transition: max-width .2s; }
  .frame.light { background: #ffffff; border: 1px solid #d1d9e0; }
  .frame.dark { background: #0d1117; border: 1px solid #3d444d; }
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
  .selectable .rg-unit:hover { outline-color: rgba(139, 108, 255, .45); }
  .rg-unit.selected { outline: 2px solid #8b6cff; }
  .markdown-body img { background-color: transparent; }
`;

interface Props {
  units?: Unit[];
  markdown?: string;
  assets: Asset[];
  theme: 'light' | 'dark';
  device: 'desktop' | 'mobile';
  username: string;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

export function Preview({ units, markdown = '', assets, theme, device, username, selectedId, onSelect }: Props) {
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
        <div class="frame ${theme} ${device}" style="max-width:${device === 'mobile' ? '390px' : '900px'}">
          <div class="frame-head"><span>${(username || 'your-username').replace(/[^\w.-]/g, '')}</span><span>/</span><span>README.md</span></div>
          <article class="markdown-body${onSelect ? ' selectable' : ''}"></article>
        </div>`;
      body = root.querySelector<HTMLElement>('.markdown-body')!;
      chunks.forEach((chunk, i) => {
        const el = document.createElement('div');
        el.className = 'rg-unit';
        el.dataset.ids = chunk.blockIds.join(' ');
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
