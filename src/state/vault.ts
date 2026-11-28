/**
 * Token storage. Tokens never leave the browser except in requests to the API
 * they belong to, and are never written into README or config files.
 *
 * - memory:    kept in RAM only (default) — gone on reload
 * - session:   sessionStorage — survives reloads, cleared when the tab closes
 * - encrypted: localStorage, AES-GCM with a key derived from a passphrase (PBKDF2)
 */
import type { Tokens } from '../core/types';
import { KEYS, storage } from './storage';

export type VaultMode = 'memory' | 'session' | 'encrypted';

const SESSION_KEY = 'rg:tokens';
/** PBKDF2-HMAC-SHA256 work factor for new vaults (OWASP recommendation). */
const ITERATIONS = 600_000;
/** Vaults saved before version 2 used fewer iterations and still unlock. */
const LEGACY_ITERATIONS = 250_000;
/** Minimum length for a new passphrase: short ones fall to offline guessing in minutes. */
export const MIN_PASSPHRASE = 10;

const enc = new TextEncoder();
const dec = new TextDecoder();
const toB64 = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

const clean = (tokens: Tokens): Tokens =>
  Object.fromEntries(Object.entries(tokens).filter(([, v]) => typeof v === 'string' && v.trim())) as Tokens;

async function deriveKey(passphrase: string, salt: Uint8Array, iterations = ITERATIONS): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptTokens(tokens: Tokens, passphrase: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(clean(tokens))));
  return JSON.stringify({ v: 2, it: ITERATIONS, salt: toB64(salt), iv: toB64(iv), data: toB64(cipher) });
}

export async function decryptTokens(payload: string, passphrase: string): Promise<Tokens> {
  const { v, it, salt, iv, data } = JSON.parse(payload) as { v?: number; it?: number; salt: string; iv: string; data: string };
  const iterations = v === 1 || !it ? LEGACY_ITERATIONS : Math.min(5_000_000, Math.max(LEGACY_ITERATIONS, it));
  const key = await deriveKey(passphrase, fromB64(salt), iterations);
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(iv) as BufferSource }, key, fromB64(data) as BufferSource);
    return JSON.parse(dec.decode(plain)) as Tokens;
  } catch {
    throw new Error('Wrong passphrase');
  }
}

export const hasEncryptedVault = () => storage.get(KEYS.vault) !== null;

export function loadSessionTokens(): Tokens {
  try {
    const raw = globalThis.sessionStorage?.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Tokens) : {};
  } catch {
    return {};
  }
}

export async function unlockVault(passphrase: string): Promise<Tokens> {
  const payload = storage.get(KEYS.vault);
  if (!payload) return {};
  return decryptTokens(payload, passphrase);
}

/** Persists tokens according to the chosen mode and wipes the other stores. */
export async function persistTokens(tokens: Tokens, mode: VaultMode, passphrase?: string): Promise<void> {
  try {
    globalThis.sessionStorage?.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
  if (mode !== 'encrypted') storage.remove(KEYS.vault);
  if (mode === 'session') {
    try {
      globalThis.sessionStorage?.setItem(SESSION_KEY, JSON.stringify(clean(tokens)));
    } catch {
      /* ignore */
    }
  } else if (mode === 'encrypted') {
    if (!passphrase || passphrase.length < MIN_PASSPHRASE) throw new Error(`Use a passphrase of at least ${MIN_PASSPHRASE} characters`);
    storage.set(KEYS.vault, await encryptTokens(tokens, passphrase));
  }
}

export function forgetAllTokens() {
  storage.remove(KEYS.vault);
  try {
    globalThis.sessionStorage?.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}
