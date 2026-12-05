import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(import.meta.dirname, '..');
const entry = path.join(root, 'src', 'main.js');

const visited = new Set();
const order = [];

function visit(file) {
  const abs = path.resolve(file);
  if (visited.has(abs)) return;
  visited.add(abs);

  const src = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
  for (const m of src.matchAll(/^import\s+[\s\S]*?\s+from\s+['"]([^'"]+)['"];?\s*$/gm)) {
    const dep = path.resolve(path.dirname(abs), m[1]);
    visit(dep);
  }
  order.push({ abs, rel: path.relative(root, abs).split(path.sep).join('/'), src });
}

visit(entry);

const chunks = order.map(({ rel, src }) => {
  const body = src
    .replace(/^import\s+[\s\S]*?\s+from\s+['"][^'"]+['"];?\s*\n?/gm, '')
    .replace(/^export\s+(?=(?:async\s+)?(?:function|const|let|class)\b)/gm, '')
    .trim();
  return `  // --- ${rel} ---\n${body
    .split('\n')
    .map(l => (l ? `  ${l}` : ''))
    .join('\n')}`;
});

const out = [
  '// Generated from src/ by scripts/build.mjs — edit files in src/ and run `npm run build`.',
  '(() => {',
  "  'use strict';",
  '',
  ...chunks,
  '})();',
  ''
].join('\n');

new vm.Script(out, { filename: 'app.js' });
fs.writeFileSync(path.join(root, 'app.js'), out);
console.log(`Built app.js from ${order.length} modules (${(out.length / 1024).toFixed(1)} KB)`);
