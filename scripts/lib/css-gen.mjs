// NexUI — generates tokens.css, grid.css and utility CSS from the token model.
import { flatten } from './tokens.mjs';

const HEADER = (what) => `/* NexUI — ${what}\n * AUTO-GENERATED from tokens/tokens.json by scripts/build.mjs. Do not edit by hand. */\n`;
export const LAYER_ORDER = '@layer nx.reset, nx.base, nx.layout, nx.components, nx.utilities;';

/** CSS custom-property name (without the leading "--prefix-") for a token path. */
export function cssVarName(path) {
  const [cat, ...rest] = path;
  switch (cat) {
    case 'color': return rest.join('-');
    case 'spacing': return ['space', ...rest].join('-');
    case 'font': return rest[0] === 'line-height' ? rest.join('-') : ['font', ...rest].join('-');
    default: return path.join('-');
  }
}

const decl = (name, value) => `  --nx-${name}: ${value};`;
const themeBlock = (vars) => Object.entries(vars).map(([k, v]) => decl(k, v)).join('\n');

export function genTokensCss(model) {
  const { tokens, themes } = model;
  const groups = ['color', 'spacing', 'radius', 'font', 'shadow', 'breakpoint', 'duration', 'z'];
  const lines = [];
  for (const g of groups) {
    if (!tokens[g]) continue;
    lines.push(`  /* ${g} */`);
    for (const { path, value } of flatten(tokens[g], [g])) lines.push(decl(cssVarName(path), value));
  }
  return `${HEADER('design tokens as CSS custom properties')}
${LAYER_ORDER}

:root {
${lines.join('\n')}

  /* semantic (light theme — default) */
${themeBlock(themes.light)}
}

/* Dark theme: <html data-nx-theme="dark"> or any container with .nx-theme-dark */
:root[data-nx-theme="dark"], [data-nx-theme="dark"], .nx-theme-dark {
${themeBlock(themes.dark)}
}

/* Follow the OS setting: <html data-nx-theme="auto"> */
@media (prefers-color-scheme: dark) {
  :root[data-nx-theme="auto"] {
${themeBlock(themes.dark).replace(/^/gm, '  ')}
  }
}

/* Explicit light island inside a dark page */
[data-nx-theme="light"], .nx-theme-light {
${themeBlock(themes.light)}
}
`;
}

// ---- responsive helper ------------------------------------------------------
function responsive(model, buildRules) {
  // buildRules(infix) => string of rules; infix is '' or '-md' etc.
  const bps = Object.entries(model.tokens.breakpoint);
  let out = buildRules('');
  for (const [bp, min] of bps) {
    out += `\n  @media (min-width: ${min}) {\n${indent(buildRules(`-${bp}`))}\n  }`;
  }
  return out;
}
const indent = (s) => s.replace(/^(?=.)/gm, '  ');
const rule = (sel, body) => `  .nx-${sel} { ${body} }`;

// ---- grid ---------------------------------------------------------------------
export function genGridCss(model) {
  const N = 12;
  const flexCols = (i) => {
    const r = [rule(`col${i}`, 'flex: 1 0 0%; min-width: 0;'), rule(`col${i}-auto`, 'flex: 0 0 auto; width: auto;')];
    for (let n = 1; n <= N; n++) r.push(rule(`col${i}-${n}`, `flex: 0 0 auto; width: ${+(n / N * 100).toFixed(6)}%;`));
    for (let n = 0; n < N; n++) r.push(rule(`offset${i}-${n}`, `margin-inline-start: ${n === 0 ? 0 : +(n / N * 100).toFixed(6) + '%'};`));
    for (let n = 1; n <= 6; n++) r.push(`  .nx-row-cols${i}-${n} > * { flex: 0 0 auto; width: ${+(100 / n).toFixed(6)}%; }`);
    return r.join('\n');
  };
  const cssGrid = (i) => {
    const r = [];
    for (let n = 1; n <= N; n++) r.push(rule(`grid-cols${i}-${n}`, `grid-template-columns: repeat(${n}, minmax(0, 1fr));`));
    for (let n = 1; n <= N; n++) r.push(rule(`col-span${i}-${n}`, `grid-column: span ${n} / span ${n};`));
    r.push(rule(`col-span${i}-full`, 'grid-column: 1 / -1;'));
    return r.join('\n');
  };
  return `${HEADER('grid system (12-column flex grid + CSS grid helpers)')}
@layer nx.layout {
  .nx-row {
    --nx-gutter-x: var(--nx-space-6); --nx-gutter-y: 0;
    display: flex; flex-wrap: wrap;
    margin-inline: calc(var(--nx-gutter-x) * -0.5); margin-block-start: calc(var(--nx-gutter-y) * -1);
  }
  .nx-row > * { flex-shrink: 0; width: 100%; max-width: 100%; padding-inline: calc(var(--nx-gutter-x) * 0.5); margin-block-start: var(--nx-gutter-y); }
${Object.keys(model.tokens.spacing).map((k) => `  .nx-g-${k} { --nx-gutter-x: var(--nx-space-${k}); --nx-gutter-y: var(--nx-space-${k}); }\n  .nx-gx-${k} { --nx-gutter-x: var(--nx-space-${k}); }\n  .nx-gy-${k} { --nx-gutter-y: var(--nx-space-${k}); }`).join('\n')}
  .nx-grid { display: grid; gap: var(--nx-grid-gap, var(--nx-space-4)); }
${responsive(model, (i) => flexCols(i) + '\n' + cssGrid(i))}
}
`;
}

// ---- utilities ------------------------------------------------------------------
export function genUtilities(model) {
  const { tokens, variants, palette } = model;
  const space = Object.keys(tokens.spacing);
  const files = {};

  // spacing
  const spaceProps = {
    m: ['margin'], mt: ['margin-block-start'], mb: ['margin-block-end'], ms: ['margin-inline-start'], me: ['margin-inline-end'],
    mx: ['margin-inline'], my: ['margin-block'],
    p: ['padding'], pt: ['padding-block-start'], pb: ['padding-block-end'], ps: ['padding-inline-start'], pe: ['padding-inline-end'],
    px: ['padding-inline'], py: ['padding-block'],
    gap: ['gap'], 'gap-x': ['column-gap'], 'gap-y': ['row-gap'],
  };
  files.spacing = responsive(model, (i) => {
    const r = [];
    for (const [cls, props] of Object.entries(spaceProps)) {
      const vals = cls.startsWith('m') ? [...space, 'auto'] : space;
      for (const v of vals) {
        const val = v === 'auto' ? 'auto' : `var(--nx-space-${v})`;
        r.push(rule(`${cls}${i}-${v}`, props.map((p) => `${p}: ${val};`).join(' ')));
      }
    }
    return r.join('\n');
  });

  // display
  const displays = ['none', 'block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid', 'inline-grid', 'contents'];
  files.display = responsive(model, (i) => displays.map((d) => rule(`d${i}-${d}`, `display: ${d};`)).join('\n'))
    + `\n  @media print {\n${displays.map((d) => '  ' + rule(`d-print-${d}`, `display: ${d} !important;`)).join('\n')}\n  }`;

  // flex & alignment
  const flexMap = {
    'flex-row': 'flex-direction: row;', 'flex-col': 'flex-direction: column;', 'flex-row-reverse': 'flex-direction: row-reverse;', 'flex-col-reverse': 'flex-direction: column-reverse;',
    'flex-wrap': 'flex-wrap: wrap;', 'flex-nowrap': 'flex-wrap: nowrap;', 'flex-1': 'flex: 1 1 0%;', 'flex-auto': 'flex: 1 1 auto;', 'flex-none': 'flex: none;',
    grow: 'flex-grow: 1;', 'grow-0': 'flex-grow: 0;', shrink: 'flex-shrink: 1;', 'shrink-0': 'flex-shrink: 0;',
    'justify-start': 'justify-content: flex-start;', 'justify-center': 'justify-content: center;', 'justify-end': 'justify-content: flex-end;',
    'justify-between': 'justify-content: space-between;', 'justify-around': 'justify-content: space-around;', 'justify-evenly': 'justify-content: space-evenly;',
    'items-start': 'align-items: flex-start;', 'items-center': 'align-items: center;', 'items-end': 'align-items: flex-end;', 'items-stretch': 'align-items: stretch;', 'items-baseline': 'align-items: baseline;',
    'self-start': 'align-self: flex-start;', 'self-center': 'align-self: center;', 'self-end': 'align-self: flex-end;', 'self-stretch': 'align-self: stretch;',
    'content-start': 'align-content: flex-start;', 'content-center': 'align-content: center;', 'content-between': 'align-content: space-between;',
    'place-center': 'place-items: center;', 'order-first': 'order: -1;', 'order-last': 'order: 9999;', 'order-0': 'order: 0;',
  };
  files.flex = responsive(model, (i) => Object.entries(flexMap).map(([k, v]) => {
    const [head, ...tail] = k.split('-');
    const name = i ? `${head}${i}${tail.length ? '-' + tail.join('-') : ''}` : k;
    return rule(name, v);
  }).join('\n'));

  // typography
  const fs = Object.keys(tokens.font.size), fw = Object.keys(tokens.font.weight), lh = Object.keys(tokens.font['line-height']);
  files.text = [
    responsive(model, (i) => ['start', 'center', 'end', 'justify'].map((a) => rule(`text${i}-${a}`, `text-align: ${a};`)).join('\n')),
    ...fs.map((k) => rule(`text-${k}`, `font-size: var(--nx-font-size-${k});`)),
    ...fw.map((k) => rule(`fw-${k}`, `font-weight: var(--nx-font-weight-${k});`)),
    ...lh.map((k) => rule(`lh-${k}`, `line-height: var(--nx-line-height-${k});`)),
    rule('font-sans', 'font-family: var(--nx-font-family-sans);'), rule('font-mono', 'font-family: var(--nx-font-family-mono);'),
    rule('italic', 'font-style: italic;'), rule('not-italic', 'font-style: normal;'),
    rule('uppercase', 'text-transform: uppercase;'), rule('lowercase', 'text-transform: lowercase;'), rule('capitalize', 'text-transform: capitalize;'),
    rule('underline', 'text-decoration: underline;'), rule('line-through', 'text-decoration: line-through;'), rule('no-underline', 'text-decoration: none;'),
    rule('truncate', 'overflow: hidden; text-overflow: ellipsis; white-space: nowrap;'),
    rule('text-nowrap', 'white-space: nowrap;'), rule('text-wrap', 'white-space: normal;'), rule('text-balance', 'text-wrap: balance;'), rule('text-break', 'overflow-wrap: anywhere; word-break: break-word;'),
    ...[1, 2, 3, 4].map((n) => rule(`line-clamp-${n}`, `display: -webkit-box; -webkit-line-clamp: ${n}; -webkit-box-orient: vertical; overflow: hidden;`)),
  ].join('\n');

  // colors
  const colorRules = [];
  const semanticText = { fg: 'fg', muted: 'fg-muted', white: 'white', black: 'black', inherit: null };
  for (const [k, v] of Object.entries(semanticText)) colorRules.push(rule(`text-${k}`, `color: ${v ? `var(--nx-${v})` : 'inherit'};`));
  const semanticBg = { bg: 'bg', surface: 'surface', subtle: 'bg-subtle', muted: 'bg-muted', white: 'white', black: 'black', transparent: null };
  for (const [k, v] of Object.entries(semanticBg)) colorRules.push(rule(`bg-${k}`, `background-color: ${v ? `var(--nx-${v})` : 'transparent'};`));
  for (const v of variants) {
    colorRules.push(rule(`text-${v}`, `color: var(--nx-${v});`));
    colorRules.push(rule(`text-${v}-emphasis`, `color: var(--nx-${v}-emphasis);`));
    colorRules.push(rule(`bg-${v}`, `background-color: var(--nx-${v}); color: var(--nx-on-${v});`));
    colorRules.push(rule(`bg-${v}-subtle`, `background-color: var(--nx-${v}-subtle);`));
    colorRules.push(rule(`border-${v}`, `border-color: var(--nx-${v}) !important;`));
  }
  for (const [name, shades] of Object.entries(palette)) {
    for (const s of Object.keys(shades)) {
      colorRules.push(rule(`text-${name}-${s}`, `color: var(--nx-${name}-${s});`));
      colorRules.push(rule(`bg-${name}-${s}`, `background-color: var(--nx-${name}-${s});`));
    }
  }
  files.colors = colorRules.join('\n');

  // sizing
  const pct = [25, 50, 75, 100];
  files.sizing = [
    ...pct.map((n) => rule(`w-${n}`, `width: ${n}%;`)), rule('w-auto', 'width: auto;'), rule('w-screen', 'width: 100vw;'), rule('w-fit', 'width: fit-content;'),
    ...pct.map((n) => rule(`h-${n}`, `height: ${n}%;`)), rule('h-auto', 'height: auto;'), rule('h-screen', 'height: 100vh; height: 100dvh;'),
    rule('mw-100', 'max-width: 100%;'), rule('mh-100', 'max-height: 100%;'), rule('min-vh-100', 'min-height: 100vh; min-height: 100dvh;'), rule('min-w-0', 'min-width: 0;'),
    rule('aspect-square', 'aspect-ratio: 1 / 1;'), rule('aspect-video', 'aspect-ratio: 16 / 9;'),
    rule('object-cover', 'object-fit: cover;'), rule('object-contain', 'object-fit: contain;'),
  ].join('\n');

  // borders & radius
  files.border = [
    rule('border', 'border: 1px solid var(--nx-border);'), rule('border-0', 'border: 0;'),
    rule('border-t', 'border-block-start: 1px solid var(--nx-border);'), rule('border-b', 'border-block-end: 1px solid var(--nx-border);'),
    rule('border-s', 'border-inline-start: 1px solid var(--nx-border);'), rule('border-e', 'border-inline-end: 1px solid var(--nx-border);'),
    rule('border-strong', 'border-color: var(--nx-border-strong);'), rule('border-2', 'border-width: 2px;'), rule('border-dashed', 'border-style: dashed;'),
    ...Object.keys(tokens.radius).map((k) => rule(`rounded-${k}`, `border-radius: var(--nx-radius-${k});`)),
    rule('rounded', 'border-radius: var(--nx-radius-md);'),
  ].join('\n');

  // effects & interaction
  files.effects = [
    ...Object.keys(tokens.shadow).map((k) => rule(`shadow-${k}`, `box-shadow: var(--nx-shadow-${k});`)), rule('shadow-none', 'box-shadow: none;'),
    ...[0, 25, 50, 75, 100].map((n) => rule(`opacity-${n}`, `opacity: ${n / 100};`)),
    ...['hidden', 'auto', 'scroll', 'visible'].map((o) => rule(`overflow-${o}`, `overflow: ${o};`)),
    rule('overflow-x-auto', 'overflow-x: auto;'), rule('overflow-y-auto', 'overflow-y: auto;'),
    rule('cursor-pointer', 'cursor: pointer;'), rule('cursor-default', 'cursor: default;'), rule('cursor-not-allowed', 'cursor: not-allowed;'),
    rule('select-none', 'user-select: none;'), rule('select-all', 'user-select: all;'), rule('pointer-events-none', 'pointer-events: none;'),
    rule('transition', 'transition: all var(--nx-duration-normal) ease;'),
    rule('invisible', 'visibility: hidden;'), rule('visible', 'visibility: visible;'),
  ].join('\n');

  // position
  files.position = [
    ...['static', 'relative', 'absolute', 'fixed', 'sticky'].map((p) => rule(p, `position: ${p};`)),
    rule('inset-0', 'inset: 0;'), rule('top-0', 'inset-block-start: 0;'), rule('bottom-0', 'inset-block-end: 0;'),
    rule('start-0', 'inset-inline-start: 0;'), rule('end-0', 'inset-inline-end: 0;'),
    rule('fixed-top', `position: fixed; inset-block-start: 0; inset-inline: 0; z-index: var(--nx-z-fixed);`),
    rule('fixed-bottom', `position: fixed; inset-block-end: 0; inset-inline: 0; z-index: var(--nx-z-fixed);`),
    rule('sticky-top', `position: sticky; inset-block-start: 0; z-index: var(--nx-z-sticky);`),
    ...Object.keys(tokens.z).map((k) => rule(`z-${k}`, `z-index: var(--nx-z-${k});`)),
    ...[0, 10, 20, 30].map((n) => rule(`z-${n}`, `z-index: ${n};`)),
  ].join('\n');

  // wrap each in layer + header
  return Object.fromEntries(Object.entries(files).map(([k, body]) => [k, `${HEADER(`utilities: ${k}`)}@layer nx.utilities {\n${body}\n}\n`]));
}
