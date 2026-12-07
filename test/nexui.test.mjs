import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import vm from 'node:vm';

import { loadTokens, resolveTokens, parseColor, generateScale, onColor, buildModel, applyConfig, contrast } from '../scripts/lib/tokens.mjs';
import { resolveModules, CSS_MODULES, readLocales, bundleJsIife, minifyCss, rewritePrefixCss } from '../scripts/lib/bundle.mjs';
import { build, generateSources, DEFAULT_TOKENS } from '../scripts/lib/build-core.mjs';
import { exportPlatforms, PLATFORMS } from '../scripts/lib/platforms.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const raw = loadTokens(DEFAULT_TOKENS);
const model = buildModel(raw);

test('token references resolve; cycles and unknown refs throw', () => {
  const t = resolveTokens({ a: '#fff', b: '{a}', c: { d: '{b}' } });
  assert.equal(t.c.d, '#fff');
  assert.throws(() => resolveTokens({ a: '{b}', b: '{a}' }), /circular/);
  assert.throws(() => resolveTokens({ a: '{nope}' }), /unknown/);
});

test('color parsing and contrast helpers', () => {
  assert.deepEqual(parseColor('#fff'), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseColor('rgba(16, 24, 40, 0.55)'), { r: 16, g: 24, b: 40, a: 0.55 });
  assert.equal(parseColor('nope'), null);
  assert.equal(onColor('#000000'), '#ffffff');
  assert.equal(onColor('#ffffff'), '#101828');
  const scale = generateScale('#7c3aed');
  assert.equal(Object.keys(scale).length, 10);
  assert.equal(scale[500], '#7c3aed');
});

test('every variant "on-" color meets WCAG AA (4.5:1) against its background', () => {
  for (const theme of ['light', 'dark']) {
    for (const v of model.variants) {
      const ratio = contrast(parseColor(model.themes[theme][v]), parseColor(model.themes[theme][`on-${v}`]));
      assert.ok(ratio >= 4.5, `${theme} ${v}: ${ratio.toFixed(2)}`);
    }
  }
});

test('brand shorthand & token overrides apply', () => {
  const m = buildModel(applyConfig(raw, { brand: { primary: '#7c3aed' }, tokens: { radius: { md: '3px' } }, prefix: 'ui' }));
  assert.equal(m.palette.primary['500'], '#7c3aed');
  assert.equal(m.tokens.radius.md, '3px');
  assert.equal(m.prefix, 'ui');
});

test('module resolution: aliases, ordering, tokens always included, unknown throws', () => {
  assert.deepEqual(resolveModules(['button']), ['tokens', 'button']);
  assert.deepEqual(resolveModules(['card,button']), ['tokens', 'button', 'card']);
  assert.ok(resolveModules(['utilities']).includes('utilities/spacing'));
  assert.ok(resolveModules(['spacing']).includes('utilities/spacing'));
  assert.equal(resolveModules(['all']).length, Object.keys(CSS_MODULES).length);
  assert.throws(() => resolveModules(['nope']), /unknown module/);
});

test('generated sources in src/ are up to date (run `npm run build` if this fails)', () => {
  const gen = generateSources(model, readLocales());
  for (const [file, content] of Object.entries(gen.css)) assert.equal(readFileSync(join(ROOT, 'src/css', file), 'utf8'), content, `src/css/${file} is stale`);
  for (const [file, content] of Object.entries(gen.js)) assert.equal(readFileSync(join(ROOT, 'src/js', file), 'utf8'), content, `src/js/${file} is stale`);
});

test('every CSS module has balanced braces and survives minification', () => {
  const gen = generateSources(model, readLocales());
  for (const [key, { file }] of Object.entries(CSS_MODULES)) {
    const css = gen.css[file] ?? readFileSync(join(ROOT, 'src/css', file), 'utf8');
    const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, '""');
    const open = (stripped.match(/\{/g) || []).length, close = (stripped.match(/\}/g) || []).length;
    assert.equal(open, close, `unbalanced braces in ${key}`);
    const min = minifyCss(css);
    assert.equal((min.match(/\{/g) || []).length - (min.match(/\}/g) || []).length, 0);
  }
});

test('prefix rewrite touches classes and variables but not data attributes', () => {
  const out = rewritePrefixCss('.nx-btn{color:var(--nx-fg)} [data-nx-theme="dark"]{}', 'ui');
  assert.equal(out, '.ui-btn{color:var(--ui-fg)} [data-nx-theme="dark"]{}');
});

test('every locale defines every key of the English locale', () => {
  const locales = readLocales();
  const keys = Object.keys(locales.en);
  for (const [tag, dict] of Object.entries(locales)) {
    for (const k of keys) assert.ok(typeof dict[k] === 'string' && dict[k].length, `${tag} is missing "${k}"`);
    assert.ok(['ltr', 'rtl'].includes(dict.dir), `${tag}.dir`);
  }
  assert.equal(locales.ar.dir, 'rtl');
});

test('IIFE bundle evaluates without a DOM and exposes the API', () => {
  const sandbox = { module: { exports: {} }, console };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(bundleJsIife({ version: 'test' }), sandbox);
  const NexUI = sandbox.module.exports;
  for (const k of ['init', 'Modal', 'Dropdown', 'Tabs', 'Collapse', 'toast', 'setTheme', 't', 'setLocale', 'formatNumber']) assert.ok(NexUI[k], `missing ${k}`);
  NexUI.setLocale('uz', { applyToDocument: false });
  assert.equal(NexUI.t('close'), 'Yopish');
  NexUI.setLocale('ru-RU', { applyToDocument: false });
  assert.equal(NexUI.getLocale(), 'ru');
  assert.equal(NexUI.t('missing.key'), 'missing.key');
  assert.equal(NexUI.isRtl('ar'), true);
});

test('every platform exporter produces non-empty files with the brand color', () => {
  const files = exportPlatforms(model);
  assert.ok(Object.keys(files).length >= Object.keys(PLATFORMS).length);
  for (const [f, c] of Object.entries(files)) {
    assert.ok(c.length > 100, `${f} is empty`);
    assert.ok(!/undefined|NaN|\[object Object\]/.test(c), `${f} contains undefined/NaN`);
  }
  assert.match(files['flutter/nexui_tokens.dart'], /static const Color primary500 = Color\(0xFF3366FF\);/);
  assert.match(files['android/compose/NexUITokens.kt'], /val Primary500 = Color\(0xFF3366FF\)/);
  assert.match(files['swift/NexUITokens.swift'], /public static let primary500 = Color\(/);
  assert.match(files['dotnet/NexUITokens.cs'], /public const string Primary500 = "#FF3366FF";/);
  assert.match(files['python/nexui_tokens.py'], /PRIMARY_500 = "#3366ff"/);
});

test('custom build writes only requested pieces', () => {
  const out = mkdtempSync(join(tmpdir(), 'nexui-'));
  try {
    const { modules } = build({ config: { modules: ['button'], prefix: 'ui', platforms: ['flutter'], js: false }, outDir: out });
    assert.deepEqual(modules, ['tokens', 'button']);
    const css = readFileSync(join(out, 'css/nexui.css'), 'utf8');
    assert.match(css, /\.ui-btn-primary/);
    assert.doesNotMatch(css, /\.ui-card/);
    assert.ok(existsSync(join(out, 'tokens/flutter/nexui_tokens.dart')));
    assert.ok(!existsSync(join(out, 'js')));
  } finally { rmSync(out, { recursive: true, force: true }); }
});
