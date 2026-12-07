// NexUI — the build pipeline shared by `npm run build` and the `nexui` CLI.
import { mkdirSync, writeFileSync, readFileSync, readdirSync, statSync, rmSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { gzipSync } from 'node:zlib';
import { loadTokens, applyConfig, buildModel } from './tokens.mjs';
import { genTokensCss, genGridCss, genUtilities } from './css-gen.mjs';
import { exportPlatforms, PLATFORMS } from './platforms.mjs';
import {
  ROOT, SRC_JS, CSS_MODULES, resolveModules, bundleCss, minifyCss, minifyJs,
  rewritePrefixCss, rewritePrefixJs, readLocales, genLocalesJs, bundleJsIife,
} from './bundle.mjs';

export const DEFAULT_TOKENS = join(ROOT, 'tokens', 'tokens.json');

function write(file, content, log) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
  log?.push({ file, bytes: Buffer.byteLength(content), gzip: gzipSync(content).length });
}

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Generate the token-derived sources (tokens.css, grid.css, utilities/*.css, locales.js) in memory. */
export function generateSources(model, locales) {
  const sources = {
    'core/tokens.css': genTokensCss(model),
    'layout/grid.css': genGridCss(model),
  };
  for (const [name, css] of Object.entries(genUtilities(model))) sources[`utilities/${name}.css`] = css;
  return { css: sources, js: { 'locales.js': genLocalesJs(locales) } };
}

/**
 * @param {object} o
 * @param {object}   [o.config]     user config: { brand, tokens, prefix, modules, platforms, js, locales, minify }
 * @param {string}   o.outDir       output directory
 * @param {boolean}  [o.writeSrc]   also refresh generated files inside src/ (repo build only)
 * @param {boolean}  [o.full]       repo build: per-module files, ESM copy, every platform, i18n
 */
export function build({ config = {}, outDir, writeSrc = false, full = false, clean = false }) {
  const log = [];
  const raw = applyConfig(loadTokens(config.tokensFile || DEFAULT_TOKENS), config);
  const model = buildModel(raw);
  const prefix = model.prefix;
  const version = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;

  let locales = readLocales();
  if (config.locales?.length) {
    const keep = new Set(['en', ...config.locales]);
    locales = Object.fromEntries(Object.entries(locales).filter(([k]) => keep.has(k)));
  }
  const gen = generateSources(model, locales);

  if (clean) rmSync(outDir, { recursive: true, force: true });

  if (writeSrc) {
    for (const [f, c] of Object.entries(gen.css)) write(join(ROOT, 'src', 'css', f), c);
    for (const [f, c] of Object.entries(gen.js)) write(join(SRC_JS, f), c);
  }

  const banner = `/*! NexUI v${version} | MIT License | https://github.com/abbosjon-dev/NexUI */\n`;
  const P = (css) => rewritePrefixCss(css, prefix);
  const minify = config.minify !== false;

  // ---- CSS
  const keys = resolveModules(config.modules?.length ? config.modules : ['all']);
  if (!config.tokensOnly) {
    const css = P(bundleCss(keys, { sources: gen.css, banner }));
    write(join(outDir, 'css', 'nexui.css'), css, log);
    if (minify) write(join(outDir, 'css', 'nexui.min.css'), banner + minifyCss(css), log);
  }

  if (full) {
    const core = P(bundleCss(['tokens', 'reset', 'base'], { sources: gen.css, banner }));
    write(join(outDir, 'css', 'nexui-core.css'), core, log);
    write(join(outDir, 'css', 'nexui-core.min.css'), banner + minifyCss(core), log);
    const utils = P(bundleCss(resolveModules(['utilities']).filter((k) => k !== 'tokens'), { sources: gen.css, banner }));
    write(join(outDir, 'css', 'nexui-utilities.css'), utils, log);
    write(join(outDir, 'css', 'nexui-utilities.min.css'), banner + minifyCss(utils), log);
    for (const k of Object.keys(CSS_MODULES)) {
      const one = P(bundleCss([k], { sources: gen.css, banner }));
      write(join(outDir, 'css', 'modules', `${k.replace('/', '-')}.css`), one, log);
    }
  }

  // ---- JS
  if (config.js !== false && !config.tokensOnly) {
    const jsSources = { ...gen.js };
    const iife = rewritePrefixJs(bundleJsIife({ sources: jsSources, version }), prefix);
    write(join(outDir, 'js', 'nexui.js'), iife, log);
    if (minify) write(join(outDir, 'js', 'nexui.min.js'), minifyJs(iife), log);
    write(join(outDir, 'js', 'nexui.d.ts'), readFileSync(join(SRC_JS, 'index.d.ts'), 'utf8'));
    if (full) {
      for (const f of walk(SRC_JS).filter((p) => p.endsWith('.js') || p.endsWith('.d.ts'))) {
        const rel = relative(SRC_JS, f);
        const src = gen.js[rel] ?? readFileSync(f, 'utf8');
        write(join(outDir, 'js', 'esm', rel), rewritePrefixJs(src, prefix));
      }
    }
  }

  // ---- tokens for other platforms
  const platforms = full ? Object.keys(PLATFORMS) : (config.platforms || []);
  if (platforms.length) {
    const files = exportPlatforms(model, platforms);
    for (const [f, c] of Object.entries(files)) write(join(outDir, 'tokens', f), f.endsWith('.css') ? P(c) : c, full ? null : log);
  }

  // ---- i18n JSON (consumable from any language)
  if (full || config.i18n) for (const [k, v] of Object.entries(locales)) write(join(outDir, 'i18n', `${k}.json`), JSON.stringify(v, null, 2) + '\n');

  return { log, modules: keys, platforms, model };
}

export function printReport(log, base = process.cwd()) {
  const kb = (n) => `${(n / 1024).toFixed(1)} KB`.padStart(9);
  for (const { file, bytes, gzip } of log) console.log(`  ${relative(base, file).padEnd(48)} ${kb(bytes)}  gzip ${kb(gzip)}`);
}
