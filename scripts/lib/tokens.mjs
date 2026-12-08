// NexUI — token loading, reference resolution, flattening & naming helpers.
import { readFileSync } from 'node:fs';

export const VARIANTS = ['primary', 'secondary', 'success', 'danger', 'warning', 'info'];

export function loadTokens(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

/** Deep-merge `override` into `base` (objects only; arrays/scalars replace). */
export function deepMerge(base, override) {
  if (!override || typeof override !== 'object') return base;
  const out = Array.isArray(base) ? [...base] : { ...base };
  for (const [k, v] of Object.entries(override)) {
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && base?.[k] && typeof base[k] === 'object'
      ? deepMerge(base[k], v)
      : v;
  }
  return out;
}

function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

/** Resolve "{color.gray.50}" references (recursively, with cycle guard). */
export function resolveTokens(tokens) {
  const resolveValue = (value, seen = new Set()) => {
    if (typeof value !== 'string') return value;
    return value.replace(/\{([^}]+)\}/g, (_, ref) => {
      if (seen.has(ref)) throw new Error(`NexUI: circular token reference "${ref}"`);
      const target = getPath(tokens, ref);
      if (target === undefined) throw new Error(`NexUI: unknown token reference "${ref}"`);
      if (typeof target === 'object') throw new Error(`NexUI: reference "${ref}" points to a group`);
      return resolveValue(target, new Set([...seen, ref]));
    });
  };
  const walk = (node) => {
    if (node && typeof node === 'object') {
      const out = Array.isArray(node) ? [] : {};
      for (const [k, v] of Object.entries(node)) out[k] = walk(v);
      return out;
    }
    return resolveValue(node);
  };
  return walk(tokens);
}

/** Flatten a group into [{ path: [...], value }]. */
export function flatten(node, path = []) {
  if (node === null || typeof node !== 'object') return [{ path, value: node }];
  return Object.entries(node).flatMap(([k, v]) => flatten(v, [...path, k]));
}

// ---- naming -------------------------------------------------------------
const words = (parts) => parts.flatMap((p) => String(p).split(/[-_\s.]+/)).filter(Boolean);
export const kebab = (...parts) => words(parts).join('-').toLowerCase();
export const camel = (...parts) => words(parts).map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join('');
export const pascal = (...parts) => words(parts).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join('');
export const constant = (...parts) => words(parts).join('_').toUpperCase();
/** Identifier safe in every language (never starts with a digit). */
export const safeIdent = (fn, prefix, ...parts) => {
  const id = fn(...parts);
  return /^\d/.test(id) ? `${prefix}${id}` : id;
};

// ---- values -------------------------------------------------------------
export const REM_BASE = 16;

/** "1.5rem" -> 24, "12px" -> 12, "0" -> 0. Returns null if not a length. */
export function toPx(value) {
  const s = String(value).trim();
  if (s === '0') return 0;
  const m = s.match(/^(-?[\d.]+)(rem|px|em)$/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2] === 'px' ? n : +(n * REM_BASE).toFixed(3);
}

/** "120ms" -> 120, "0.3s" -> 300 */
export function toMs(value) {
  const m = String(value).match(/^([\d.]+)(ms|s)$/);
  if (!m) return null;
  return m[2] === 's' ? parseFloat(m[1]) * 1000 : parseFloat(m[1]);
}

/** Parse #rgb, #rrggbb, #rrggbbaa, rgb(), rgba() -> { r, g, b, a } (a: 0..1) or null. */
export function parseColor(value) {
  const s = String(value).trim().toLowerCase();
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    return {
      r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? +(parseInt(h.slice(6, 8), 16) / 255).toFixed(3) : 1,
    };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (m) {
    let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  }
  return null;
}

const hex2 = (n) => Math.round(n).toString(16).padStart(2, '0');
export const toHex = ({ r, g, b, a = 1 }) => `#${hex2(r)}${hex2(g)}${hex2(b)}${a < 1 ? hex2(a * 255) : ''}`;
/** 0xAARRGGBB (Flutter / Compose / Android) */
export const toArgbHex = ({ r, g, b, a = 1 }) => `0x${hex2(a * 255)}${hex2(r)}${hex2(g)}${hex2(b)}`.toUpperCase().replace('0X', '0x');

function luminance({ r, g, b }) {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
export function contrast(c1, c2) {
  const [a, b] = [luminance(c1), luminance(c2)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}
/** Pick whichever of `light`/`dark` text reads best on `bg`. */
export function onColor(bg, light = '#ffffff', dark = '#101828') {
  const b = parseColor(bg);
  return contrast(b, parseColor(light)) >= contrast(b, parseColor(dark)) ? light : dark;
}

/**
 * Build the canonical, resolved model every generator consumes.
 * Includes derived "role" colors (primary, primary-hover, on-primary, ...) for light & dark.
 */
export function buildModel(raw) {
  const t = resolveTokens(raw);
  const prefix = t.meta?.prefix ?? 'nx';
  const palette = Object.fromEntries(Object.entries(t.color).filter(([, v]) => typeof v === 'object'));
  const variants = VARIANTS.filter((v) => palette[v]);

  const roles = { light: {}, dark: {} };
  const SHADES = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'];
  const step = (s, d) => SHADES[Math.min(SHADES.length - 1, Math.max(0, SHADES.indexOf(s) + d))];
  /** First shade (in preference order) whose best text color reaches WCAG AA 4.5:1. */
  const accessible = (p, order) => order.find((s) => p[s] && contrast(parseColor(p[s]), parseColor(onColor(p[s]))) >= 4.5) ?? order[0];

  for (const v of variants) {
    const p = palette[v];
    const L = accessible(p, ['600', '700', '800', '900']);
    const D = accessible(p, ['500', '400', '600', '300', '700']);
    roles.light[v] = p[L]; roles.light[`${v}-hover`] = p[step(L, 1)];
    roles.light[`on-${v}`] = onColor(p[L]);
    roles.light[`${v}-subtle`] = p['50']; roles.light[`${v}-subtle-hover`] = p['100'];
    roles.light[`${v}-emphasis`] = p['700']; roles.light[`${v}-border`] = p['200'];

    roles.dark[v] = p[D]; roles.dark[`${v}-hover`] = p[step(D, -1)];
    roles.dark[`on-${v}`] = onColor(p[D]);
    roles.dark[`${v}-subtle`] = withAlpha(p['500'], 0.16); roles.dark[`${v}-subtle-hover`] = withAlpha(p['500'], 0.26);
    roles.dark[`${v}-emphasis`] = p['300']; roles.dark[`${v}-border`] = withAlpha(p['500'], 0.4);
  }
  roles.light.link = roles.light.primary; roles.light['link-hover'] = roles.light['primary-hover'];
  roles.dark.link = palette.primary?.['400'] ?? roles.dark.primary; roles.dark['link-hover'] = palette.primary?.['300'] ?? roles.dark['primary-hover'];

  const themes = {
    light: { ...t.semantic.light, ...roles.light },
    dark: { ...t.semantic.dark, ...roles.dark },
  };
  return { meta: t.meta, prefix, tokens: t, palette, variants, themes };
}

function withAlpha(color, a) {
  const c = parseColor(color);
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${a})`;
}

/** Generate a 50–900 scale from one base color (used for brand shorthands). */
export function generateScale(base) {
  const c = parseColor(base);
  if (!c) throw new Error(`NexUI: invalid color "${base}"`);
  const mix = (to, w) => toHex({ r: c.r + (to.r - c.r) * w, g: c.g + (to.g - c.g) * w, b: c.b + (to.b - c.b) * w });
  const W = { r: 255, g: 255, b: 255 }, K = { r: 0, g: 0, b: 0 };
  return {
    50: mix(W, 0.93), 100: mix(W, 0.85), 200: mix(W, 0.7), 300: mix(W, 0.5), 400: mix(W, 0.25),
    500: toHex(c), 600: mix(K, 0.12), 700: mix(K, 0.28), 800: mix(K, 0.42), 900: mix(K, 0.55),
  };
}

/** Apply a user config ({ brand, tokens, prefix }) on top of the default tokens. */
export function applyConfig(raw, config = {}) {
  let t = deepMerge(raw, config.tokens || {});
  for (const [name, value] of Object.entries(config.brand || {})) {
    t = deepMerge(t, { color: { [name]: typeof value === 'string' ? generateScale(value) : value } });
  }
  if (config.prefix) t = deepMerge(t, { meta: { prefix: config.prefix } });
  return t;
}
