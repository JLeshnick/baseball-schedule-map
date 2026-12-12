import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchJsonWithRetry, fetchLevelSchedule, refreshScheduleDate } from '../src/api.js';
import { LEVEL_BY_ID, getLevelSource } from '../src/teams.js';
import { state } from '../src/state.js';

const ok = body => ({ ok: true, status: 200, json: async () => body });
const fail = status => ({ ok: false, status, json: async () => ({}) });

function stubFetch(responses) {
  let i = 0;
  globalThis.fetch = async () => {
    const r = responses[Math.min(i++, responses.length - 1)];
    if (r instanceof Error) throw r;
    return r;
  };
  return () => i;
}

test('returns JSON on first success', async () => {
  const calls = stubFetch([ok({ a: 1 })]);
  assert.deepEqual(await fetchJsonWithRetry('x', { retries: 2 }), { a: 1 });
  assert.equal(calls(), 1);
});

test('retries 5xx then succeeds', async () => {
  const calls = stubFetch([fail(503), ok({ a: 2 })]);
  assert.deepEqual(await fetchJsonWithRetry('x', { retries: 2, baseDelayMs: 0 }), { a: 2 });
  assert.equal(calls(), 2);
});

test('retries network errors', async () => {
  const calls = stubFetch([new TypeError('Failed to fetch'), ok({ a: 3 })]);
  assert.deepEqual(await fetchJsonWithRetry('x', { retries: 1, baseDelayMs: 0 }), { a: 3 });
  assert.equal(calls(), 2);
});

test('does not retry permanent 4xx', async () => {
  const calls = stubFetch([fail(404), ok({})]);
  await assert.rejects(fetchJsonWithRetry('x', { retries: 3, baseDelayMs: 0 }), /HTTP 404/);
  assert.equal(calls(), 1);
});

test('gives up after the retry budget', async () => {
  const calls = stubFetch([fail(500)]);
  await assert.rejects(fetchJsonWithRetry('x', { retries: 1, baseDelayMs: 0 }), /HTTP 500/);
  assert.equal(calls(), 2);
});

test('static-json level source fetches ./data JSON and skips live polling', async () => {
  const testId = 999;
  LEVEL_BY_ID.set(testId, {
    id: testId,
    code: 'D1',
    label: 'NCAA D1',
    source: { type: 'static-json', dataKey: 'ncaa_d1' }
  });
  try {
    const src = getLevelSource(testId);
    assert.equal(src.type, 'static-json');
    assert.equal(src.supportsLivePolling, false);
    assert.equal(src.supportsDetailHydration, false);
    assert.equal(src.useLocalStorageCache, false);

    let fetchedUrl = '';
    globalThis.fetch = async url => {
      fetchedUrl = url;
      return ok({ gamesByDate: { '2026-04-01': [] }, teams: { 10: { id: 10, name: 'Test U' } }, homeVenues: {} });
    };
    state.levelCache.delete(`2026_${testId}`);
    const sched = await fetchLevelSchedule(2026, testId, { forceRefresh: true });
    assert.equal(fetchedUrl, './data/2026_ncaa_d1.json');
    assert.equal(sched.teams[10].name, 'Test U');
    assert.equal(await refreshScheduleDate(2026, testId, '2026-04-01'), null);

    // Missing season (e.g. 2027) 404 resolves cleanly to an empty schedule instead of throwing
    globalThis.fetch = async () => fail(404);
    state.levelCache.delete(`2027_${testId}`);
    const empty = await fetchLevelSchedule(2027, testId, { forceRefresh: true });
    assert.deepEqual(empty.gamesByDate, {});
    assert.deepEqual(empty.teams, {});
  } finally {
    LEVEL_BY_ID.delete(testId);
    state.levelCache.delete(`2026_${testId}`);
    state.levelCache.delete(`2027_${testId}`);
  }
});
