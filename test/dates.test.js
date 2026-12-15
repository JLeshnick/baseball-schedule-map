import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseYMD, formatYMD, buildDateRange, formatLocalFirstPitch, getTeamHomepageUrl, venueTimeZone, getBallparkLocalHour } from '../src/utils.js';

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

test('formatLocalFirstPitch: shows ballpark-local time regardless of viewer zone', () => {
  // 23:10Z on Jul 4 = 7:10 PM EDT at Fenway, 4:10 PM PDT in Seattle
  const at = tz => ({ dt: '2026-07-04T23:10:00Z', tba: false, venue: { tz } });
  assert.match(formatLocalFirstPitch(at('America/New_York')), /7:10\s?PM/);
  assert.match(formatLocalFirstPitch(at('America/Los_Angeles')), /4:10\s?PM/);
  assert.match(formatLocalFirstPitch(at('America/Chicago')), /6:10\s?PM/);
  // Zone label present by default, omitted on request (calendar cells)
  assert.match(formatLocalFirstPitch(at('America/New_York')), /[A-Z]{2,5}|GMT/);
  assert.doesNotMatch(formatLocalFirstPitch(at('America/New_York'), { showZone: false }), /EDT|GMT/);
  // TBD and placeholder still apply to game objects
  assert.equal(formatLocalFirstPitch({ ...at('America/New_York'), tba: true }), 'Time TBD');
  assert.equal(formatLocalFirstPitch({ dt: '2026-07-04T23:33:00Z', venue: { tz: 'America/New_York' } }), 'Time TBD');
  // Unknown zone id falls back without throwing
  assert.match(formatLocalFirstPitch(at('Not/AZone')), /\d/);
});

test('venueTimeZone: API zone wins; state fallback handles split-zone states by longitude', () => {
  assert.equal(venueTimeZone({ tz: 'America/Phoenix', state: 'NY' }), 'America/Phoenix');
  assert.equal(venueTimeZone({ state: 'MA', country: 'USA' }), 'America/New_York');
  assert.equal(venueTimeZone({ state: 'ON', country: 'Canada' }), 'America/Toronto');
  assert.equal(venueTimeZone({ state: '', country: 'Mexico' }), '');
  // Tennessee: Nashville Central, Chattanooga & Knoxville Eastern
  assert.equal(venueTimeZone({ state: 'TN', lat: 36.16, lng: -86.78 }), 'America/Chicago');
  assert.equal(venueTimeZone({ state: 'TN', lat: 35.05, lng: -85.32 }), 'America/New_York');
  assert.equal(venueTimeZone({ state: 'TN', lat: 35.95, lng: -83.94 }), 'America/New_York');
  // Kentucky: Bowling Green Central, Louisville Eastern; Florida panhandle Central
  assert.equal(venueTimeZone({ state: 'KY', lat: 36.98, lng: -86.46 }), 'America/Chicago');
  assert.equal(venueTimeZone({ state: 'KY', lat: 38.21, lng: -85.75 }), 'America/New_York');
  assert.equal(venueTimeZone({ state: 'FL', lat: 30.42, lng: -87.22 }), 'America/Chicago');
  assert.equal(venueTimeZone({ state: 'FL', lat: 30.44, lng: -84.3 }), 'America/New_York');
});

test('getBallparkLocalHour drives the Day/Night fallback in the ballpark zone', () => {
  const g = tz => ({ dt: '2026-07-04T20:10:00Z', venue: { tz } });
  assert.equal(getBallparkLocalHour(g('America/New_York')), 16); // 4:10 PM ET -> day
  assert.equal(getBallparkLocalHour(g('America/Los_Angeles')), 13);
  assert.equal(getBallparkLocalHour({ dt: '2026-07-04T20:10:00Z', tba: true }), null);
});

test('every NCAA venue has a valid IANA time zone', () => {
  const venues = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '..', 'data/venues/ncaa_d1.json'), 'utf8'));
  for (const [id, v] of Object.entries(venues)) {
    assert.ok(v.tz, `${id} has tz`);
    assert.doesNotThrow(() => new Intl.DateTimeFormat('en-US', { timeZone: v.tz }), `${id} tz is valid`);
  }
});

test('getTeamHomepageUrl returns mlb.com slug for MLB and parent affiliate', () => {
  assert.equal(getTeamHomepageUrl(147, null), 'https://www.mlb.com/yankees');
  assert.equal(getTeamHomepageUrl(5000, 111), 'https://www.mlb.com/redsox');
  assert.equal(getTeamHomepageUrl(9999, null), '');
});
