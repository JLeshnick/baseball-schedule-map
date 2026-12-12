import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeUrlState, encodeUrlState, applyUrlState } from '../src/url.js';
import { state } from '../src/state.js';

test('default state encodes to just season and date', () => {
  const qs = encodeUrlState({ season: 2026, date: '2026-07-04', levels: new Set([1]) });
  assert.equal(qs, 'season=2026&date=2026-07-04');
});

test('round-trips season, date, and non-default levels cleanly', () => {
  const qs = encodeUrlState({
    season: 2025,
    date: '2025-06-01',
    levels: new Set([11, 1, 12])
  });
  assert.equal(decodeURIComponent(qs), 'season=2025&date=2025-06-01&levels=1,11,12');
  const d = decodeUrlState(qs);
  assert.equal(d.season, 2025);
  assert.equal(d.date, '2025-06-01');
  assert.deepEqual(d.levels, [1, 11, 12]);
});

test('malformed, unknown, or legacy verbose params are dropped', () => {
  const d = decodeUrlState(
    '?season=abc&date=2026-13-45&levels=1,999,x&orgs=147&milb=552:1&venue=v-1&map=40,-74,5&full=1'
  );
  assert.equal(d.season, undefined);
  assert.equal(d.date, undefined);
  assert.deepEqual(d.levels, [1]);
  assert.equal(Object.keys(d).length, 1);
});

test('applyUrlState resets omitted levels back to MLB default on popstate', () => {
  applyUrlState('?season=2025&date=2025-07-04&levels=1,11');
  assert.equal(state.season, 2025);
  assert.equal(state.pendingUrlDate, '2025-07-04');
  assert.deepEqual(Array.from(state.enabledLevels), [1, 11]);

  applyUrlState('?season=2026');
  assert.equal(state.season, 2026);
  assert.equal(state.pendingUrlDate, null);
  assert.deepEqual(Array.from(state.enabledLevels), [1]);
});
