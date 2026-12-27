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

test('service worker precaches the maskable icon and Leaflet marker images', () => {
  assert.match(sw, /icon-maskable-512\.png/);
  assert.match(sw, /leaflet\/images\/marker-icon\.png/);
  assert.match(sw, /CACHE_VERSION = 'v8'/);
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

test('decluttered toolbar & scrubber markup stay clean', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(!html.includes('brand-tagline'));
  assert.ok(!html.includes('timezone-hint'));
  assert.ok(html.includes('id="btn-more-menu"'));
  assert.ok(html.includes('id="nav-more-menu"'));
  assert.match(html, /class="scrubber-histogram hidden"/);
});

test('service worker serves core shell code network-first with HTTP cache revalidation', () => {
  assert.match(sw, /NETWORK_FIRST_PATHS/);
  assert.match(sw, /\/app\.js/);
  assert.match(sw, /\/styles\.css/);
  assert.match(sw, /cache:\s*'no-cache'/);
  assert.match(sw, /cache:\s*'reload'/);
});

test('UX controls (Games list drawer and Schedule table view) exist in index.html', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(!html.includes('id="btn-jump-today"'));
  assert.ok(html.includes('id="btn-games-list"'));
  assert.ok(html.includes('id="games-list-drawer"'));
  assert.ok(html.includes('id="btn-view-map"'));
  assert.ok(html.includes('id="btn-view-table"'));
  assert.ok(html.includes('id="btn-view-calendar"'));
  assert.ok(html.includes('id="schedule-table-view"'));
  assert.ok(html.includes('id="schedule-calendar-view"'));
  assert.ok(html.includes('id="table-search-input"'));
  assert.ok(html.includes('data-days="all"'));
  assert.ok(html.includes('id="welcome-dialog"'));
  assert.ok(html.includes('id="btn-help-guide"'));
});

test('version label shows semver, short commit and date; committed fallback shows version only', async () => {
  const { formatVersionLabel } = await import('../src/ui.js');
  assert.equal(formatVersionLabel({ version: '2.1.0', commit: 'a1b2c3d', committedAt: '2026-12-15T17:30:00Z' }, 'en-US'), 'v2.1.0 · a1b2c3d · Dec 15');
  assert.equal(formatVersionLabel({ version: '2.1.0', commit: '', builtAt: '' }, 'en-US'), 'v2.1.0', 'committed fallback (branch deploy)');
  assert.equal(formatVersionLabel(null), 'Version unknown');
});
