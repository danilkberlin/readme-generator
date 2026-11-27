import { useRef, useState } from 'react';
import { derivePalettes, extractColors, fixPalette, palettesFromColors, type ColorCluster } from '../../core/palette';
import { shieldsBadge } from '../../core/render/services';
import { applyTheme, getPalettePreset, PALETTE_PRESETS, THEME_PRESETS } from '../../core/themes';
import type { BadgeStyle, CardMode, HeadingEffect, Layout, Palette, TextMode, ThemeMode } from '../../core/types';
import { useLive } from '../../state/live';
import { useDoc, useEditor } from '../../state/store';
import { SectionHeader } from '../common/SectionHeader';
import { Segmented, type SegmentOption } from '../common/Segmented';
import { Icon } from '../icons/Icon';
import { avatarUrlFor, loadImagePixels } from './avatar';
import { ColorInput } from './ColorInput';
import { ContrastReport } from './ContrastReport';
import { ThemeThumb } from './ThemeThumb';

const LAYOUTS: SegmentOption<Layout>[] = [
  { value: 'single', label: 'One column', icon: 'oneColumn', iconOnly: true },
  { value: 'two-column', label: 'Two columns', icon: 'columns', iconOnly: true },
  { value: 'centered', label: 'Centered', icon: 'centered', iconOnly: true },
];
const THEME_MODES: SegmentOption<ThemeMode>[] = [
  { value: 'auto', label: 'Follow the viewer’s GitHub theme', icon: 'monitor', iconOnly: true },
  { value: 'light', label: 'Always light', icon: 'sun', iconOnly: true },
  { value: 'dark', label: 'Always dark', icon: 'moon', iconOnly: true },
];
const CARD_MODES: SegmentOption<CardMode>[] = [
  { value: 'svg', label: 'Generated SVG', icon: 'image' },
  { value: 'service', label: 'Services', icon: 'cloud' },
];
const TEXT_MODES: SegmentOption<TextMode>[] = [
  { value: 'markdown', label: 'Markdown', icon: 'pen' },
  { value: 'images', label: 'Images only', icon: 'sparkles' },
];
const HEADING_EFFECTS: { value: HeadingEffect; label: string }[] = [
  { value: 'gradient', label: 'Gradient' },
  { value: 'glitch', label: 'Glitch' },
  { value: 'neon', label: 'Neon' },
  { value: 'typewriter', label: 'Typewriter' },
  { value: 'wave', label: 'Wave' },
];
const BADGE_STYLES: BadgeStyle[] = ['flat', 'flat-square', 'plastic', 'for-the-badge', 'social'];
const PALETTE_KEYS: (keyof Palette)[] = ['primary', 'accent', 'background', 'text'];

export function StylePanel() {
  const doc = useDoc();
  const style = doc.style;
  const { updateStyle, notify } = useEditor.getState();
  const previewTheme = useEditor((s) => s.previewTheme);
  const live = useLive((s) => s.data);
  const [variant, setVariant] = useState<'light' | 'dark'>(previewTheme);
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState<ColorCluster[] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const palette = style.palettes[variant];

  const setPalette = (next: Palette, coalesceKey?: string) =>
    updateStyle({ themeId: 'custom', palettes: { ...style.palettes, [variant]: next } }, coalesceKey);

  const extract = async (source: string | File) => {
    setExtracting(true);
    try {
      const [pixels] = await Promise.all([loadImagePixels(source), new Promise((r) => setTimeout(r, 900))]);
      const clusters = extractColors(pixels, 6);
      const palettes = palettesFromColors(clusters);
      if (!palettes) throw new Error('No colors found in the image');
      updateStyle({ themeId: 'custom', palettes });
      setExtracted(clusters);
      notify('Palette extracted and applied to every block, badge and card.');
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
        <SectionHeader icon="sparkles" title="Themes" count={THEME_PRESETS.length} />
        <div className="theme-grid">
          {THEME_PRESETS.map((theme, i) => {
            const pair = getPalettePreset(theme.paletteId);
            return (
              <button
                key={theme.id}
                type="button"
                className={`theme-card${style.themeId === theme.id ? ' active glow-border' : ''}`}
                style={{ '--i': i } as React.CSSProperties}
                onClick={() => updateStyle(applyTheme(style, theme.id))}
                data-tip={theme.description}
              >
                <ThemeThumb palette={pair.dark} radius={theme.radius} />
                <span>{theme.name}</span>
                {style.themeId === theme.id && (
                  <span className="theme-check">
                    <Icon name="check" size={11} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="section">
        <SectionHeader icon="layout" title="Layout & output" />
        <div className="control-grid">
          <div className="control">
            <span className="control-label">
              <Icon name="columns" size={13} /> Layout
            </span>
            <Segmented label="Layout" size="sm" value={style.layout} options={LAYOUTS} onChange={(layout) => updateStyle({ layout })} />
          </div>
          <div className="control">
            <span className="control-label">
              <Icon name="moon" size={13} /> Light / dark
            </span>
            <Segmented label="Light or dark" size="sm" value={style.themeMode} options={THEME_MODES} onChange={(themeMode) => updateStyle({ themeMode })} />
          </div>
          <div className="control wide">
            <span className="control-label">
              <Icon name="image" size={13} /> Cards
              <span className="tip-dot" data-tip={'Generated SVG: palette + live data, saved to your repo\nServices: github-readme-stats & co, copy-paste friendly'} tabIndex={0}>
                <Icon name="info" size={12} />
              </span>
            </span>
            <Segmented label="Cards" size="sm" full value={style.cardMode} options={CARD_MODES} onChange={(cardMode) => updateStyle({ cardMode })} />
          </div>
          <div className="control wide">
            <span className="control-label">
              <Icon name="pen" size={13} /> Text
              <span className="tip-dot" data-tip="Images only: titles, about, posts and lists become animated SVGs" tabIndex={0}>
                <Icon name="info" size={12} />
              </span>
            </span>
            <Segmented label="Text mode" size="sm" full value={style.textMode} options={TEXT_MODES} onChange={(textMode) => updateStyle({ textMode })} />
          </div>
        </div>
        {style.textMode === 'images' && (
          <div className="effect-chips" role="group" aria-label="Heading animation">
            {HEADING_EFFECTS.map((h) => (
              <button key={h.value} type="button" className={`effect-chip fx-${h.value}`} aria-pressed={style.headingEffect === h.value} onClick={() => updateStyle({ headingEffect: h.value })}>
                <span data-text={h.label}>{h.label}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <SectionHeader icon="zap" title="Motion & shape" />
        <div className="toggle-grid">
          <label className="toggle-card">
            <Icon name="play" size={16} />
            <span>Animated SVGs</span>
            <input type="checkbox" checked={style.animations} onChange={(e) => updateStyle({ animations: e.target.checked })} />
          </label>
          <label className="toggle-card" data-tip="Snow in December, pumpkins in October, confetti on your GitHub anniversary">
            <Icon name="calendar" size={16} />
            <span>Seasonal effects</span>
            <input type="checkbox" checked={style.seasonal} onChange={(e) => updateStyle({ seasonal: e.target.checked })} />
          </label>
        </div>
        <div className="radius-control">
          <span className="radius-demo" style={{ borderRadius: style.radius }} />
          <input aria-label="Corner radius" type="range" min={0} max={24} value={style.radius} onChange={(e) => updateStyle({ radius: Number(e.target.value) }, 'radius')} />
          <span className="radius-value">{style.radius}px</span>
        </div>
        <div className="badge-grid">
          {BADGE_STYLES.map((b) => (
            <button key={b} type="button" className={`badge-option${style.badgeStyle === b ? ' active' : ''}`} data-tip={b} onClick={() => updateStyle({ badgeStyle: b })}>
              <img src={shieldsBadge(b, style.palettes.light.primary, b, 'github')} alt={b} height={b === 'for-the-badge' ? 22 : 18} />
            </button>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeader icon="palette" title="Palette">
          <Segmented
            label="Palette variant"
            size="sm"
            value={variant}
            onChange={setVariant}
            options={[
              { value: 'light', label: 'Light palette', icon: 'sun', iconOnly: true },
              { value: 'dark', label: 'Dark palette', icon: 'moon', iconOnly: true },
            ]}
          />
        </SectionHeader>
        <div className="palette-strip" key={variant}>
          {PALETTE_KEYS.map((k, i) => (
            <span key={k} className="palette-orb" style={{ background: palette[k], '--i': i } as React.CSSProperties} data-tip={`${k} · ${palette[k]}`} />
          ))}
        </div>
        <div className="palette-editor">
          {PALETTE_KEYS.map((key) => (
            <ColorInput key={key} label={key[0].toUpperCase() + key.slice(1)} value={palette[key]} onChange={(hex) => setPalette({ ...palette, [key]: hex }, `palette:${variant}:${key}`)} />
          ))}
        </div>
        <button
          type="button"
          className="btn sm block"
          style={{ marginTop: 8 }}
          onClick={() => {
            const derived = derivePalettes(style.palettes.light.primary, style.palettes.light.accent);
            updateStyle({ themeId: 'custom', palettes: { light: style.palettes.light, dark: derived.dark } });
          }}
        >
          <Icon name="moon" size={14} /> Derive dark from light
        </button>

        <div className="palette-presets">
          {PALETTE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="palette-preset"
              data-tip={preset.name}
              aria-label={`${preset.name} palette`}
              onClick={() => updateStyle({ themeId: 'custom', palettes: { light: { ...preset.light }, dark: { ...preset.dark } } })}
            >
              <span className="preset-bar" style={{ background: `linear-gradient(90deg, ${preset[variant].primary}, ${preset[variant].accent})` }} />
              <span className="preset-bg" style={{ background: preset[variant].background, color: preset[variant].text }}>
                Aa
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeader icon="wand" title="From your avatar" />
        <div className={`avatar-extract${extracting ? ' scanning' : ''}`}>
          <div className="avatar-orb">
            {avatar ? <img src={avatar} alt="" width={56} height={56} /> : <Icon name="user" size={24} />}
            <svg className="avatar-ring" viewBox="0 0 64 64" aria-hidden>
              <circle cx="32" cy="32" r="30" fill="none" stroke="url(#ring-g)" strokeWidth="2.5" strokeDasharray="40 150" strokeLinecap="round" />
              <defs>
                <linearGradient id="ring-g">
                  <stop offset="0" stopColor="var(--glow-1)" />
                  <stop offset="1" stopColor="var(--glow-2)" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="stack" style={{ flex: 1, gap: 6 }}>
            <button type="button" className="btn sm primary" disabled={!doc.username || extracting} onClick={() => extract(avatar)} data-tip={doc.username ? undefined : 'Enter your GitHub username first'}>
              <Icon name="wand" size={15} /> {extracting ? 'Scanning…' : 'Extract palette'}
            </button>
            <button type="button" className="btn sm" onClick={() => fileRef.current?.click()} disabled={extracting}>
              <Icon name="upload" size={14} /> Upload image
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
        {extracted && (
          <div className="extracted">
            {extracted.map((c, i) => (
              <span key={c.hex} className="extracted-color" style={{ background: c.hex, flexGrow: Math.max(0.3, c.weight * 10), '--i': i } as React.CSSProperties} data-tip={`${c.hex} · ${(c.weight * 100).toFixed(0)}%`} />
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <SectionHeader icon="eye" title="Contrast" tip="WCAG: 4.5:1 for text and titles, 3:1 for icons and bars" />
        {(['light', 'dark'] as const).map((v) => (
          <div key={v} className="contrast-group">
            <div className="contrast-variant">
              <Icon name={v === 'light' ? 'sun' : 'moon'} size={13} />
              {v}
            </div>
            <ContrastReport palette={style.palettes[v]} onFix={() => updateStyle({ themeId: 'custom', palettes: { ...style.palettes, [v]: fixPalette(style.palettes[v]) } })} />
          </div>
        ))}
      </section>
    </>
  );
}
