import { useEffect, useMemo, useRef, useState } from 'react';
import { docsHref, parseDocsLocation, useHash } from '../../state/route';
import { KEYS, storage } from '../../state/storage';
import { Backdrop } from '../fx/Backdrop';
import { Icon } from '../icons/Icon';
import { SiteNav } from '../landing/SiteNav';
import { DOC_PAGES, REPO_URL, renderDoc, searchDocs, type TocItem } from './content';
import { Reference, REFERENCE_PAGES } from './Reference';

interface NavEntry {
  slug: string;
  title: string;
  group: 'Guides' | 'Live reference';
}

const ENTRIES: NavEntry[] = [
  ...DOC_PAGES.map((p) => ({ slug: p.slug, title: p.title, group: 'Guides' as const })),
  ...REFERENCE_PAGES.map((p) => ({ slug: p.slug, title: p.title, group: 'Live reference' as const })),
];

const readingTime = (md: string) => Math.max(1, Math.round(md.split(/\s+/).length / 220));

/** Documentation: Markdown guides from /docs plus live reference pages, with search and an outline. */
export function Docs() {
  const hash = useHash();
  const { page, heading } = parseDocsLocation(hash);
  const slug = page ?? ENTRIES[0].slug;
  const index = ENTRIES.findIndex((e) => e.slug === slug);
  const guide = DOC_PAGES.find((p) => p.slug === slug);
  const reference = REFERENCE_PAGES.find((p) => p.slug === slug);
  const hasWork = storage.get(KEYS.doc) !== null;

  const rendered = useMemo(() => (guide ? renderDoc(guide.markdown, guide.slug) : null), [guide]);
  const toc: TocItem[] = rendered?.toc ?? reference?.toc ?? [];
  const active = useActiveHeading(toc, slug, heading);

  // Scroll to the heading in the hash, or to the top when the page changes.
  useEffect(() => {
    const target = heading ? document.getElementById(heading) : null;
    if (target) target.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0 });
  }, [slug, heading]);

  // On phones the contents are a scrolling chip row: keep the current page's chip in view.
  useEffect(() => {
    const current = document.querySelector<HTMLAnchorElement>('.docs-group a.current');
    const row = current?.closest('ol');
    if (current && row && row.scrollWidth > row.clientWidth) row.scrollLeft = current.offsetLeft - row.offsetLeft - row.clientWidth / 2 + current.offsetWidth / 2;
  }, [slug]);

  useEffect(() => {
    const title = guide?.title ?? reference?.title;
    document.title = title ? `${title} · README Dev-Editor docs` : 'README Dev-Editor docs';
    return () => {
      document.title = 'README Dev-Editor';
    };
  }, [guide, reference]);

  const prev = index > 0 ? ENTRIES[index - 1] : undefined;
  const next = index >= 0 && index < ENTRIES.length - 1 ? ENTRIES[index + 1] : undefined;
  const position = guide ? `Guide ${String(DOC_PAGES.indexOf(guide) + 1).padStart(2, '0')} / ${String(DOC_PAGES.length).padStart(2, '0')}` : 'Live reference';

  return (
    <div className="landing docs-page">
      <Backdrop />
      <SiteNav hasWork={hasWork}>
        <a className="land-link" href="#/">
          Start page
        </a>
        <a className="land-link active" href="#/docs" aria-current="page">
          Docs
        </a>
        <a className="land-link" href={REPO_URL} target="_blank" rel="noreferrer">
          Source
        </a>
      </SiteNav>

      <div className="docs-layout">
        <aside className="docs-side" aria-label="Documentation">
          <DocsSearch />
          <div className="docs-menu">
            {(['Guides', 'Live reference'] as const).map((group) => (
              <nav key={group} className="docs-group">
                <h2>{group}</h2>
                <ol>
                  {ENTRIES.filter((e) => e.group === group).map((e) => (
                    <li key={e.slug}>
                      <a href={docsHref(e.slug)} className={e.slug === slug ? 'current' : ''} aria-current={e.slug === slug ? 'page' : undefined}>
                        {group === 'Guides' && <span className="docs-num">{String(DOC_PAGES.findIndex((p) => p.slug === e.slug) + 1).padStart(2, '0')}</span>}
                        {group === 'Live reference' && <Icon name={e.slug === 'block-reference' ? 'blocks' : e.slug === 'template-reference' ? 'layers' : 'palette'} size={15} />}
                        <span>{e.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ))}
          </div>
        </aside>

        <main className="docs-main">
          {guide || reference ? (
            <>
              <header className="docs-head" key={slug}>
                <span className="eyebrow">
                  <b className="eyebrow-no">{guide ? 'Docs' : 'Live'}</b>
                  {position}
                </span>
                <h1>{guide?.title ?? reference?.title}</h1>
                {reference && <p className="docs-lead">{reference.lead}</p>}
                {guide && (
                  <div className="docs-meta">
                    <span>
                      <Icon name="clock" size={14} /> {readingTime(guide.markdown)} min read
                    </span>
                    <a href={`${REPO_URL}/blob/main/docs/${guide.file}`} target="_blank" rel="noreferrer">
                      <Icon name="pen" size={14} /> Edit on GitHub
                    </a>
                  </div>
                )}
              </header>
              {rendered ? <article className="doc-prose" key={`a-${slug}`} dangerouslySetInnerHTML={{ __html: rendered.html }} onClick={onProseClick} /> : <Reference slug={slug} />}
              <nav className="docs-pager" aria-label="Pages">
                {prev ? (
                  <a href={docsHref(prev.slug)} className="pager-prev">
                    <small>Previous</small>
                    <span>{prev.title}</span>
                  </a>
                ) : (
                  <span />
                )}
                {next && (
                  <a href={docsHref(next.slug)} className="pager-next">
                    <small>Next</small>
                    <span>{next.title}</span>
                  </a>
                )}
              </nav>
            </>
          ) : (
            <div className="docs-missing">
              <h1>Page not found</h1>
              <p>There is no documentation page called “{slug}”.</p>
              <a className="btn primary" href={docsHref(ENTRIES[0].slug)}>
                Start with {ENTRIES[0].title}
              </a>
            </div>
          )}
        </main>

        {toc.length > 0 && (
          <aside className="docs-toc" aria-label="On this page">
            <h2>On this page</h2>
            <ol>
              {toc.map((t) => (
                <li key={t.id} className={`lvl-${t.level}${t.id === active ? ' active' : ''}`}>
                  <a href={docsHref(slug, t.id)}>{t.text}</a>
                </li>
              ))}
            </ol>
          </aside>
        )}
      </div>
    </div>
  );
}

/** Copy buttons inside rendered code blocks. */
function onProseClick(e: React.MouseEvent<HTMLElement>) {
  const button = (e.target as HTMLElement).closest<HTMLButtonElement>('.copy-code');
  if (!button) return;
  const code = button.parentElement?.querySelector('pre')?.innerText ?? '';
  void navigator.clipboard?.writeText(code.trimEnd()).then(
    () => {
      button.textContent = 'Copied';
      button.classList.add('done');
      setTimeout(() => {
        button.textContent = 'Copy';
        button.classList.remove('done');
      }, 1600);
    },
    () => {
      button.textContent = 'Press ⌘C';
    },
  );
}

/** The heading closest to the top of the viewport, for the outline highlight. */
function useActiveHeading(toc: TocItem[], slug: string, initial?: string) {
  const [active, setActive] = useState<string | undefined>();
  useEffect(() => {
    setActive(initial && toc.some((t) => t.id === initial) ? initial : toc[0]?.id);
    if (!toc.length || typeof IntersectionObserver === 'undefined') return;
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top);
          else visible.delete(entry.target.id);
        }
        const first = toc.find((t) => visible.has(t.id));
        if (first) setActive(first.id);
      },
      { rootMargin: '-90px 0px -60% 0px' },
    );
    // Headings render with the page; observe on the next frame.
    const frame = requestAnimationFrame(() => toc.forEach((t) => document.getElementById(t.id) && io.observe(document.getElementById(t.id)!)));
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [toc, slug, initial]);
  return active;
}

function DocsSearch() {
  const [query, setQuery] = useState('');
  const hits = useMemo(() => searchDocs(DOC_PAGES, query), [query]);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="docs-search">
      <label className="search-box">
        <Icon name="search" size={16} />
        <input ref={input} value={query} placeholder="Search the docs" aria-label="Search the docs" onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setQuery('')} />
        {query ? (
          <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
            <Icon name="close" size={14} />
          </button>
        ) : (
          <kbd>/</kbd>
        )}
      </label>
      {query.trim() && (
        <ol className="docs-hits" aria-live="polite">
          {hits.length ? (
            hits.map((h) => (
              <li key={`${h.page}-${h.headingId ?? 'top'}`}>
                <a href={docsHref(h.page, h.headingId)} onClick={() => setQuery('')}>
                  <strong>{h.heading ?? h.pageTitle}</strong>
                  {h.heading && <small>{h.pageTitle}</small>}
                  <span>{h.snippet}</span>
                </a>
              </li>
            ))
          ) : (
            <li className="docs-nohit">Nothing found for “{query}”.</li>
          )}
        </ol>
      )}
    </div>
  );
}
