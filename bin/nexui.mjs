#!/usr/bin/env node
// NexUI CLI — build a custom bundle with only the parts you need.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { build, printReport } from '../scripts/lib/build-core.mjs';
import { CSS_MODULES, GROUPS } from '../scripts/lib/bundle.mjs';
import { PLATFORMS } from '../scripts/lib/platforms.mjs';

const HELP = `
NexUI CLI

Usage:
  nexui init                         Create nexui.config.json in the current folder
  nexui build [options]              Build a custom CSS/JS bundle (+ tokens)
  nexui tokens --platforms <list>    Export design tokens only
  nexui list                         List modules and token platforms

Options:
  -c, --config <file>      Config file (default: ./nexui.config.json if present)
  -m, --modules <list>     Comma list: all | core | layout | components | utilities | button,card,grid,...
  -p, --platforms <list>   Comma list of token targets: ${Object.keys(PLATFORMS).join(', ')} | all
      --prefix <name>      Class/variable prefix (default "nx" → .nx-btn, --nx-primary)
      --primary <color>    Brand color shortcut (generates the full 50–900 scale)
      --locales <list>     UI languages to bundle in JS (e.g. uz,ru,en)
      --no-js              Skip the JavaScript bundle
      --no-minify          Skip .min files
  -o, --out <dir>          Output directory (default: ./nexui)

Examples:
  npx nexui build -m button,card,grid,utilities/spacing --primary "#7c3aed"
  npx nexui tokens -p flutter,swift,android -o ./design
  npx nexui build --prefix ui --locales uz,ru --no-js
`;

function parseArgs(argv) {
  const [cmd = 'help', ...rest] = argv;
  const opts = {};
  const alias = { c: 'config', m: 'modules', p: 'platforms', o: 'out', h: 'help' };
  for (let i = 0; i < rest.length; i++) {
    let a = rest[i];
    if (!a.startsWith('-')) continue;
    a = a.replace(/^-+/, '');
    let [k, v] = a.split('=');
    k = alias[k] || k;
    if (k.startsWith('no-')) { opts[k.slice(3)] = false; continue; }
    if (v === undefined) v = rest[i + 1] && !rest[i + 1].startsWith('-') ? rest[++i] : true;
    opts[k] = v;
  }
  return { cmd, opts };
}

const list = (v) => (typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : v);

function loadConfig(opts) {
  const file = resolve(opts.config || 'nexui.config.json');
  let cfg = {};
  if (existsSync(file)) cfg = JSON.parse(readFileSync(file, 'utf8'));
  else if (opts.config) throw new Error(`Config not found: ${file}`);
  if (opts.modules) cfg.modules = list(opts.modules);
  if (opts.platforms) cfg.platforms = list(opts.platforms);
  if (cfg.platforms?.includes('all')) cfg.platforms = Object.keys(PLATFORMS);
  if (opts.prefix) cfg.prefix = opts.prefix;
  if (opts.primary) cfg.brand = { ...(cfg.brand || {}), primary: opts.primary };
  if (opts.locales) cfg.locales = list(opts.locales);
  if (opts.js === false) cfg.js = false;
  if (opts.minify === false) cfg.minify = false;
  if (cfg.tokensFile) cfg.tokensFile = resolve(cfg.tokensFile);
  return cfg;
}

function main() {
  const { cmd, opts } = parseArgs(process.argv.slice(2));
  if (cmd === 'help' || opts.help) { console.log(HELP); return; }

  if (cmd === 'list') {
    for (const g of GROUPS) {
      console.log(`\n${g.toUpperCase()}`);
      for (const [k, m] of Object.entries(CSS_MODULES).filter(([, m]) => m.group === g)) console.log(`  ${k.padEnd(22)} ${m.desc}${m.js ? `  [JS: ${m.js}]` : ''}`);
    }
    console.log('\nTOKEN PLATFORMS');
    for (const [k, p] of Object.entries(PLATFORMS)) console.log(`  ${k.padEnd(22)} ${p.label}`);
    console.log('');
    return;
  }

  if (cmd === 'init') {
    const file = resolve('nexui.config.json');
    if (existsSync(file) && !opts.force) { console.error('nexui.config.json already exists (use --force to overwrite).'); process.exit(1); }
    writeFileSync(file, JSON.stringify({
      $schema: './node_modules/nexui/nexui.config.schema.json',
      prefix: 'nx',
      modules: ['core', 'layout', 'button', 'card', 'form', 'alert', 'utilities'],
      brand: { primary: '#3366ff' },
      tokens: { radius: { md: '0.5rem' } },
      platforms: ['css'],
      locales: ['uz', 'ru', 'en'],
      js: true,
      outDir: 'nexui',
    }, null, 2) + '\n');
    console.log('Created nexui.config.json — edit it, then run: npx nexui build');
    return;
  }

  if (cmd === 'build' || cmd === 'tokens') {
    const cfg = loadConfig(opts);
    if (cmd === 'tokens') {
      if (!cfg.platforms?.length) throw new Error('Specify --platforms (e.g. -p flutter,swift) or "platforms" in config.');
      cfg.modules = ['tokens']; cfg.js = false; cfg.tokensOnly = true;
    }
    const outDir = resolve(opts.out || cfg.outDir || 'nexui');
    const { log, modules, platforms } = build({ config: cfg, outDir });
    const shown = cmd === 'tokens' ? log.filter((l) => l.file.includes('/tokens/')) : log;
    console.log(`\nNexUI ${cmd}${cmd === 'build' ? ` — ${modules.length} modules: ${modules.join(', ')}` : ''}`);
    if (platforms.length) console.log(`  tokens: ${platforms.join(', ')}`);
    printReport(shown);
    console.log('');
    return;
  }

  console.error(`Unknown command "${cmd}".\n${HELP}`);
  process.exit(1);
}

try { main(); } catch (e) { console.error(`\n✖ ${e.message}\n`); process.exit(1); }
