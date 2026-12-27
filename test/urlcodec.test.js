import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeUrlState, encodeUrlState, applyUrlState } from '../src/url.js';
import { state } from '../src/state.js';

test('encodes to just date=YYYY-MM-DD or empty root URL', () => {
  assert.equal(encodeUrlState({ date: '2026-07-04' }), 'date=2026-07-04');
  assert.equal(encodeUrlState({}), '');
  assert.equal(encodeUrlState({ date: null }), '');
});

test('decodeUrlState extracts date and infers season from year', () => {
  const d = decodeUrlState('?date=2025-06-01');
  assert.equal(d.date, '2025-06-01');
  assert.equal(d.season, 2025);
});

test('malformed, unknown, or legacy verbose params are ignored', () => {
  const d = decodeUrlState(
    '?season=2025&date=2026-13-45&levels=1,23&orgs=147&milb=552:1&venue=v-1&map=40,-74,5&full=1'
  );
  assert.deepEqual(d, {});
  assert.deepEqual(decodeUrlState('?date=2026-02-31'), {});
});

test('applyUrlState resets date on popstate back to root', () => {
  applyUrlState('?date=2025-07-04');
  assert.equal(state.season, 2025);
  assert.equal(state.pendingUrlDate, '2025-07-04');

  applyUrlState('');
  assert.equal(state.pendingUrlDate, null);
});
