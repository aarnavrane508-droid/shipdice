import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { validateCatalog } from '../src/core.js';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';

const output = 'review/ShipDice-review';
await mkdir(output, { recursive: true });
await cp('docs/REVIEW.txt', `${output}/START-HERE.txt`);
const catalog = validateCatalog(JSON.parse(await readFile('data/ideas.json', 'utf8')));
const modules = ['core', 'storage', 'navigation', 'profile', 'dial', 'quotes'];
const bundled = [];
for (const name of modules) {
  const source = await readFile(`src/${name}.js`, 'utf8');
  const exports = [...source.matchAll(/^export (?:function|const) (\w+)/gm)].map(match => match[1]);
  bundled.push(`const ${name}Module = (() => {\n${source.replace(/^export /gm, '')}\nreturn { ${exports.join(', ')} };\n})();`);
}
let app = await readFile('src/app.js', 'utf8');
app = app.replace(/^import \{([^}]+)\} from '\.\/(\w+)\.js';/gm, 'const {$1} = $2Module;');
app = app.replace("const response = await fetch(new URL('../data/ideas.json', import.meta.url));", `const response = { ok: true, json: async () => (${JSON.stringify(catalog)}) };`);
const script = `(async () => {\n${bundled.join('\n')}\n${app}\n})();`;
new Script(script); // Parse trusted build output without executing it.
let html = await readFile('index.html', 'utf8');
for (const file of ['style', 'instrument']) {
  html = html.replace(`<link rel="stylesheet" href="./src/${file}.css">`, `<style>\n${await readFile(`src/${file}.css`, 'utf8')}\n</style>`);
}
html = html.replace('href="./" class="brand"', 'href="./ShipDice.html" class="brand"');
html = html.replace('href="./" class="welcome-wordmark"', 'href="./ShipDice.html" class="welcome-wordmark"');
html = html.replace('<script type="module" src="./src/app.js"></script>', () => `<script>\n${script.replace(/<\/script/gi, '<\\/script')}\n</script>`);
const hash = text => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;
const scriptHashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => hash(match[1]));
const styleHashes = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(match => hash(match[1]));
const offlinePolicy = `default-src 'none'; script-src ${scriptHashes.join(' ')}; script-src-attr 'none'; style-src ${styleHashes.join(' ')}; style-src-attr 'none'; img-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'`;
html = html.replace(/(<meta http-equiv="Content-Security-Policy" content=")[^"]*/, (_, prefix) => prefix + offlinePolicy);
const icon = Buffer.from(await readFile('assets/logo.svg')).toString('base64');
html = html.replace('./assets/logo.svg', `data:image/svg+xml;base64,${icon}`);
await writeFile(`${output}/ShipDice.html`, html);
for (const path of ['index.html', 'src', 'data', 'assets', 'docs', 'scripts', 'test', 'package.json', 'README.md', 'SECURITY.md', 'PRIVACY.md', 'CONTRIBUTING.md', '_headers', 'vercel.json', 'netlify.toml']) {
  await cp(path, `${output}/source/${path}`, { recursive: true });
}
console.log(`Packaged standalone site and source in ${output}`);
