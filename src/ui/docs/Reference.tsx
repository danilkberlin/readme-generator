/** Live reference pages generated from the block, template and theme definitions. */
import { BLOCK_CATEGORIES, BLOCKS, type Field } from '../../core/blocks/definitions';
import { TEMPLATES } from '../../core/templates';
import { applyTheme, getPalettePreset, THEME_PRESETS } from '../../core/themes';
import type { Palette } from '../../core/types';
import { navigate } from '../../state/route';
import { useEditor } from '../../state/store';
import { Icon } from '../icons/Icon';
import { templateLoader } from '../landing/Gallery';
import type { TocItem } from './content';

export interface ReferencePage {
  slug: string;
  title: string;
  lead: string;
  toc: TocItem[];
}

export const REFERENCE_PAGES: ReferencePage[] = [
  {
    slug: 'block-reference',
    title: 'Blocks',
    lead: `All ${BLOCKS.length} blocks with every setting, generated from the editor's own definitions.`,
    toc: BLOCK_CATEGORIES.map((c) => ({ id: `cat-${c.toLowerCase()}`, text: c, level: 2 as const })),
  },
  {
    slug: 'template-reference',
    title: 'Templates',
    lead: `${TEMPLATES.length} starter templates. Each one is a full document: blocks, theme and settings.`,
    toc: TEMPLATES.map((t) => ({ id: `tpl-${t.id}`, text: t.name, level: 2 as const })),
  },
  {
    slug: 'theme-reference',
    title: 'Themes',
    lead: `${THEME_PRESETS.length} themes. A theme sets the palette, badge style, corner radius and motion in one step.`,
    toc: THEME_PRESETS.map((t) => ({ id: `theme-${t.id}`, text: t.name, level: 2 as const })),
  },
];

export function Reference({ slug }: { slug: string }) {
  if (slug === 'block-reference') return <BlockReference />;
  if (slug === 'template-reference') return <TemplateReference />;
  return <ThemeReference />;
}

/* ------------------------------------------------------------------------- */

const KIND: Record<Field['kind'], string> = {
  text: 'Text',
  textarea: 'Multi-line text',
  number: 'Number',
  select: 'Choice',
  toggle: 'On / off',
  tech: 'Technologies',
  list: 'List',
};

function fieldDetail(f: Field): string {
  switch (f.kind) {
    case 'select':
      return f.options.map((o) => o.label).join(' · ');
    case 'number':
      return f.min !== undefined && f.max !== undefined ? `${f.min}–${f.max}` : '';
    case 'list':
      return `Each ${f.itemLabel.toLowerCase()}: ${f.itemFields.map((x) => x.label).join(', ')}`;
    case 'tech':
      return 'Pick from the catalog of brand logos or type your own';
    default:
      return 'placeholder' in f && f.placeholder ? `e.g. ${f.placeholder}` : '';
  }
}

function addBlock(type: (typeof BLOCKS)[number]['type'], label: string) {
  const s = useEditor.getState();
  s.addBlock(type);
  s.setLeftTab('blocks');
  s.notify(`${label} added to your README`);
  navigate('editor');
}

function BlockReference() {
  return (
    <div className="ref">
      {BLOCK_CATEGORIES.map((cat) => (
        <section key={cat} className={`ref-group cat-${cat}`}>
          <h2 id={`cat-${cat.toLowerCase()}`}>{cat}</h2>
          {BLOCKS.filter((b) => b.category === cat).map((b) => (
            <article key={b.type} className="ref-card" id={`block-${b.type}`}>
              <header className="ref-card-head">
                <span className="tile-icon">
                  <Icon name={b.icon} size={18} />
                </span>
                <div>
                  <h3>{b.label}</h3>
                  <p>{b.description}</p>
                </div>
                <code className="ref-type">{b.type}</code>
              </header>
              <div className="ref-tags">
                {b.card && <span>Image card</span>}
                {b.sizable && <span>Sizes S · M · L</span>}
                <span>Align · Column</span>
              </div>
              {b.fields.length > 0 && (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Setting</th>
                        <th>Type</th>
                        <th>Options and notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {b.fields.map((f) => (
                        <tr key={f.key}>
                          <td>
                            <strong>{f.label}</strong>
                            <code>{f.key}</code>
                          </td>
                          <td>
                            {KIND[f.kind]}
                            {f.showIf && <em className="ref-cond">conditional</em>}
                          </td>
                          <td>
                            {fieldDetail(f)}
                            {f.help && <span className="ref-help">{f.help}</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <button type="button" className="btn sm" onClick={() => addBlock(b.type, b.label)}>
                <Icon name="plus" size={15} /> Add to my README
              </button>
            </article>
          ))}
        </section>
      ))}
      <p className="ref-foot">
        Settings marked <em className="ref-cond">conditional</em> appear only for some choices of another setting, for example the
        typing lines of a header that uses the typewriter banner.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------------- */

function TemplateReference() {
  return (
    <div className="ref">
      {TEMPLATES.map((t) => {
        const doc = t.build('octocat');
        const theme = THEME_PRESETS.find((x) => x.id === doc.style.themeId)?.name ?? doc.style.themeId;
        const visible = doc.blocks.filter((b) => !b.hidden);
        const labels = [...new Set(visible.map((b) => BLOCKS.find((m) => m.type === b.type)?.label ?? b.type))];
        return (
          <article key={t.id} className="ref-card" id={`tpl-${t.id}`}>
            <header className="ref-card-head">
              <span className="tile-icon">
                <Icon name={t.icon} size={18} />
              </span>
              <div>
                <h3>
                  {t.name} {t.nightly && <span className="ref-badge">nightly</span>}
                </h3>
                <p>{t.description}</p>
              </div>
            </header>
            <dl className="ref-facts">
              <div>
                <dt>Blocks</dt>
                <dd>{visible.length}</dd>
              </div>
              <div>
                <dt>Theme</dt>
                <dd>{theme}</dd>
              </div>
              <div>
                <dt>Layout</dt>
                <dd>{{ single: 'One column', 'two-column': 'Two columns', centered: 'Centered' }[doc.style.layout]}</dd>
              </div>
              <div>
                <dt>Text</dt>
                <dd>{doc.style.textMode === 'images' ? 'Images only' : 'Markdown'}</dd>
              </div>
            </dl>
            {labels.length > 0 && (
              <div className="ref-tags">
                {labels.map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </div>
            )}
            <button type="button" className="btn primary sm" onClick={templateLoader(t)}>
              <Icon name="wand" size={15} /> Use template
            </button>
          </article>
        );
      })}
      <p className="ref-foot">Using a template replaces the blocks and style of your current README. Undo brings it back.</p>
    </div>
  );
}

/* ------------------------------------------------------------------------- */

function Swatches({ palette, label }: { palette: Palette; label: string }) {
  return (
    <div className="ref-palette" style={{ background: palette.background, color: palette.text }}>
      <span className="ref-palette-label">{label}</span>
      <span className="ref-palette-text">Aa</span>
      <i style={{ background: palette.primary }} title={`Primary ${palette.primary}`} />
      <i style={{ background: palette.accent }} title={`Accent ${palette.accent}`} />
    </div>
  );
}

function applyThemeAndEdit(id: string, name: string) {
  const s = useEditor.getState();
  s.updateStyle(applyTheme(s.history.present.style, id));
  s.setLeftTab('style');
  s.notify(`${name} theme applied`);
  navigate('editor');
}

function ThemeReference() {
  return (
    <div className="ref ref-themes">
      {THEME_PRESETS.map((t) => {
        const p = getPalettePreset(t.paletteId);
        return (
          <article key={t.id} className="ref-card" id={`theme-${t.id}`}>
            <header className="ref-card-head">
              <div>
                <h3>{t.name}</h3>
                <p>{t.description}</p>
              </div>
              <code className="ref-type">{t.id}</code>
            </header>
            <div className="ref-palettes">
              <Swatches palette={p.light} label="light" />
              <Swatches palette={p.dark} label="dark" />
            </div>
            <dl className="ref-facts">
              <div>
                <dt>Badges</dt>
                <dd>{t.badgeStyle}</dd>
              </div>
              <div>
                <dt>Radius</dt>
                <dd>{t.radius}px</dd>
              </div>
              <div>
                <dt>Motion</dt>
                <dd>{t.animations ? 'Animated' : 'Still'}</dd>
              </div>
            </dl>
            <button type="button" className="btn sm" onClick={() => applyThemeAndEdit(t.id, t.name)}>
              <Icon name="palette" size={15} /> Apply theme
            </button>
          </article>
        );
      })}
    </div>
  );
}
