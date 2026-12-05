import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { state } from '../src/state.js';
import { MLB_TEAMS } from '../src/teams.js';
import {
  isPostponedOrCancelled, isLiveGame, isFinalGame, isGameMatchingFilter, isTeamSelected,
  detectDayPhase, gameTypeLabel, isRemoteInternationalCoords
} from '../src/schedule.js';

const g = (o = {}) => ({
  sp: 1, gt: 'R', abs: 'Preview', sc: 'S', dst: 'Scheduled',
  away: { id: 145, parentOrgId: 145 }, home: { id: 116, parentOrgId: 116 }, ...o
});

beforeEach(() => {
  state.selectedOrgs = new Set(MLB_TEAMS.map(t => t.id));
  state.milbOverrides = new Map();
  state.fullSeasonRouteTeamKey = '';
  state.levelCache = new Map();
});

test('postponed / cancelled detection by code and text', () => {
  assert.ok(isPostponedOrCancelled(g({ sc: 'DR' })));
  assert.ok(isPostponedOrCancelled(g({ sc: 'X', dst: 'Cancelled' })));
  assert.ok(isPostponedOrCancelled(g({ sc: 'X', dst: 'Canceled' })));
  assert.ok(!isPostponedOrCancelled(g()));
});

test('live and final exclude postponed games', () => {
  assert.ok(isLiveGame(g({ abs: 'Live' })));
  assert.ok(!isLiveGame(g({ abs: 'Live', sc: 'DR' })));
  assert.ok(isFinalGame(g({ abs: 'Final', sc: 'F' })));
  assert.ok(!isFinalGame(g({ abs: 'Final', dst: 'Postponed' })));
});

test('filter: everything passes with all orgs selected', () => {
  assert.ok(isGameMatchingFilter(g()));
});

test('filter: only selected orgs (either side) pass', () => {
  state.selectedOrgs = new Set([116]);
  assert.ok(isGameMatchingFilter(g()));
  state.selectedOrgs = new Set([147]);
  assert.ok(!isGameMatchingFilter(g()));
});

test('filter: single-team route focus overrides everything else', () => {
  state.fullSeasonRouteTeamKey = '1_145';
  assert.ok(isGameMatchingFilter(g()));
  state.fullSeasonRouteTeamKey = '1_147';
  assert.ok(!isGameMatchingFilter(g()));
});

test('MiLB club follows parent org unless overridden', () => {
  state.selectedOrgs = new Set([116]);
  assert.ok(isTeamSelected(5000, 11, 116));
  assert.ok(!isTeamSelected(5000, 11, 147));
  state.milbOverrides.set(5000, false);
  assert.ok(!isTeamSelected(5000, 11, 116));
});

test('day phase and game type labels', () => {
  assert.equal(detectDayPhase('2026-07-14', [g({ gt: 'A' })]).label, 'All-Star Game');
  assert.equal(detectDayPhase('2026-10-10', [g({ gt: 'D' })]).label, 'Postseason');
  assert.equal(detectDayPhase('2026-04-01', [g()]).label, 'Regular season');
  assert.equal(detectDayPhase('2026-03-01', [g({ gt: 'S' })]).label, 'Spring training');
  assert.equal(detectDayPhase('2026-04-01', []).label, 'Off day');
  assert.equal(gameTypeLabel('W'), 'World Series');
});

test('remote / international coordinate check', () => {
  assert.ok(isRemoteInternationalCoords(19.4, -99.1)); // Mexico City
  assert.ok(!isRemoteInternationalCoords(41.88, -87.63)); // Chicago
});
