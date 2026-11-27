// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { buildPages, DOC_PAGES, headingId, renderDoc, rewriteHref, searchDocs, slugFromFile } from './content';

describe('docs pages', () => {
  it('loads the numbered guides in order with their titles', () => {
    expect(DOC_PAGES.length).toBeGreaterThanOrEqual(9);
    expect(DOC_PAGES[0]).toMatchObject({ slug: 'getting-started', title: 'Getting started', file: '01-getting-started.md' });
    expect(DOC_PAGES.map((p) => p.file)).toEqual([...DOC_PAGES.map((p) => p.file)].sort());
    expect(new Set(DOC_PAGES.map((p) => p.slug)).size).toBe(DOC_PAGES.length);
  });

  it('skips files without a number and falls back to the slug for a title', () => {
    const pages = buildPages({ '../docs/README.md': '# Index', '../docs/02-b.md': 'no heading', '../docs/01-a.md': '# Alpha' });
    expect(pages.map((p) => [p.slug, p.title])).toEqual([
      ['a', 'Alpha'],
      ['b', 'b'],
    ]);
  });

  it('builds GitHub-compatible slugs and anchors', () => {
    expect(slugFromFile('docs/07-cli-and-config.md')).toBe('cli-and-config');
    expect(headingId('How tokens are stored')).toBe('how-tokens-are-stored');
    expect(headingId('`style`')).toBe('style');
    expect(headingId('Visual ⇄ Markdown')).toBe('visual--markdown');
  });
});

describe('rewriteHref', () => {
  it('maps guide links to hash routes', () => {
    expect(rewriteHref('./04-live-data.md', 'blocks')).toBe('#/docs/live-data');
    expect(rewriteHref('./04-live-data.md#how-tokens-are-stored', 'blocks')).toBe('#/docs/live-data/how-tokens-are-stored');
    expect(rewriteHref('#two-columns', 'blocks')).toBe('#/docs/blocks/two-columns');
  });

  it('sends other repository files to GitHub and leaves absolute links alone', () => {
    expect(rewriteHref('../README.md#architecture', 'self-hosting')).toBe('https://github.com/danilkberlin/readme-generator#architecture');
    expect(rewriteHref('../src/core/export/workflow.ts', 'self-hosting')).toBe('https://github.com/danilkberlin/readme-generator/blob/main/src/core/export/workflow.ts');
    expect(rewriteHref('https://example.com/x', 'a')).toBe('https://example.com/x');
    expect(rewriteHref('mailto:me@example.com', 'a')).toBe('mailto:me@example.com');
    expect(rewriteHref('#/editor', 'a')).toBe('#/editor');
  });
});

describe('renderDoc', () => {
  const md = [
    '# Title',
    'Intro with a [guide link](./06-publishing.md) and an [external one](https://github.com).',
    '## First part',
    '```bash',
    'npm run dev',
    '```',
    '### Detail',
    '| A | B |',
    '| --- | --- |',
    '| 1 | 2 |',
    '## First part',
    '<script>alert(1)</script><img src=x onerror="alert(1)">',
  ].join('\n');

  it('drops the title, anchors headings and returns an outline', () => {
    const { html, toc } = renderDoc(md, 'demo');
    expect(html).not.toContain('<h1');
    expect(toc).toEqual([
      { id: 'first-part', text: 'First part', level: 2 },
      { id: 'detail', text: 'Detail', level: 3 },
      { id: 'first-part-1', text: 'First part', level: 2 },
    ]);
    expect(html).toContain('href="#/docs/demo/detail"');
  });

  it('rewrites links, wraps code and tables, and sanitises HTML', () => {
    const { html } = renderDoc(md, 'demo');
    expect(html).toContain('href="#/docs/publishing"');
    expect(html).toMatch(/href="https:\/\/github.com" target="_blank" rel="noreferrer"/);
    expect(html).toContain('<div class="code-block" data-lang="bash">');
    expect(html).toContain('class="copy-code"');
    expect(html).toContain('<div class="table-wrap"><table>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('onerror');
  });
});

describe('searchDocs', () => {
  it('finds sections where every word matches and links to the heading', () => {
    const hits = searchDocs(DOC_PAGES, 'passphrase pbkdf2');
    expect(hits[0]).toMatchObject({ page: 'live-data', heading: 'How tokens are stored', headingId: 'how-tokens-are-stored' });
    expect(hits[0].snippet.toLowerCase()).toContain('pbkdf2');
  });

  it('returns nothing for empty or unknown queries', () => {
    expect(searchDocs(DOC_PAGES, '   ')).toEqual([]);
    expect(searchDocs(DOC_PAGES, 'zzqxj')).toEqual([]);
  });
});

describe('docs integrity', () => {
  it('every link between guides points to an existing page and heading', () => {
    const anchors = new Map(DOC_PAGES.map((p) => [p.slug, new Set(renderDoc(p.markdown, p.slug).toc.map((t) => t.id))]));
    const broken: string[] = [];
    for (const p of DOC_PAGES) {
      for (const [, href] of p.markdown.matchAll(/\]\((\.\/[^)\s]+\.md(?:#[^)\s]+)?)\)/g)) {
        const route = rewriteHref(href, p.slug);
        const [, , page, heading] = route.split('/');
        if (!route.startsWith('#/docs/') || !anchors.has(page)) broken.push(`${p.file}: ${href}`);
        else if (heading && !anchors.get(page)!.has(heading)) broken.push(`${p.file}: ${href} (no heading)`);
      }
    }
    expect(broken).toEqual([]);
  });
});
