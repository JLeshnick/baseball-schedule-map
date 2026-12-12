import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';

function installFakeStorage() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      if (globalThis.__quotaFull && !store.has(k) && store.size >= 2) throw new Error('QuotaExceededError');
      store.set(k, v);
    },
    removeItem: k => store.delete(k),
    key: i => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    }
  };
  return store;
}

let store;
beforeEach(() => {
  store = installFakeStorage();
  globalThis.__quotaFull = false;
});

const { readLocalCache, writeLocalCache, getCacheTTLMs } = await import('../src/api.js');
const { CACHE_PREFIX } = await import('../src/state.js');

const sched = (fetchedAt = Date.now()) => ({ v: 2, gamesByDate: { '2026-04-01': [] }, fetchedAt });

test('write then read returns the schedule', () => {
  writeLocalCache(2026, 1, sched());
  assert.ok(readLocalCache(2026, 1));
});

test('compactScheduleForStorage deduplicates venues and readLocalCache restores them', () => {
  const venue = { id: 2394, name: 'Comerica Park', city: 'Detroit', state: 'MI', country: 'USA', lat: 42.339, lng: -83.0485 };
  const full = {
    v: 2,
    fetchedAt: Date.now(),
    gamesByDate: {
      '2026-04-01': [{ pk: 1, venue }, { pk: 2, venue }]
    }
  };
  writeLocalCache(2026, 1, full);
  const raw = JSON.parse(store.get(CACHE_PREFIX + '2026_1'));
  assert.equal(Object.keys(raw.venues).length, 1);
  assert.equal(raw.gamesByDate['2026-04-01'][0].venue, undefined);
  assert.equal(raw.gamesByDate['2026-04-01'][0].vid, '2394');

  const restored = readLocalCache(2026, 1);
  assert.equal(restored.venues, undefined);
  assert.deepEqual(restored.gamesByDate['2026-04-01'][0].venue, venue);
  assert.deepEqual(restored.gamesByDate['2026-04-01'][1].venue, venue);
});

test('expired entries are ignored unless stale reads are allowed', () => {
  const year = new Date().getFullYear();
  writeLocalCache(year, 1, sched(Date.now() - getCacheTTLMs(year) - 1000));
  assert.equal(readLocalCache(year, 1), null);
  assert.ok(readLocalCache(year, 1, { allowStale: true }), 'offline fallback can still use it');
});

test('wrong schema version or garbage is rejected', () => {
  store.set(CACHE_PREFIX + '2026_1', JSON.stringify({ v: 1, gamesByDate: {} }));
  assert.equal(readLocalCache(2026, 1, { allowStale: true }), null);
  store.set(CACHE_PREFIX + '2026_1', '{not json');
  assert.equal(readLocalCache(2026, 1), null);
});

test('TTL: past seasons live longest, current season is short', () => {
  const y = new Date().getFullYear();
  assert.ok(getCacheTTLMs(y - 1) > getCacheTTLMs(y + 1));
  assert.ok(getCacheTTLMs(y + 1) > getCacheTTLMs(y));
});

test('quota exceeded: evicts oldest cached level first (LRU) and keeps newer entries', () => {
  const now = Date.now();
  writeLocalCache(2026, 11, sched(now - 5000));
  writeLocalCache(2026, 12, sched(now - 1000));
  globalThis.__quotaFull = true; // store is "full" at 2 entries
  assert.doesNotThrow(() => writeLocalCache(2026, 13, sched(now)));
  assert.ok(readLocalCache(2026, 13), 'new entry stored after eviction');
  assert.equal(readLocalCache(2026, 11), null, 'oldest entry evicted');
  assert.ok(readLocalCache(2026, 12), 'newer entry preserved');
});
