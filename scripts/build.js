import { cp, mkdir, readFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCatalog } from '../src/core.js';
const ideas = validateCatalog(JSON.parse(await readFile(new URL('../data/ideas.json', import.meta.url), 'utf8')));
const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const output = resolve('dist');
if (output !== resolve(projectRoot, 'dist')) throw new Error('Run the build from the project root.');
// Remove only this verified project output directory, never source files.
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const path of ['index.html', 'src', 'data', 'assets', '_headers']) await cp(path, `dist/${path}`, { recursive: true });
console.log(`Built static ShipDice with ${ideas.length} validated ideas in dist/.`);
