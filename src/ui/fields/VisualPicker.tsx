import { useEffect, useMemo, useRef, useState } from 'react';
import type { FieldOption } from '../../core/blocks/definitions';
import { fillPreviewGaps, renderOptionPreview, type OptionPreview } from '../../core/render/optionPreview';
import { sampleLiveData } from '../../core/sample';
import type { Block } from '../../core/types';
import { useLive } from '../../state/live';
import { useDoc, useEditor } from '../../state/store';
import { Icon } from '../icons/Icon';

type Thumb = { kind: 'img'; src: string; aspect?: number; external?: boolean } | { kind: 'sketch'; markdown: string; offline?: boolean };

interface Props {
  id: string;
  label: string;
  fieldKey: string;
  options: FieldOption[];
  block: Block;
  value: string;
  onChange: (value: string) => void;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Blocks whose look depends on data that only a token unlocks (calendar, commit counts, events). */
const TOKEN_DATA_BLOCKS = new Set(['contributionGraph', 'githubStats', 'yearStats', 'streak', 'rhythm', 'trophies', 'level', 'activity', 'statsBoard', 'heartbeat']);

/**
 * Visual select: every option is rendered with the block's real settings, palette and live data,
 * and shown as a clickable preview card. Previews are built in small steps so typing stays smooth.
 */
export function VisualPicker({ id, label, fieldKey, options, block, value, onChange }: Props) {
  const doc = useDoc();
  const live = useLive((s) => s.data);
  const theme = useEditor((s) => s.previewTheme);
  const preview = useMemo(() => fillPreviewGaps(live, sampleLiveData(doc.username || 'octocat')), [live, doc.username]);
  const [thumbs, setThumbs] = useState<Record<string, Thumb>>({});
  const urls = useRef(new Map<string, string>());
  const group = useRef<HTMLDivElement>(null);

  // Everything that changes how the options look, except the option being chosen.
  const signature = useMemo(() => {
    const { [fieldKey]: _chosen, ...rest } = block.props;
    return JSON.stringify([block.type, block.id, block.align, block.size, rest, doc.style, doc.username, theme]);
  }, [block, fieldKey, doc.style, doc.username, theme]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      for (const o of options) {
        if (cancelled) return;
        let rendered: OptionPreview;
        try {
          rendered = renderOptionPreview(doc, preview.data, block, fieldKey, o.value, theme);
        } catch {
          continue;
        }
        const thumb = toThumb(rendered);
        if (thumb.kind === 'img' && !thumb.external) {
          const old = urls.current.get(o.value);
          urls.current.set(o.value, thumb.src);
          // Let the new image take over before releasing the old one.
          if (old) setTimeout(() => URL.revokeObjectURL(old), 1500);
        }
        setThumbs((prev) => ({ ...prev, [o.value]: thumb }));
        await new Promise((r) => setTimeout(r, 0));
      }
    }, 140);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // `signature` captures block, doc and theme; `preview` changes only when live data reloads.
  }, [signature, preview, options]);

  useEffect(() => {
    const map = urls.current;
    return () => map.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = Math.max(0, options.findIndex((o) => o.value === value));
    const next = options[(i + step + options.length) % options.length];
    onChange(next.value);
    requestAnimationFrame(() => group.current?.querySelector<HTMLButtonElement>(`[data-value="${CSS.escape(next.value)}"]`)?.focus());
  };

  return (
    <>
      <div className="vpick" role="radiogroup" aria-labelledby={`${id}-label`} ref={group} onKeyDown={onKeyDown} data-view={theme}>
      {options.map((o, index) => {
        const t = thumbs[o.value];
        const selected = value === o.value || (!options.some((x) => x.value === value) && index === 0);
        const wide = t?.kind === 'img' && (t.aspect ?? 1) >= 2.4;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${label}: ${o.label}`}
            tabIndex={selected ? 0 : -1}
            data-value={o.value}
            className={`vpick-opt${selected ? ' on' : ''}${wide ? ' wide' : ''}`}
            style={{ '--i': index } as React.CSSProperties}
            onClick={() => onChange(o.value)}
          >
            <span
              className={`vpick-thumb${t?.kind === 'img' && (t.aspect ?? 0) > 6.5 ? ' crop' : ''}`}
              style={t?.kind === 'img' && t.aspect ? { aspectRatio: String(clamp(t.aspect, 1.1, 6.5)) } : undefined}
            >
              {!t ? (
                <span className="vpick-skeleton" />
              ) : t.kind === 'img' ? (
                <img
                  src={t.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => t.external && setThumbs((prev) => ({ ...prev, [o.value]: { kind: 'sketch', markdown: '', offline: true } }))}
                  onLoad={(e) => {
                    if (t.aspect) return;
                    const img = e.currentTarget;
                    if (img.naturalWidth && img.naturalHeight) setThumbs((prev) => ({ ...prev, [o.value]: { ...t, aspect: img.naturalWidth / img.naturalHeight } }));
                  }}
                />
              ) : (
                <Sketch markdown={t.markdown} offline={t.offline} />
              )}
            </span>
            <span className="vpick-label">
              <span>{o.label}</span>
              {selected && <Icon name="check" size={14} strokeWidth={2.6} />}
            </span>
          </button>
        );
      })}
      </div>
      {preview.filled.length > 0 && TOKEN_DATA_BLOCKS.has(block.type) && <p className="vpick-note">Previews use sample data for the {preview.filled.join(', ')} until you add a token.</p>}
    </>
  );
}

function toThumb(p: OptionPreview): Thumb {
  switch (p.kind) {
    case 'svg':
      return { kind: 'img', src: URL.createObjectURL(new Blob([p.svg], { type: 'image/svg+xml' })), aspect: p.aspect };
    case 'gif':
      return { kind: 'img', src: URL.createObjectURL(new Blob([p.gif as Uint8Array<ArrayBuffer>], { type: 'image/gif' })), aspect: p.aspect };
    case 'url':
      return { kind: 'img', src: p.url, external: true };
    default:
      return { kind: 'sketch', markdown: p.markdown };
  }
}

/** A tiny drawing of what plain Markdown output looks like (rule, list, table, quote, heading). */
function Sketch({ markdown, offline }: { markdown: string; offline?: boolean }) {
  const md = markdown.replace(/<\/?div[^>]*>/g, '').trim();
  if (offline)
    return (
      <svg className="vpick-sketch" viewBox="0 0 160 58" aria-hidden>
        <rect x="14" y="10" width="132" height="38" rx="6" fill="none" stroke="currentColor" strokeOpacity=".35" strokeDasharray="4 4" />
        <text x="80" y="33" textAnchor="middle" fill="currentColor" opacity=".6" style={{ font: '500 10px var(--mono)' }}>
          service image
        </text>
      </svg>
    );
  const line = (y: number, w: number, o = 0.5) => <rect x="14" y={y} width={w} height="5" rx="2.5" fill="currentColor" opacity={o} />;
  let art: React.ReactNode;
  if (md === '---' || /^-{3,}$/m.test(md.split('\n').pop() ?? '')) {
    art = <rect x="14" y="27" width="132" height="3" rx="1.5" fill="currentColor" opacity=".55" />;
  } else if (/^<br\s*\/?>$/.test(md)) {
    art = <rect x="14" y="14" width="132" height="30" rx="6" fill="none" stroke="currentColor" strokeOpacity=".4" strokeDasharray="4 4" />;
  } else if (/^\|.*\|$/m.test(md)) {
    art = (
      <g stroke="currentColor" strokeOpacity=".45" fill="none">
        <rect x="14" y="10" width="132" height="38" rx="4" />
        <path d="M14 22H146M14 35H146M60 10V48M104 10V48" />
      </g>
    );
  } else if (/^\s*[-*] /m.test(md)) {
    art = (
      <g>
        {[14, 26, 38].map((y, i) => (
          <g key={y}>
            <circle cx="18" cy={y + 2.5} r="2.5" fill="currentColor" opacity=".7" />
            <rect x="26" y={y} width={[96, 78, 104][i]} height="5" rx="2.5" fill="currentColor" opacity=".45" />
          </g>
        ))}
      </g>
    );
  } else if (/^>/m.test(md)) {
    art = (
      <g>
        <rect x="14" y="10" width="4" height="38" rx="2" fill="currentColor" opacity=".6" />
        <rect x="26" y="16" width="100" height="5" rx="2.5" fill="currentColor" opacity=".45" />
        <rect x="26" y="28" width="80" height="5" rx="2.5" fill="currentColor" opacity=".45" />
      </g>
    );
  } else {
    const title = /^#{1,6}\s+(.+)$/m.exec(md)?.[1];
    art = title ? (
      <g>
        <text x="14" y="26" fill="currentColor" style={{ font: '800 13px var(--display)' }}>
          {title.replace(/[*_`]/g, '').slice(0, 22)}
        </text>
        {line(36, 90, 0.35)}
      </g>
    ) : (
      <g>
        {line(16, 120)}
        {line(28, 96)}
        {line(40, 108)}
      </g>
    );
  }
  return (
    <svg className="vpick-sketch" viewBox="0 0 160 58" aria-hidden>
      {art}
    </svg>
  );
}
