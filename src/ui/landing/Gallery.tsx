import { useEffect, useMemo, useRef, useState } from 'react';
import { generate } from '../../core/render/generate';
import { sampleLiveData } from '../../core/sample';
import { type Template, TEMPLATES } from '../../core/templates';
import { exitRaw } from '../../state/raw';
import { navigate } from '../../state/route';
import { useEditor } from '../../state/store';
import { Modal } from '../common/Modal';
import { useExport } from '../export/exportState';
import { burst } from '../fx/confetti';
import { Icon } from '../icons/Icon';
import { Preview } from '../preview/Preview';
import { SectionTitle } from './SectionTitle';

function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen || !ref.current) return;
    if (!('IntersectionObserver' in window)) return setSeen(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { rootMargin: '200px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [seen]);
  return { ref, seen };
}

/** Loads a template into the editor and opens it. */
export function templateLoader(t: Template) {
  return () => {
    exitRaw();
    const { history, load, notify } = useEditor.getState();
    load(t.build(history.present.username));
    if (t.nightly) useExport.getState().set({ includeWorkflow: true, cron: '0 3 * * *' });
    notify(`Template “${t.name}” loaded — make it yours`);
    navigate('editor');
    setTimeout(() => burst(), 150);
  };
}

function TemplatePreview({ t, scale }: { t: Template; scale: number }) {
  const result = useMemo(() => {
    const doc = t.build('octocat');
    doc.style = { ...doc.style, seasonal: false };
    return generate(doc, sampleLiveData('octocat'));
  }, [t]);
  return (
    <div className="tpl-zoom" style={{ zoom: scale }}>
      <Preview units={result.units} assets={result.assets} theme="dark" device="desktop" username="octocat" />
    </div>
  );
}

function TemplateCard({ t, index, onOpen }: { t: Template; index: number; onOpen: () => void }) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const use = templateLoader(t);
  const doc = useMemo(() => t.build('octocat'), [t]);
  const tags = [
    `${doc.blocks.length} blocks`,
    doc.style.layout === 'two-column' ? 'Two columns' : doc.style.layout === 'centered' ? 'Centered' : 'One column',
    doc.style.textMode === 'images' ? 'Images only' : 'Markdown',
  ];
  return (
    <article className={`tpl-card reveal${t.nightly ? ' featured' : ''}`} style={{ '--i': index } as React.CSSProperties}>
      <div className="tpl-head">
        <span className="tpl-icon">
          <Icon name={t.icon} size={20} />
        </span>
        <div>
          <h3>
            {t.name}
            {t.nightly && <span className="menu-badge">nightly</span>}
          </h3>
          <p>{t.description}</p>
        </div>
      </div>
      <button type="button" className="tpl-window" ref={ref as unknown as React.Ref<HTMLButtonElement>} onClick={onOpen} aria-label={`Preview the ${t.name} template`}>
        <span className="tpl-bar">
          <i />
          <i />
          <i />
        </span>
        <span className="tpl-screen">{seen ? <TemplatePreview t={t} scale={t.nightly ? 0.55 : 0.42} /> : <span className="tpl-skeleton" />}</span>
        <span className="tpl-hover">
          <Icon name="maximize" size={16} /> Full preview
        </span>
      </button>
      <div className="tpl-foot">
        <div className="tpl-tags">
          {tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <button type="button" className="btn primary sm" onClick={use}>
          <Icon name="wand" size={14} /> Use template
        </button>
      </div>
    </article>
  );
}

export function Gallery() {
  const [open, setOpen] = useState<Template | null>(null);
  const ordered = [...TEMPLATES].filter((t) => t.id !== 'blank');
  return (
    <section id="templates" className="land-section">
      <SectionTitle index={2} icon="layers" kicker="Templates" title={<>Start from something <em>beautiful</em></>}>
        Every preview below is rendered live by the same engine as the editor, with sample data for @octocat. Pick one, then make it yours.
      </SectionTitle>
      <div className="tpl-grid">
        {ordered.map((t, i) => (
          <TemplateCard key={t.id} t={t} index={i} onOpen={() => setOpen(t)} />
        ))}
      </div>
      {open && (
        <Modal title={`${open.name} — live preview`} onClose={() => setOpen(null)}>
          <div className="tpl-full">
            <TemplatePreview t={open} scale={0.85} />
          </div>
          <div className="tpl-full-foot">
            <span className="faint small">{open.description}</span>
            <button type="button" className="btn primary" onClick={templateLoader(open)}>
              <Icon name="wand" size={15} /> Use this template
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
