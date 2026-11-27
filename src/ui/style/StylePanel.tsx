import { useRef, useState } from 'react';
import { derivePalettes, extractColors, fixPalette, palettesFromColors, type ColorCluster } from '../../core/palette';
import { shieldsBadge } from '../../core/render/services';
import { getPalettePreset, PALETTE_PRESETS, THEME_PRESETS, applyTheme } from '../../core/themes';
import type { BadgeStyle, CardMode, HeadingEffect, Layout, Palette, TextMode, ThemeMode } from '../../core/types';
import { useLive } from '../../state/live';
import { useDoc, useEditor } from '../../state/store';
import { avatarUrlFor, loadImagePixels } from './avatar';
import { ColorInput } from './ColorInput';
import { Icon } from '../icons/Icon';
import { ContrastReport } from './ContrastReport';

const LAYOUTS: { value: Layout; label: string }[] = [
  { value: 'single', label: 'One column' },
  { value: 'two-column', label: 'Two columns' },
  { value: 'centered', label: 'Centered' },
];
const THEME_MODES: { value: ThemeMode; label: string; help: string }[] = [
  { value: 'auto', label: 'Follow viewer', help: 'Emits light + dark images that switch with the visitor’s GitHub theme.' },
  { value: 'light', label: 'Light', help: 'One set of images using the light palette.' },
  { value: 'dark', label: 'Dark', help: 'One set of images using the dark palette.' },
];
const CARD_MODES: { value: CardMode; label: string; help: string }[] = [
  {
    value: 'svg',
    label: 'Generated SVG',
    help: 'Cards are rendered here with your palette and live data and saved to the repo (commit, bundle or GitHub Action).',
  },
  { value: 'service', label: 'Public services', help: 'Cards are served by github-readme-stats & co. Works with copy-paste, palette passed as URL params.' },
];
const TEXT_MODES: { value: TextMode; label: string; help: string }[] = [
  { value: 'markdown', label: 'Markdown text', help: 'Titles and lists are regular Markdown.' },
  { value: 'images', label: 'Images only', help: 'Titles, about, posts and lists become animated SVG images — no static text.' },
];
const HEADING_EFFECTS: { value: HeadingEffect; label: string }[] = [
  { value: 'gradient', label: 'Flowing gradient' },
  { value: 'glitch', label: 'Glitch' },
  { value: 'neon', label: 'Neon flicker' },
  { value: 'typewriter', label: 'Typewriter' },
  { value: 'wave', label: 'Letter wave' },
];
const BADGE_STYLES: BadgeStyle[] = ['flat', 'flat-square', 'plastic', 'for-the-badge', 'social'];
const PALETTE_KEYS: (keyof Palette)[] = ['primary', 'accent', 'background', 'text'];

function Swatches({ palette }: { palette: Palette }) {
  return (
    <span className="swatches">
      {PALETTE_KEYS.map((k) => (
        <span key={k} className="swatch-dot" style={{ background: palette[k] }} />
      ))}
    </span>
  );
}

export function StylePanel() {
  const doc = useDoc();
  const style = doc.style;
  const { updateStyle, notify } = useEditor.getState();
  const previewTheme = useEditor((s) => s.previewTheme);
  const live = useLive((s) => s.data);
  const [variant, setVariant] = useState<'light' | 'dark'>(previewTheme);
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState<{ src: string; clusters: ColorCluster[] } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const palette = style.palettes[variant];

  const setPalette = (next: Palette, coalesceKey?: string) =>
    updateStyle({ themeId: 'custom', palettes: { ...style.palettes, [variant]: next } }, coalesceKey);

  const extract = async (source: string | File) => {
    setExtracting(true);
    try {
      const pixels = await loadImagePixels(source);
      const clusters = extractColors(pixels, 6);
      const palettes = palettesFromColors(clusters);
      if (!palettes) throw new Error('No colors found in the image');
      updateStyle({ themeId: 'custom', palettes });
      setExtracted({ src: typeof source === 'string' ? source : URL.createObjectURL(source), clusters });
      notify('Palette extracted and applied to all blocks, badges and cards.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Could not extract palette', 'error');
    } finally {
      setExtracting(false);
    }
  };

  const avatar = doc.username ? avatarUrlFor(doc.username, live.source !== 'sample' ? live.profile?.avatarUrl : undefined) : '';

  return (
    <>
      <section className="section">
        <h3 className="section-title">Theme presets</h3>
        <div className="theme-grid">
          {THEME_PRESETS.map((theme) => {
            const pair = getPalettePreset(theme.paletteId);
            return (
              <button
                key={theme.id}
                type="button"
                className={`theme-card${style.themeId === theme.id ? ' active' : ''}`}
                onClick={() => updateStyle(applyTheme(style, theme.id))}
                title={theme.description}
              >
                <span className="theme-preview" style={{ background: pair.dark.background }}>
                  <span style={{ background: pair.light.primary }} />
                  <span style={{ background: pair.light.accent }} />
                  <span style={{ background: pair.dark.primary }} />
                </span>
                <span>{theme.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="section">
        <h3 className="section-title">Layout</h3>
        <div className="segmented full">
          {LAYOUTS.map((l) => (
            <button key={l.value} type="button" aria-pressed={style.layout === l.value} onClick={() => updateStyle({ layout: l.value })}>
              {l.label}
            </button>
          ))}
        </div>
        {style.layout === 'two-column' && <p className="faint small">Set each block’s column (left / right) in its settings.</p>}
      </section>

      <section className="section">
        <h3 className="section-title">Text</h3>
        <div className="segmented full">
          {TEXT_MODES.map((m) => (
            <button key={m.value} type="button" aria-pressed={style.textMode === m.value} onClick={() => updateStyle({ textMode: m.value })}>
              {m.label}
            </button>
          ))}
        </div>
        <p className="faint small">{TEXT_MODES.find((m) => m.value === style.textMode)?.help}</p>
        {style.textMode === 'images' && (
          <div className="field" style={{ marginTop: 10 }}>
            <label htmlFor="heading-effect">Heading animation</label>
            <select id="heading-effect" className="select" value={style.headingEffect} onChange={(e) => updateStyle({ headingEffect: e.target.value as HeadingEffect })}>
              {HEADING_EFFECTS.map((h) => (
                <option key={h.value} value={h.value}>
                  {h.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      <section className="section">
        <h3 className="section-title">Light / dark</h3>
        <div className="segmented full">
          {THEME_MODES.map((m) => (
            <button key={m.value} type="button" aria-pressed={style.themeMode === m.value} onClick={() => updateStyle({ themeMode: m.value })}>
              {m.label}
            </button>
          ))}
        </div>
        <p className="faint small">{THEME_MODES.find((m) => m.value === style.themeMode)?.help}</p>
      </section>

      <section className="section">
        <h3 className="section-title">Cards</h3>
        <div className="segmented full">
          {CARD_MODES.map((m) => (
            <button key={m.value} type="button" aria-pressed={style.cardMode === m.value} onClick={() => updateStyle({ cardMode: m.value })}>
              {m.label}
            </button>
          ))}
        </div>
        <p className="faint small">{CARD_MODES.find((m) => m.value === style.cardMode)?.help}</p>
        <label className="switch">
          <span>Seasonal effects (snow, pumpkins, anniversary confetti)</span>
          <input type="checkbox" checked={style.seasonal} onChange={(e) => updateStyle({ seasonal: e.target.checked })} />
        </label>
        <label className="switch">
          <span>Animated SVGs</span>
          <input type="checkbox" checked={style.animations} onChange={(e) => updateStyle({ animations: e.target.checked })} />
        </label>
        <div className="field">
          <label htmlFor="radius">Corner radius · {style.radius}px</label>
          <input id="radius" type="range" min={0} max={24} value={style.radius} onChange={(e) => updateStyle({ radius: Number(e.target.value) }, 'radius')} />
        </div>
      </section>

      <section className="section">
        <h3 className="section-title">Badge style</h3>
        <div className="badge-grid">
          {BADGE_STYLES.map((b) => (
            <button key={b} type="button" className={`badge-option${style.badgeStyle === b ? ' active' : ''}`} onClick={() => updateStyle({ badgeStyle: b })}>
              <img src={shieldsBadge(b, style.palettes.light.primary, b, 'github')} alt={b} height={b === 'for-the-badge' ? 22 : 18} />
            </button>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="row between">
          <h3 className="section-title">Color palette</h3>
          <div className="segmented" role="group" aria-label="Palette variant">
            <button type="button" aria-pressed={variant === 'light'} onClick={() => setVariant('light')}>
              Light
            </button>
            <button type="button" aria-pressed={variant === 'dark'} onClick={() => setVariant('dark')}>
              Dark
            </button>
          </div>
        </div>
        <div className="palette-editor">
          {PALETTE_KEYS.map((key) => (
            <ColorInput
              key={key}
              label={key[0].toUpperCase() + key.slice(1)}
              value={palette[key]}
              onChange={(hex) => setPalette({ ...palette, [key]: hex }, `palette:${variant}:${key}`)}
            />
          ))}
        </div>
        <div className="row wrap" style={{ marginTop: 8 }}>
          <button
            type="button"
            className="btn sm"
            onClick={() => {
              const derived = derivePalettes(style.palettes.light.primary, style.palettes.light.accent);
              updateStyle({ themeId: 'custom', palettes: { light: style.palettes.light, dark: derived.dark } });
            }}
            title="Generate a matching dark palette from the light primary/accent"
          >
            Derive dark from light
          </button>
        </div>

        <h4 className="subhead">Presets</h4>
        <div className="palette-presets">
          {PALETTE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="palette-preset"
              title={preset.name}
              onClick={() => updateStyle({ themeId: 'custom', palettes: { light: { ...preset.light }, dark: { ...preset.dark } } })}
            >
              <Swatches palette={preset[variant]} />
              <span>{preset.name}</span>
            </button>
          ))}
        </div>

        <h4 className="subhead">From your GitHub avatar</h4>
        <div className="avatar-extract">
          {avatar ? <img src={avatar} alt="GitHub avatar" width={44} height={44} /> : <span className="avatar-placeholder">?</span>}
          <div className="stack" style={{ flex: 1, gap: 6 }}>
            <button type="button" className="btn sm primary" disabled={!doc.username || extracting} onClick={() => extract(avatar)}>
              <Icon name="wand" size={16} /> {extracting ? 'Extracting…' : 'Extract palette from avatar'}
            </button>
            <button type="button" className="btn sm" onClick={() => fileRef.current?.click()} disabled={extracting}>
              Upload an image instead
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) extract(file);
                e.target.value = '';
              }}
            />
          </div>
        </div>
        {!doc.username && <p className="faint small">Enter your GitHub username in the top bar first.</p>}
        {extracted && (
          <div className="extracted">
            {extracted.clusters.map((c) => (
              <span key={c.hex} className="extracted-color" style={{ background: c.hex, flexGrow: Math.max(0.3, c.weight * 10) }} title={`${c.hex} · ${(c.weight * 100).toFixed(0)}%`} />
            ))}
          </div>
        )}

        <h4 className="subhead">Contrast check</h4>
        {(['light', 'dark'] as const).map((v) => (
          <div key={v} className="contrast-group">
            <div className="faint small" style={{ margin: '4px 0' }}>
              <Icon name={v === 'light' ? 'sun' : 'moon'} size={14} /> {v === 'light' ? 'Light palette' : 'Dark palette'}
            </div>
            <ContrastReport
              palette={style.palettes[v]}
              onFix={() => updateStyle({ themeId: 'custom', palettes: { ...style.palettes, [v]: fixPalette(style.palettes[v]) } })}
            />
          </div>
        ))}
      </section>
    </>
  );
}
