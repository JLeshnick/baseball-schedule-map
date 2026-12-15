import test from 'node:test';
import assert from 'node:assert/strict';
import { serializePrefs, deserializePrefs, applyPrefsToState, defaultFilterPrefs, filtersAreCustomized, PREFS_VERSION } from '../src/prefs.js';
import { findTeamGameDate, parseTeamKey } from '../src/myteam.js';
import { MLB_TEAMS } from '../src/teams.js';

function fakeState(overrides = {}) {
  return {
    enabledLevels: new Set([1]),
    selectedOrgs: new Set(MLB_TEAMS.map(t => t.id)),
    milbOverrides: new Map(),
    includeFullCalendar: false,
    dayNightFilter: 'all',
    showTravelRoutes: false,
    showOffDayTeams: false,
    dimUnselected: false,
    myTeamKey: '',
    ...overrides
  };
}

test('prefs round-trip: filters and my team survive serialize -> JSON -> deserialize', () => {
  const s = fakeState({
    enabledLevels: new Set([1, 11, 22]),
    selectedOrgs: new Set([112, 147]),
    milbOverrides: new Map([['11_451', true], ['22_99', false]]),
    includeFullCalendar: true,
    dayNightFilter: 'night',
    showOffDayTeams: true,
    myTeamKey: '1_112'
  });
  const back = deserializePrefs(JSON.parse(JSON.stringify(serializePrefs(s))));
  const t = fakeState();
  applyPrefsToState(t, back);
  assert.deepEqual([...t.enabledLevels].sort((a, b) => a - b), [1, 11, 22]);
  assert.deepEqual([...t.selectedOrgs].sort(), [112, 147]);
  assert.deepEqual([...t.milbOverrides.entries()], [['11_451', true], ['22_99', false]]);
  assert.equal(t.includeFullCalendar, true);
  assert.equal(t.dayNightFilter, 'night');
  assert.equal(t.showOffDayTeams, true);
  assert.equal(t.myTeamKey, '1_112');
});

test('prefs validation: garbage, wrong version and unknown ids fall back safely', () => {
  assert.deepEqual(deserializePrefs(null).filters, defaultFilterPrefs());
  assert.deepEqual(deserializePrefs({ v: PREFS_VERSION + 1, filters: { enabledLevels: [11] } }).filters, defaultFilterPrefs());
  const p = deserializePrefs({
    v: PREFS_VERSION,
    filters: {
      enabledLevels: [999, 'x'],          // no valid level -> default [1]
      selectedOrgs: [112, 424242],        // unknown org dropped
      milbOverrides: [['11_5', true], ['bad', true], ['11_6', 'yes']],
      dayNightFilter: 'dusk',
      dimUnselected: 'true'
    },
    myTeam: '<script>'
  });
  assert.deepEqual(p.filters.enabledLevels, [1]);
  assert.deepEqual(p.filters.selectedOrgs, [112]);
  assert.deepEqual(p.filters.milbOverrides, [['11_5', true]]);
  assert.equal(p.filters.dayNightFilter, 'all');
  assert.equal(p.filters.dimUnselected, false);
  assert.equal(p.myTeam, '');
  assert.equal(deserializePrefs({ v: PREFS_VERSION, myTeam: '777_1' }).myTeam, '', 'unknown league');
});

test('filtersAreCustomized only flags real changes', () => {
  assert.equal(filtersAreCustomized(fakeState()), false);
  assert.equal(filtersAreCustomized(fakeState({ myTeamKey: '1_112' })), false, 'starring a team is not a filter');
  assert.equal(filtersAreCustomized(fakeState({ enabledLevels: new Set([1, 11]) })), true);
  assert.equal(filtersAreCustomized(fakeState({ dayNightFilter: 'day' })), true);
});

test('findTeamGameDate: next game on/after a day, skipping postponements; falls back to last game', () => {
  const g = (home, away, extra = {}) => ({ gt: 'R', sc: 'F', dst: 'Final', home: { id: home }, away: { id: away }, ...extra });
  const byDate = {
    '2026-04-01': [g(1, 2)],
    '2026-04-03': [g(3, 1, { sc: 'DR', dst: 'Postponed' })],
    '2026-04-05': [g(4, 5)],
    '2026-04-07': [g(1, 6)],
    '2026-04-09': [g(7, 1, { gt: 'S' })]
  };
  assert.equal(findTeamGameDate(byDate, 1, '2026-04-01'), '2026-04-01', 'plays today');
  assert.equal(findTeamGameDate(byDate, 1, '2026-04-02'), '2026-04-07', 'skips PPD');
  assert.equal(findTeamGameDate(byDate, 1, '2026-04-08'), '2026-04-07', 'season over -> last game');
  assert.equal(findTeamGameDate(byDate, 1, '2026-04-08', { includeAllTypes: true }), '2026-04-09');
  assert.equal(findTeamGameDate(byDate, 99, '2026-04-01'), null);
  assert.deepEqual(parseTeamKey('11_451'), { sportId: 11, teamId: 451 });
  assert.equal(parseTeamKey('nope'), null);
});
