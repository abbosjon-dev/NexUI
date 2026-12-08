// NexUI — module registry, CSS/JS bundling, minification and prefix rewriting.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LAYER_ORDER } from './css-gen.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SRC_CSS = join(ROOT, 'src', 'css');
export const SRC_JS = join(ROOT, 'src', 'js');
export const SRC_I18N = join(ROOT, 'src', 'i18n');

/**
 * Every selectable CSS module. `js` names the optional JS behaviour.
 * The "tokens" module is always included in custom builds.
 */
export const CSS_MODULES = {
  tokens:     { file: 'core/tokens.css', group: 'core', desc: 'Design tokens (CSS variables), light/dark themes' },
  reset:      { file: 'core/reset.css', group: 'core', desc: 'Modern CSS reset' },
  base:       { file: 'core/base.css', group: 'core', desc: 'Base typography & element styles' },
  container:  { file: 'layout/container.css', group: 'layout', desc: 'Container, stack, cluster, auto-grid' },
  grid:       { file: 'layout/grid.css', group: 'layout', desc: '12-column responsive grid + CSS grid helpers' },
  button:     { file: 'components/button.css', group: 'components', desc: 'Buttons, button groups' },
  card:       { file: 'components/card.css', group: 'components', desc: 'Cards' },
  alert:      { file: 'components/alert.css', group: 'components', desc: 'Alerts', js: 'dismiss' },
  badge:      { file: 'components/badge.css', group: 'components', desc: 'Badges & chips' },
  form:       { file: 'components/form.css', group: 'components', desc: 'Inputs, selects, checks, switches, input groups' },
  navbar:     { file: 'components/navbar.css', group: 'components', desc: 'Responsive navbar', js: 'collapse' },
  modal:      { file: 'components/modal.css', group: 'components', desc: 'Modal dialog & drawer', js: 'modal' },
  dropdown:   { file: 'components/dropdown.css', group: 'components', desc: 'Dropdown menus', js: 'dropdown' },
  tabs:       { file: 'components/tabs.css', group: 'components', desc: 'Tabs & pills', js: 'tabs' },
  toast:      { file: 'components/toast.css', group: 'components', desc: 'Toast notifications', js: 'toast' },
  table:      { file: 'components/table.css', group: 'components', desc: 'Tables (striped, hover, mobile stack)' },
  feedback:   { file: 'components/feedback.css', group: 'components', desc: 'Progress, spinner, skeleton' },
  avatar:     { file: 'components/avatar.css', group: 'components', desc: 'Avatars & avatar groups' },
  navigation: { file: 'components/navigation.css', group: 'components', desc: 'Breadcrumb, pagination, list group, accordion' },
  tooltip:    { file: 'components/tooltip.css', group: 'components', desc: 'CSS-only tooltips' },
  'utilities/spacing':  { file: 'utilities/spacing.css', group: 'utilities', desc: 'Margin, padding, gap (responsive)' },
  'utilities/display':  { file: 'utilities/display.css', group: 'utilities', desc: 'Display (responsive, print)' },
  'utilities/flex':     { file: 'utilities/flex.css', group: 'utilities', desc: 'Flexbox & alignment (responsive)' },
  'utilities/text':     { file: 'utilities/text.css', group: 'utilities', desc: 'Typography helpers' },
  'utilities/colors':   { file: 'utilities/colors.css', group: 'utilities', desc: 'Text & background colors' },
  'utilities/sizing':   { file: 'utilities/sizing.css', group: 'utilities', desc: 'Width, height, aspect-ratio' },
  'utilities/border':   { file: 'utilities/border.css', group: 'utilities', desc: 'Borders & radius' },
  'utilities/effects':  { file: 'utilities/effects.css', group: 'utilities', desc: 'Shadow, opacity, overflow, cursor' },
  'utilities/position': { file: 'utilities/position.css', group: 'utilities', desc: 'Position, inset, z-index' },
};

export const GROUPS = ['core', 'layout', 'components', 'utilities'];

/** Expand names/aliases ("all", "core", "components", "utilities", "button") into module keys, in canonical order. */
export function resolveModules(names = ['all']) {
  const wanted = new Set(['tokens']);
  for (const raw of names.flatMap((n) => String(n).split(',')).map((s) => s.trim()).filter(Boolean)) {
    const name = raw.replace(/^utils?\//, 'utilities/');
    if (name === 'all') Object.keys(CSS_MODULES).forEach((k) => wanted.add(k));
    else if (GROUPS.includes(name)) Object.entries(CSS_MODULES).filter(([, m]) => m.group === name).forEach(([k]) => wanted.add(k));
    else if (CSS_MODULES[name]) wanted.add(name);
    else if (CSS_MODULES[`utilities/${name}`]) wanted.add(`utilities/${name}`);
    else throw new Error(`NexUI: unknown module "${raw}". Run "nexui list" to see available modules.`);
  }
  return Object.keys(CSS_MODULES).filter((k) => wanted.has(k));
}

/** Read a module's CSS. `sources` lets callers supply in-memory (re)generated files. */
export function readModule(key, sources = {}) {
  const { file } = CSS_MODULES[key];
  return sources[file] ?? readFileSync(join(SRC_CSS, file), 'utf8');
}

export function bundleCss(keys, { sources = {}, banner = '' } = {}) {
  const body = keys.map((k) => readModule(k, sources).replace(/^@layer nx\.reset, nx\.base, nx\.layout, nx\.components, nx\.utilities;\s*/m, '')).join('\n');
  return `${banner}${LAYER_ORDER}\n${body}`;
}

// ---- minify -----------------------------------------------------------------
export function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .replace(/\s*!important/g, '!important')
    .trim() + '\n';
}

/** Conservative JS minifier: drops whole-line comments, indentation and blank lines (safe for NexUI sources). */
export function minifyJs(js) {
  return js.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//')).join('\n') + '\n';
}

// ---- prefix -------------------------------------------------------------------
/** Rewrite the "nx" class/variable prefix, e.g. prefix "ui" → .ui-btn, --ui-primary. */
export function rewritePrefixCss(css, prefix) {
  if (!prefix || prefix === 'nx') return css;
  if (!/^[a-z][a-z0-9-]*$/i.test(prefix)) throw new Error(`NexUI: invalid prefix "${prefix}"`);
  return css.replace(/(\.|--)nx-/g, `$1${prefix}-`);
}
export function rewritePrefixJs(js, prefix) {
  if (!prefix || prefix === 'nx') return js;
  return js.replace(/(?<=['"`.\s])nx-(?=[a-z])/g, `${prefix}-`);
}

// ---- locales & JS bundle --------------------------------------------------------
export function readLocales() {
  return Object.fromEntries(readdirSync(SRC_I18N).filter((f) => f.endsWith('.json')).sort()
    .map((f) => [basename(f, '.json'), JSON.parse(readFileSync(join(SRC_I18N, f), 'utf8'))]));
}

export function genLocalesJs(locales = readLocales()) {
  return `// NexUI — UI strings. AUTO-GENERATED from src/i18n/*.json by scripts/build.mjs. Do not edit.\nexport const LOCALES = ${JSON.stringify(locales, null, 2)};\n`;
}

export const JS_ORDER = [
  'core.js', 'locales.js', 'i18n.js', 'theme.js',
  'components/collapse.js', 'components/modal.js', 'components/dropdown.js', 'components/tabs.js', 'components/toast.js',
  'index.js',
];

/** Concatenate ES modules into one IIFE that exposes window.NexUI (+ CommonJS export) and auto-inits. */
export function bundleJsIife({ sources = {}, version = '' } = {}) {
  const parts = JS_ORDER.map((f) => {
    const src = sources[f] ?? readFileSync(join(SRC_JS, f), 'utf8');
    const out = src
      .replace(/^import\s[^;]+;\s*$/gm, '')
      .replace(/^export\s*\{[^}]*\}(\s*from\s*['"][^'"]+['"])?;\s*$/gm, '')
      .replace(/^export default [^;]+;\s*$/gm, '')
      .replace(/^export (const|let|function|class|async function) /gm, '$1 ');
    if (/^\s*(import|export)\s/m.test(out)) throw new Error(`NexUI: unsupported import/export syntax left in ${f}`);
    return `// ---- ${f}\n${out.trim()}\n`;
  });
  return `/*! NexUI v${version} | MIT License | https://github.com/abbosjon-dev/NexUI */
(function (global) {
'use strict';
var currentScript = typeof document !== 'undefined' ? document.currentScript : null;
${parts.join('\n')}
if (typeof module === 'object' && module.exports) { module.exports = NexUI; }
if (global) {
  global.NexUI = NexUI;
  var autoInit = currentScript && currentScript.getAttribute('data-nx-auto-init');
  if (isBrowser && autoInit !== 'false') {
    var opts = { locale: currentScript && currentScript.getAttribute('data-nx-locale') || undefined };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { NexUI.init(opts); });
    else NexUI.init(opts);
  }
}
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
`;
}

export { existsSync };
