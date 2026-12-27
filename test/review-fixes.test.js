import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeUrlState } from '../src/url.js';
import { fetchLevelSchedule, liveRefreshTick } from '../src/api.js';
import { LEVEL_BY_ID } from '../src/teams.js';
import { state } from '../src/state.js';
import { getTeamAccentColor, teamLogoUrl, sanitizeHexColor, isSafeHttpsUrl } from '../src/utils.js';
import { rollingWindowForSeason, ncaaSeasonBounds } from '../scripts/fetch-ncaa-d1.mjs';
import { getTodayYMD } from '../src/utils.js';

const ok = body => ({ ok: true, status: 200, json: async () => body });

test('decodeUrlState rejects calendar overflow dates and pre-2005 seasons', () => {
  assert.deepEqual(decodeUrlState('?date=2026-02-31'), {});
  assert.deepEqual(decodeUrlState('?date=2026-13-01'), {});
  assert.deepEqual(decodeUrlState('?date=2004-07-04'), {});
  const okDate = decodeUrlState('?date=2026-02-28');
  assert.equal(okDate.date, '2026-02-28');
  assert.equal(okDate.season, 2026);
});

test('NCAA rolling window clamps to the target season and skips non-overlapping dates', () => {
  assert.deepEqual(ncaaSeasonBounds(2026), { startYMD: '2026-02-13', endYMD: '2026-06-25' });

  const midSeason = rollingWindowForSeason(2026, new Date(2026, 3, 10, 12));
  assert.deepEqual(midSeason, { startYMD: '2026-04-09', endYMD: '2026-04-24' });

  const seasonOpen = rollingWindowForSeason(2026, new Date(2026, 1, 13, 12));
  assert.equal(seasonOpen.startYMD, '2026-02-13');
  assert.equal(seasonOpen.endYMD, '2026-02-27');

  const seasonClose = rollingWindowForSeason(2026, new Date(2026, 5, 25, 12));
  assert.equal(seasonClose.startYMD, '2026-06-24');
  assert.equal(seasonClose.endYMD, '2026-06-25');

  assert.equal(rollingWindowForSeason(2026, new Date(2026, 11, 27, 12)), null);
  assert.equal(rollingWindowForSeason(2026, new Date(2027, 1, 20, 12)), null);
  assert.equal(rollingWindowForSeason(2027, new Date(2027, 1, 20, 12)).startYMD, '2027-02-19');
});

test('liveRefreshTick force ignores a missing date, playback, and historical days', async () => {
  const prevHidden = globalThis.document;
  globalThis.document = { hidden: false };
  let calls = 0;
  const prevFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    calls++;
    return ok({ dates: [] });
  };
  const prevDate = state.selectedDate;
  const prevPlaying = state.isPlaying;
  const prevSeason = state.season;
  try {
    state.selectedDate = null;
    await liveRefreshTick({ force: true });
    assert.equal(calls, 0);

    state.selectedDate = getTodayYMD();
    state.isPlaying = true;
    await liveRefreshTick({ force: true });
    assert.equal(calls, 0);

    state.isPlaying = false;
    state.season = 2015;
    state.selectedDate = '2015-07-04';
    await liveRefreshTick({ force: true });
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = prevFetch;
    globalThis.document = prevHidden;
    state.selectedDate = prevDate;
    state.isPlaying = prevPlaying;
    state.season = prevSeason;
  }
});

test('forceRefresh does not let an older in-flight fetch overwrite newer cache', async () => {
  const testId = 998;
  LEVEL_BY_ID.set(testId, {
    id: testId,
    code: 'D1',
    label: 'NCAA D1',
    source: { type: 'static-json', dataKey: 'ncaa_d1' }
  });

  let resolveFirst;
  let resolveSecond;
  let n = 0;
  const prevFetch = globalThis.fetch;
  globalThis.fetch = () => {
    n++;
    if (n === 1) {
      return new Promise(resolve => {
        resolveFirst = () =>
          resolve(ok({ gamesByDate: { '2026-04-01': [{ pk: 1 }] }, teams: { 1: { id: 1, name: 'Old' } }, homeVenues: {} }));
      });
    }
    return new Promise(resolve => {
      resolveSecond = () =>
        resolve(ok({ gamesByDate: { '2026-04-02': [{ pk: 2 }] }, teams: { 2: { id: 2, name: 'New' } }, homeVenues: {} }));
    });
  };

  try {
    state.levelCache.delete(`2026_${testId}`);
    state.pendingFetches.delete(`2026_${testId}`);
    const first = fetchLevelSchedule(2026, testId, { forceRefresh: true });
    await Promise.resolve();
    const second = fetchLevelSchedule(2026, testId, { forceRefresh: true });
    await Promise.resolve();
    resolveSecond();
    const newer = await second;
    resolveFirst();
    await first;
    assert.equal(newer.teams[2].name, 'New');
    assert.equal(state.levelCache.get(`2026_${testId}`).teams[2].name, 'New');
    assert.equal(state.pendingFetches.has(`2026_${testId}`), false);
  } finally {
    globalThis.fetch = prevFetch;
    LEVEL_BY_ID.delete(testId);
    state.levelCache.delete(`2026_${testId}`);
    state.pendingFetches.delete(`2026_${testId}`);
  }
});

test('team colors and logo URLs reject unsafe values', () => {
  assert.equal(sanitizeHexColor('#abc'), '#abc');
  assert.equal(sanitizeHexColor('#aabbcc'), '#aabbcc');
  assert.equal(sanitizeHexColor('red; background:url(x)'), '#52525b');
  assert.equal(getTeamAccentColor(999999, null, 'javascript:alert(1)'), '#52525b');
  assert.equal(isSafeHttpsUrl('https://a.espncdn.com/logo.png'), true);
  assert.equal(isSafeHttpsUrl('http://evil.example/logo.png'), false);
  assert.equal(isSafeHttpsUrl('javascript:alert(1)'), false);
  assert.match(teamLogoUrl(147, 1, 'javascript:alert(1)'), /^https:\/\/www\.mlbstatic\.com\//);
  assert.equal(teamLogoUrl(1, 22, 'https://a.espncdn.com/i/teamlogos/ncaa/500/1.png'), 'https://a.espncdn.com/i/teamlogos/ncaa/500/1.png');
});
