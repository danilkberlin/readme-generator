import DOMPurify from 'dompurify';
import { marked } from 'marked';

marked.setOptions({ gfm: true, breaks: false });

/**
 * Markdown → sanitized HTML. Like GitHub, inline styles, <style> and scripts
 * are stripped, so the preview shows what GitHub will actually render.
 */
export function renderMarkdown(markdown: string): string {
  const html = marked.parse(markdown, { async: false });
  return DOMPurify.sanitize(html, {
    ADD_TAGS: ['picture', 'source'],
    ADD_ATTR: ['align', 'valign', 'srcset', 'media', 'target'],
    FORBID_TAGS: ['style', 'script', 'iframe', 'form'],
    FORBID_ATTR: ['style', 'class', 'id'],
  });
}

/**
 * Simulates GitHub's theme switch: picks the matching <source> of every
 * <picture>, maps relative asset paths to object URLs and opens links in a new tab.
 */
export function postProcess(root: ParentNode, theme: 'light' | 'dark', assetUrls: Map<string, string>) {
  root.querySelectorAll('picture').forEach((picture) => {
    const sources = [...picture.querySelectorAll('source')];
    const match = sources.find((s) => (s.getAttribute('media') ?? '').includes(theme));
    const image = picture.querySelector('img');
    if (match && image) image.setAttribute('src', match.getAttribute('srcset') ?? '');
    sources.forEach((s) => s.remove());
  });
  root.querySelectorAll('img').forEach((image) => {
    const src = (image.getAttribute('src') ?? '').replace(/^\.\//, '');
    const mapped = assetUrls.get(src);
    if (mapped) image.setAttribute('src', mapped);
    image.setAttribute('loading', 'lazy');
  });
  root.querySelectorAll('a[href]').forEach((a) => {
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener noreferrer');
  });
}
