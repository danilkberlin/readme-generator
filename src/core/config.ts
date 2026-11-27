import { getBlockMeta, isBlockType } from './blocks/definitions';
import { createId } from './ids';
import { DEFAULT_ASSETS_DIR } from './document';
import { defaultStyle } from './themes';
import { isHex, normalizeHex } from './color';
import type { Block, Palette, ReadmeDoc, StyleSettings } from './types';

/** Path of the config file inside the profile repository. */
export const CONFIG_PATH = '.readme/config.json';

const oneOf = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function normalizePalette(input: unknown, fallback: Palette): Palette {
  const src = isObject(input) ? input : {};
  const pick = (key: keyof Palette) => {
    const value = src[key];
    return typeof value === 'string' && isHex(value) ? normalizeHex(value) : fallback[key];
  };
  return { primary: pick('primary'), accent: pick('accent'), background: pick('background'), text: pick('text') };
}

function normalizeStyle(input: unknown): StyleSettings {
  const base = defaultStyle();
  const src = isObject(input) ? input : {};
  const palettes = isObject(src.palettes) ? src.palettes : {};
  return {
    themeId: typeof src.themeId === 'string' ? src.themeId : base.themeId,
    palettes: {
      light: normalizePalette(palettes.light, base.palettes.light),
      dark: normalizePalette(palettes.dark, base.palettes.dark),
    },
    badgeStyle: oneOf(src.badgeStyle, ['flat', 'flat-square', 'plastic', 'for-the-badge', 'social'], base.badgeStyle),
    layout: oneOf(src.layout, ['single', 'two-column', 'centered'], base.layout),
    themeMode: oneOf(src.themeMode, ['auto', 'light', 'dark'], base.themeMode),
    cardMode: oneOf(src.cardMode, ['svg', 'service'], base.cardMode),
    animations: typeof src.animations === 'boolean' ? src.animations : base.animations,
    radius: typeof src.radius === 'number' ? Math.max(0, Math.min(30, src.radius)) : base.radius,
    textMode: oneOf(src.textMode, ['markdown', 'images'], base.textMode),
    headingEffect: oneOf(src.headingEffect, ['gradient', 'glitch', 'neon', 'typewriter', 'wave'], base.headingEffect),
    seasonal: typeof src.seasonal === 'boolean' ? src.seasonal : base.seasonal,
  };
}

function normalizeBlock(input: unknown): Block | null {
  if (!isObject(input) || !isBlockType(input.type)) return null;
  const meta = getBlockMeta(input.type);
  return {
    id: typeof input.id === 'string' && input.id ? input.id : createId(),
    type: input.type,
    align: oneOf(input.align, ['left', 'center', 'right'], meta.align ?? 'left'),
    size: oneOf(input.size, ['sm', 'md', 'lg'], meta.size ?? 'md'),
    column: oneOf(input.column, ['full', 'left', 'right'], 'full'),
    hidden: input.hidden === true ? true : undefined,
    props: { ...meta.defaults(), ...(isObject(input.props) ? input.props : {}) },
  };
}

/** Validates any parsed JSON into a well-formed document (unknown fields are dropped). */
export function normalizeDoc(input: unknown): ReadmeDoc {
  if (!isObject(input)) throw new Error('Config must be a JSON object');
  if (input.version !== undefined && input.version !== 1) {
    throw new Error(`Unsupported config version: ${String(input.version)}`);
  }
  const blocks = Array.isArray(input.blocks) ? input.blocks.map(normalizeBlock).filter((b): b is Block => b !== null) : [];
  const seen = new Set<string>();
  for (const block of blocks) {
    if (seen.has(block.id)) block.id = createId();
    seen.add(block.id);
  }
  return {
    version: 1,
    username: typeof input.username === 'string' ? input.username.trim() : '',
    blocks,
    style: normalizeStyle(input.style),
    assetsDir:
      typeof input.assetsDir === 'string' && /^[\w./-]+$/.test(input.assetsDir) && !input.assetsDir.includes('..')
        ? input.assetsDir.replace(/^\/+|\/+$/g, '')
        : DEFAULT_ASSETS_DIR,
  };
}

export function parseConfig(text: string): ReadmeDoc {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error('Config is not valid JSON');
  }
  return normalizeDoc(json);
}

/** Serializes the document. Tokens are never part of the document, so the file is safe to commit. */
export function serializeConfig(doc: ReadmeDoc): string {
  return `${JSON.stringify({ $generator: 'readme-generator', ...doc }, null, 2)}\n`;
}
