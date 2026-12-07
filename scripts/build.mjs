#!/usr/bin/env node
// NexUI — repository build: regenerates src/ (tokens.css, grid, utilities, locales) and dist/.
import { join } from 'node:path';
import { build, printReport } from './lib/build-core.mjs';
import { ROOT } from './lib/bundle.mjs';

const t0 = Date.now();
const { log, platforms } = build({ outDir: join(ROOT, 'dist'), writeSrc: true, full: true, clean: true });
console.log('\nNexUI build');
printReport(log.filter((l) => !l.file.includes('/modules/')), ROOT);
console.log(`  + ${log.filter((l) => l.file.includes('/modules/')).length} standalone module files in dist/css/modules/`);
console.log(`  + design tokens for ${platforms.length} platforms in dist/tokens/: ${platforms.join(', ')}`);
console.log(`\nDone in ${Date.now() - t0} ms\n`);
