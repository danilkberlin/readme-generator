/**
 * Documentation content: the Markdown guides in /docs, rendered for the in-app docs page.
 * The same files are what GitHub shows in the repository, so links are written GitHub-style
 * (`./04-live-data.md#heading`) and rewritten to hash routes here.
 */
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { docsHref } from '../../state/route';

export const REPO_URL = 'https://github.com/danilkberlin/readme-generator';

export interface DocPage {
  slug: string;
  file: string;
  title: string;
  markdown: string;
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

/** `docs/03-blocks.md` → `blocks`. */
export const slugFromFile = (file: string) =>
  file
    .replace(/^.*\//, '')
    .replace(/\.md$/i, '')
    .replace(/^\d+-/, '');

/** GitHub-compatible heading anchor: lower case, punctuation dropped, spaces become hyphens. */
export const headingId = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');

/** Orders numbered guide files and reads each title from its first `# ` heading. */
export function buildPages(files: Record<string, string>): DocPage[] {
  return Object.keys(files)
    .filter((path) => /\/\d+-[^/]+\.md$/i.test(path))
    .sort((a, b) => a.localeCompare(b))
    .map((path) => {
      const markdown = files[path];
      const file = path.replace(/^.*\//, '');
      const title = /^#\s+(.+)$/m.exec(markdown)?.[1].trim() ?? slugFromFile(file);
      return { slug: slugFromFile(file), file, title, markdown };
    });
}

const files = import.meta.glob('../../../docs/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export const DOC_PAGES: DocPage[] = buildPages(files);

/** Turns a link written for GitHub into one that works inside the app. */
export function rewriteHref(href: string, page: string): string {
  if (/^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith('#/')) return href;
  if (href.startsWith('#')) return docsHref(page, href.slice(1));
  const [rawPath, anchor] = href.split('#');
  // Resolve relative to /docs.
  const parts = ['docs'];
  for (const segment of rawPath.split('/')) {
    if (segment === '' || segment === '.') continue;
    if (segment === '..') parts.pop();
    else parts.push(segment);
  }
  const resolved = parts.join('/');
  const guide = DOC_PAGES.find((p) => `docs/${p.file}` === resolved);
  if (guide) return docsHref(guide.slug, anchor);
  if (resolved === 'README.md') return `${REPO_URL}${anchor ? `#${anchor}` : ''}`;
  return `${REPO_URL}/blob/main/${resolved}${anchor ? `#${anchor}` : ''}`;
}

/**
 * Markdown → sanitised HTML with heading anchors, rewritten links, copy buttons on code
 * blocks and scrollable tables. Returns the table of contents (h2 and h3) alongside.
 */
export function renderDoc(markdown: string, page: string): { html: string; toc: TocItem[] } {
  const raw = marked.parse(markdown, { async: false, gfm: true }) as string;
  const tpl = document.createElement('template');
  tpl.innerHTML = DOMPurify.sanitize(raw);
  const root = tpl.content;

  // The page header shows the title.
  root.querySelector('h1')?.remove();

  const toc: TocItem[] = [];
  const seen = new Map<string, number>();
  root.querySelectorAll('h2, h3, h4').forEach((h) => {
    const base = headingId(h.textContent ?? '');
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    const id = n ? `${base}-${n}` : base;
    h.id = id;
    const anchor = document.createElement('a');
    anchor.className = 'heading-anchor';
    anchor.href = docsHref(page, id);
    anchor.setAttribute('aria-label', `Link to ${h.textContent}`);
    anchor.textContent = '#';
    h.append(anchor);
    if (h.tagName === 'H2' || h.tagName === 'H3') toc.push({ id, text: h.textContent?.replace(/#$/, '').trim() ?? '', level: h.tagName === 'H2' ? 2 : 3 });
  });

  root.querySelectorAll<HTMLAnchorElement>('a[href]:not(.heading-anchor)').forEach((a) => {
    const href = rewriteHref(a.getAttribute('href') ?? '', page);
    a.setAttribute('href', href);
    if (/^https?:/.test(href)) {
      a.target = '_blank';
      a.rel = 'noreferrer';
    }
  });

  root.querySelectorAll('pre').forEach((pre) => {
    const wrap = document.createElement('div');
    wrap.className = 'code-block';
    const lang = /language-(\w+)/.exec(pre.querySelector('code')?.className ?? '')?.[1];
    if (lang) wrap.dataset.lang = lang;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-code';
    button.textContent = 'Copy';
    pre.replaceWith(wrap);
    wrap.append(pre, button);
  });

  root.querySelectorAll('table').forEach((table) => {
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    table.replaceWith(wrap);
    wrap.append(table);
  });

  const out = document.createElement('div');
  out.append(root);
  return { html: out.innerHTML, toc };
}

/* ------------------------------------------------------------------------- */
/* Search                                                                     */
/* ------------------------------------------------------------------------- */

export interface SearchHit {
  page: string;
  pageTitle: string;
  heading?: string;
  headingId?: string;
  snippet: string;
}

const plain = (md: string) =>
  md
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```\w*/g, ''))
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_>|#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Full-text search over the guides, section by section. Every word of the query must match. */
export function searchDocs(pages: DocPage[], query: string, limit = 8): SearchHit[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const hits: (SearchHit & { score: number })[] = [];
  for (const p of pages) {
    const sections = p.markdown.split(/^(?=#{2,3}\s)/m);
    for (const section of sections) {
      const headingMatch = /^#{2,3}\s+(.+)$/m.exec(section);
      const heading = section.startsWith('#') && headingMatch && !section.startsWith('# ') ? headingMatch[1].trim() : undefined;
      const body = plain(heading ? section.slice(headingMatch![0].length) : section.replace(/^#\s+.+$/m, ''));
      const haystack = `${p.title} ${heading ?? ''} ${body}`.toLowerCase();
      if (!terms.every((t) => haystack.includes(t))) continue;
      const titleText = `${p.title} ${heading ?? ''}`.toLowerCase();
      const score = terms.reduce((s, t) => s + (titleText.includes(t) ? 3 : 1), 0);
      const at = Math.max(0, body.toLowerCase().indexOf(terms[0]));
      const start = Math.max(0, at - 50);
      const snippet = `${start > 0 ? '…' : ''}${body.slice(start, start + 140).trim()}${start + 140 < body.length ? '…' : ''}`;
      hits.push({ page: p.slug, pageTitle: p.title, heading, headingId: heading ? headingId(heading) : undefined, snippet, score });
    }
  }
  return hits
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ score: _score, ...hit }) => hit);
}
