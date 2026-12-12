import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeUrlState, encodeUrlState, applyUrlState } from '../src/url.js';
import { state } from '../src/state.js';
import { MLB_TEAMS } from '../src/teams.js';

const ALL = MLB_TEAMS.map(t => t.id);

test('default state encodes to just season/date', () => {
  const qs = encodeUrlState({ season: 2026, date: '2026-07-04', levels: new Set([1]), orgs: new Set(ALL) });
  assert.equal(qs, 'season=2026&date=2026-07-04');
});

test('round-trips every option', () => {
  const snap = {
    season: 2025,
    date: '2025-06-01',
    levels: new Set([11, 1, 12]),
    orgs: new Set([147, 121]),
    team: '1_147',
    milb: new Map([[552, true], [444, false]]),
    venue: 'v-2394-42.339--83.049',
    full: true,
    travel: true,
    offday: true,
    dim: true,
    map: { lat: 40.1234, lng: -75.5, zoom: 6.5 }
  };
  const d = decodeUrlState(encodeUrlState(snap));
  assert.equal(d.season, 2025);
  assert.equal(d.date, '2025-06-01');
  assert.deepEqual(d.levels, [1, 11, 12]);
  assert.deepEqual(d.orgs.sort((a, b) => a - b), [121, 147]);
  assert.equal(d.team, '1_147');
  assert.deepEqual(d.milb, [[444, false], [552, true]]);
  assert.equal(d.venue, 'v-2394-42.339--83.049');
  assert.deepEqual([d.full, d.travel, d.offday, d.dim], [true, true, true, true]);
  assert.deepEqual(d.map, { lat: 40.123, lng: -75.5, zoom: 6.5 });
});

test('an explicitly empty org selection survives (None selected)', () => {
  const qs = encodeUrlState({ season: 2026, levels: new Set([1]), orgs: new Set() });
  assert.deepEqual(decodeUrlState(qs).orgs, []);
});

test('malformed or hostile values are dropped, not trusted', () => {
  const d = decodeUrlState(
    '?season=abc&date=2026-13-45&levels=1,999,x&orgs=147,0,<script>&team=../../x&milb=bad:1,10:2&venue=<script>&map=95,0,3&full=yes'
  );
  assert.equal(d.season, undefined);
  assert.equal(d.date, undefined);
  assert.deepEqual(d.levels, [1]);
  assert.deepEqual(d.orgs, [147]);
  assert.equal(d.team, undefined);
  assert.equal(d.milb, undefined);
  assert.equal(d.venue, undefined);
  assert.equal(d.map, undefined);
  assert.equal(d.full, undefined);
});

test('zoom is clamped', () => {
  assert.equal(decodeUrlState('?map=10,10,99').map.zoom, 16);
  assert.equal(decodeUrlState('?map=10,10,-3').map.zoom, 2);
});

test('applyUrlState resets omitted URL flags back to defaults (popstate safety)', () => {
  applyUrlState('?season=2025&full=1&travel=1&offday=1&dim=1&dn=night&team=1_147&levels=1,11');
  assert.equal(state.includeFullCalendar, true);
  assert.equal(state.showTravelRoutes, true);
  assert.equal(state.dayNightFilter, 'night');
  assert.equal(state.fullSeasonRouteTeamKey, '1_147');

  applyUrlState('?season=2026');
  assert.equal(state.season, 2026);
  assert.equal(state.includeFullCalendar, false);
  assert.equal(state.showTravelRoutes, false);
  assert.equal(state.showOffDayTeams, false);
  assert.equal(state.dimUnselected, false);
  assert.equal(state.dayNightFilter, 'all');
  assert.equal(state.fullSeasonRouteTeamKey, '');
  assert.deepEqual(Array.from(state.enabledLevels), [1]);
});
