import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { state } from '../src/state.js';
import { MLB_TEAMS } from '../src/teams.js';
import {
  isPostponedOrCancelled, isSuspendedGame, isDelayedGame, isLiveGame, isFinalGame,
  isGameMatchingFilter, isTeamSelected, isDayGame, detectDayPhase, gameTypeLabel, isRemoteInternationalCoords
} from '../src/schedule.js';
import { buildRouteLatLngs } from '../src/markers.js';
import { resolveCoordinates } from '../src/api.js';
import { computeSpecialDates } from '../src/scrubber.js';
import { teamKey } from '../src/utils.js';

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

test('suspended and delayed detection + live exclusion', () => {
  assert.ok(isSuspendedGame(g({ sc: 'UR' })));
  assert.ok(isSuspendedGame(g({ sc: 'X', dst: 'Suspended: Rain' })));
  assert.ok(!isLiveGame(g({ abs: 'Live', sc: 'UR' })));
  assert.ok(isDelayedGame(g({ sc: 'IR' })));
  assert.ok(isDelayedGame(g({ sc: 'X', dst: 'Delayed: Rain' })));
});

test('buildRouteLatLngs produces curved arcs, splits trans-Pacific routes at +/-180, and keeps domestic routes single', () => {
  const domestic = buildRouteLatLngs({ lat: 41.88, lng: -87.63 }, { lat: 40.83, lng: -73.93 });
  assert.equal(domestic.length, 1);
  assert.ok(domestic[0].length > 2, 'domestic route is a curved arc with intermediate points');

  const tokyoToLA = buildRouteLatLngs({ lat: 35.7056, lng: 139.7519 }, { lat: 34.0739, lng: -118.24 });
  assert.equal(tokyoToLA.length, 2);
  assert.equal(tokyoToLA[0].at(-1)[1], 180);
  assert.equal(tokyoToLA[1][0][1], -180);

  const laToTokyo = buildRouteLatLngs({ lat: 34.0739, lng: -118.24 }, { lat: 35.7056, lng: 139.7519 });
  assert.equal(laToTokyo.length, 2);
  assert.equal(laToTokyo[0].at(-1)[1], -180);
  assert.equal(laToTokyo[1][0][1], 180);
});

test('resolveCoordinates includes Santo Domingo and Monterrey international venues', () => {
  const dr = resolveCoordinates({ id: 1, name: 'Estadio Quisqueya Juan Marichal' }, 1, 1, new Map());
  assert.ok(dr && dr.country === 'Dominican Republic');
  const mx = resolveCoordinates({ id: 2, name: 'Estadio Mobil Super' }, 1, 1, new Map());
  assert.ok(mx && mx.country === 'Mexico');
});

test('computeSpecialDates includes milestones & holidays without "Busiest day"', () => {
  const prevFull = state.includeFullCalendar;
  state.includeFullCalendar = true;
  state.season = 2026;
  state.enabledLevels = new Set([1]);
  state.levelCache.set('2026_1', {
    gamesByDate: {
      '2026-03-26': Array.from({ length: 10 }, () => g()),
      '2026-07-04': Array.from({ length: 15 }, () => g()),
      '2026-07-14': [g({ gt: 'A' })],
      '2026-10-01': [g({ gt: 'F' })],
      '2026-10-24': [g({ gt: 'W' })]
    }
  });
  const dates = ['2026-03-26', '2026-07-04', '2026-07-14', '2026-10-01', '2026-10-24'];
  const special = computeSpecialDates(dates);
  state.includeFullCalendar = prevFull;
  assert.equal(special.get('2026-03-26')?.label, 'Opening Day');
  assert.equal(special.get('2026-07-04')?.label, 'Independence Day');
  assert.equal(special.get('2026-07-14')?.label, 'All-Star Game');
  assert.equal(special.get('2026-10-01')?.label, 'Postseason starts');
  assert.equal(special.get('2026-10-24')?.label, 'World Series Game 1');
  for (const info of special.values()) {
    assert.ok(!info.label.includes('Busiest day'));
  }
});

test('isDayGame prefers MLB Stats API dayNight over viewer local timezone', () => {
  assert.equal(isDayGame(g({ dn: 'night', dt: '2026-07-04T17:10:00Z' })), false);
  assert.equal(isDayGame(g({ dn: 'day', dt: '2026-07-04T23:10:00Z' })), true);
});

test('composite teamKey isolates non-MLB overrides from MLB team IDs', () => {
  state.selectedOrgs = new Set([147]); // Yankees selected
  state.milbOverrides.set(teamKey(23, 147), false); // External league team with ID 147 deselected
  assert.equal(isTeamSelected(147, 1, 147), true);
  assert.equal(isTeamSelected(147, 23, null), false);
});

test('sidebar width clamps to 300–560px and never more than half the window', async () => {
  const { clampSidebarWidth, SIDEBAR_WIDTH_DEFAULT } = await import('../src/sidebar.js');
  assert.equal(clampSidebarWidth(200, 1600), 300);
  assert.equal(clampSidebarWidth(420, 1600), 420);
  assert.equal(clampSidebarWidth(900, 1600), 560);
  assert.equal(clampSidebarWidth(500, 900), 450, 'half of a 900px window');
  assert.equal(clampSidebarWidth('garbage', 1600), SIDEBAR_WIDTH_DEFAULT);
});

test('smooth zoom: marker scale and pin-spreading interpolate between zoom levels (no steps)', async () => {
  const { zoomScaleBoost } = await import('../src/map.js');
  const { deoverlapParamsForZoom } = await import('../src/markers.js');
  // Same anchor values as the old stepped table at integer zooms
  assert.equal(zoomScaleBoost(4), 1.0);
  assert.equal(zoomScaleBoost(6), 1.22);
  assert.equal(zoomScaleBoost(12), 1.62);
  // Halfway between z5 (1.1) and z6 (1.22)
  assert.ok(Math.abs(zoomScaleBoost(5.5) - 1.16) < 1e-9);
  // Monotonic and continuous: small zoom change -> small scale change
  for (let z = 3; z < 10; z += 0.05) {
    assert.ok(zoomScaleBoost(z + 0.05) >= zoomScaleBoost(z));
    assert.ok(zoomScaleBoost(z + 0.05) - zoomScaleBoost(z) < 0.01);
  }
  assert.deepEqual(deoverlapParamsForZoom(3), { boxScale: 0.28, pad: 2, maxDisp: 20 });
  assert.deepEqual(deoverlapParamsForZoom(8), { boxScale: 1.0, pad: 6, maxDisp: 120 });
  const mid = deoverlapParamsForZoom(6.5);
  assert.ok(mid.boxScale > 0.56 && mid.boxScale < 1.0);
});

test('smooth wheel zoom: delta normalization, per-event cap, and frame-rate independent easing', async () => {
  const { wheelDeltaPx, wheelZoomStep, easeZoom } = await import('../src/smoothzoom.js');
  assert.equal(wheelDeltaPx(3, 1), 99, 'lines -> px');
  assert.equal(wheelDeltaPx(1, 2, 800), 800, 'pages -> px');
  assert.ok(wheelZoomStep(-100) > 0, 'scroll up zooms in');
  assert.ok(wheelZoomStep(100) < 0);
  assert.equal(wheelZoomStep(-100000), 1, 'one event never jumps more than a level');
  assert.ok(Math.abs(wheelZoomStep(-10, { pinch: true })) > Math.abs(wheelZoomStep(-10)), 'pinch is more sensitive');
  // Converges, never overshoots, and two half-frames ~= one full frame
  let z = 4;
  for (let i = 0; i < 200; i++) z = easeZoom(z, 6, 16.7);
  assert.equal(z, 6);
  const one = easeZoom(4, 6, 33.4);
  const two = easeZoom(easeZoom(4, 6, 16.7), 6, 16.7);
  assert.ok(Math.abs(one - two) < 1e-9);
  assert.ok(easeZoom(4, 6, 16.7) > 4 && easeZoom(4, 6, 16.7) < 6);
});
