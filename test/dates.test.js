import test from 'node:test';
import assert from 'node:assert/strict';
import { parseYMD, formatYMD, buildDateRange, formatLocalFirstPitch, getTeamHomepageUrl } from '../src/utils.js';

test('parseYMD/formatYMD round-trip, immune to timezone (noon anchor)', () => {
  for (const ymd of ['2026-03-25', '2026-11-01', '2026-03-08', '2024-02-29']) {
    assert.equal(formatYMD(parseYMD(ymd)), ymd);
  }
});

test('buildDateRange is inclusive and crosses DST boundaries without skipping days', () => {
  const r = buildDateRange('2026-03-06', '2026-03-10');
  assert.deepEqual(r, ['2026-03-06', '2026-03-07', '2026-03-08', '2026-03-09', '2026-03-10']);
  const fall = buildDateRange('2026-10-31', '2026-11-02');
  assert.deepEqual(fall, ['2026-10-31', '2026-11-01', '2026-11-02']);
});

test('buildDateRange of a single day and of a reversed range', () => {
  assert.deepEqual(buildDateRange('2026-07-04', '2026-07-04'), ['2026-07-04']);
  assert.deepEqual(buildDateRange('2026-07-05', '2026-07-04'), []);
});

test('formatLocalFirstPitch: TBD flag, bad input, and MLB :33 placeholder', () => {
  assert.equal(formatLocalFirstPitch('2026-07-04T18:10:00Z', true), 'Time TBD');
  assert.equal(formatLocalFirstPitch('', false), 'Time TBD');
  assert.equal(formatLocalFirstPitch('not a date', false), 'Time TBD');
  assert.equal(formatLocalFirstPitch('2026-07-04T00:33:00Z', false), 'Time TBD');
  assert.match(formatLocalFirstPitch('2026-07-04T18:10:00Z', false), /\d/);
});

test('getTeamHomepageUrl returns mlb.com slug for MLB and parent affiliate', () => {
  assert.equal(getTeamHomepageUrl(147, null), 'https://www.mlb.com/yankees');
  assert.equal(getTeamHomepageUrl(5000, 111), 'https://www.mlb.com/redsox');
  assert.equal(getTeamHomepageUrl(9999, null), '');
});
