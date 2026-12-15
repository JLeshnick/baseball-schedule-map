import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Node has no IndexedDB, so src/store.js uses its in-memory backend here.
const { resetMemoryStoreForTests, setMemoryQuotaForTests, storeKeys } = await import('../src/store.js');
const {
  readCachedSchedule,
  writeCachedSchedule,
  getCacheTTLMs,
  needsWindowPatch,
  isSeasonInProgress,
  spliceScheduleRange,
  purgeLegacyLocalStorageCache,
  SCHEDULE_CACHE_VERSION,
  PATCH_TTL_MS
} = await import('../src/api.js');
const { formatYMD } = await import('../src/utils.js');

beforeEach(() => resetMemoryStoreForTests());

const sched = (fetchedAt = Date.now(), gamesByDate = { '2026-04-01': [] }) => ({
  v: SCHEDULE_CACHE_VERSION,
  gamesByDate,
  fetchedAt
});

function ymdOffset(days) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return formatYMD(d);
}

test('write then read returns the schedule', async () => {
  await writeCachedSchedule(2026, 1, sched());
  assert.ok(await readCachedSchedule(2026, 1));
});

test('stored copy is independent of the in-memory object', async () => {
  const s = sched();
  await writeCachedSchedule(2026, 1, s);
  s.gamesByDate['2026-04-02'] = [];
  const read = await readCachedSchedule(2026, 1);
  assert.equal(read.gamesByDate['2026-04-02'], undefined);
});

test('expired entries are ignored unless stale reads are allowed', async () => {
  const year = new Date().getFullYear();
  await writeCachedSchedule(year - 1, 1, sched(Date.now() - getCacheTTLMs(year - 1) - 1000));
  assert.equal(await readCachedSchedule(year - 1, 1), null);
  assert.ok(await readCachedSchedule(year - 1, 1, { allowStale: true }), 'offline fallback can still use it');
});

test('older cache schema versions are rejected (re-fetch after shape changes)', async () => {
  await writeCachedSchedule(2026, 1, sched());
  const { storeSet } = await import('../src/store.js');
  await storeSet('sched_2026_1', { v: SCHEDULE_CACHE_VERSION - 1, gamesByDate: {}, fetchedAt: Date.now() });
  assert.equal(await readCachedSchedule(2026, 1, { allowStale: true }), null);
});

test('TTL: past seasons live longest, an in-progress current season re-pulls fully once a day', () => {
  const y = new Date().getFullYear();
  assert.ok(getCacheTTLMs(y - 1) > getCacheTTLMs(y + 1));
  assert.equal(getCacheTTLMs(y), 24 * 60 * 60 * 1000);
});

test('quota exceeded: evicts least-recently-used schedule first and keeps newer entries', async () => {
  const now = Date.now();
  await writeCachedSchedule(2026, 11, sched(now));
  await new Promise(r => setTimeout(r, 5));
  await writeCachedSchedule(2026, 12, sched(now));
  setMemoryQuotaForTests(2); // store is "full" at 2 entries
  await writeCachedSchedule(2026, 13, sched(now));
  assert.ok(await readCachedSchedule(2026, 13), 'new entry stored after eviction');
  assert.equal(await readCachedSchedule(2026, 11), null, 'least recently used evicted');
  assert.ok(await readCachedSchedule(2026, 12), 'newer entry preserved');
  assert.equal((await storeKeys()).length, 2);
});

test('isSeasonInProgress: true only while today is inside the schedule (with a small margin)', () => {
  assert.equal(isSeasonInProgress(sched(Date.now(), { [ymdOffset(-30)]: [], [ymdOffset(30)]: [] })), true);
  assert.equal(isSeasonInProgress(sched(Date.now(), { [ymdOffset(-90)]: [], [ymdOffset(-30)]: [] })), false);
  assert.equal(isSeasonInProgress(sched(Date.now(), { [ymdOffset(20)]: [], [ymdOffset(90)]: [] })), false);
  assert.equal(isSeasonInProgress(sched(Date.now(), {})), false);
});

test('needsWindowPatch: in-season caches older than the patch TTL get a window refresh', () => {
  const inSeason = { [ymdOffset(-10)]: [], [ymdOffset(10)]: [] };
  assert.equal(needsWindowPatch(sched(Date.now(), inSeason)), false);
  assert.equal(needsWindowPatch(sched(Date.now() - PATCH_TTL_MS - 1000, inSeason)), true);
  const patchedRecently = { ...sched(Date.now() - PATCH_TTL_MS - 1000, inSeason), patchedAt: Date.now() };
  assert.equal(needsWindowPatch(patchedRecently), false);
  const offSeason = { [ymdOffset(-200)]: [], [ymdOffset(-100)]: [] };
  assert.equal(needsWindowPatch(sched(Date.now() - 10 * PATCH_TTL_MS, offSeason)), false);
});

test('spliceScheduleRange replaces only the window and drops dates that vanished from it', () => {
  const base = {
    v: SCHEDULE_CACHE_VERSION,
    fetchedAt: 1,
    teams: { 1: { id: 1, name: 'Old' } },
    gamesByDate: {
      '2026-04-01': [{ pk: 1 }],
      '2026-04-02': [{ pk: 2 }],
      '2026-04-03': [{ pk: 3 }],
      '2026-04-10': [{ pk: 10 }]
    }
  };
  const fresh = {
    fetchedAt: 99,
    teams: { 1: { id: 1, name: 'New' }, 2: { id: 2, name: 'Added' } },
    gamesByDate: { '2026-04-02': [{ pk: 22 }], '2026-04-04': [{ pk: 4 }] }
  };
  const out = spliceScheduleRange(base, fresh, '2026-04-02', '2026-04-04');
  assert.deepEqual(Object.keys(out.gamesByDate).sort(), ['2026-04-01', '2026-04-02', '2026-04-04', '2026-04-10']);
  assert.equal(out.gamesByDate['2026-04-02'][0].pk, 22);
  assert.equal(out.fetchedAt, 1, 'full-season TTL clock unchanged');
  assert.equal(out.patchedAt, 99);
  assert.equal(out.teams[2].name, 'Added');
  assert.equal(base.gamesByDate['2026-04-03'][0].pk, 3, 'base not mutated');
});

test('purgeLegacyLocalStorageCache removes only old schedule keys', () => {
  const store = new Map([
    ['mlb_sched_map_v2_2026_1', '{}'],
    ['mlb_sched_map_v1_2025_11', '{}'],
    ['baseball_sched_theme', 'dark']
  ]);
  globalThis.localStorage = {
    getItem: k => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
    removeItem: k => store.delete(k),
    key: i => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    }
  };
  purgeLegacyLocalStorageCache();
  assert.deepEqual(Array.from(store.keys()), ['baseball_sched_theme']);
});
