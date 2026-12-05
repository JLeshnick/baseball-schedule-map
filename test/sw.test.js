import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(import.meta.dirname, '..');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('service worker precache list includes app.js', () => {
  const listed = [...sw.matchAll(/'(\.\/[^']*)'/g)].map(m => m[1]);
  assert.ok(listed.includes('./app.js'), './app.js missing from sw.js');
});

test('every precached file exists', () => {
  const listed = [...sw.matchAll(/'(\.\/[^']*)'/g)].map(m => m[1]).filter(p => p !== './');
  for (const p of listed) assert.ok(fs.existsSync(path.join(root, p)), `${p} missing`);
});

test('index.html references only files that exist', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const m of html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(root, m[1])), `${m[1]} missing`);
  }
});

test('app.js parses cleanly as valid JavaScript', () => {
  const bundle = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.doesNotThrow(() => new vm.Script(bundle, { filename: 'app.js' }));
});
