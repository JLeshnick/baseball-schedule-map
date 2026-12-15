import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { normalizeSchedulePayload, resolveCoordinates, SCHEDULE_CACHE_VERSION } from '../src/api.js';
import { game, payload } from './fixtures.js';

test('normalizes a basic MLB game', async () => {
  const out = await normalizeSchedulePayload(2026, 1, payload(['2026-04-01', [game()]]));
  const g = out.gamesByDate['2026-04-01'][0];
  assert.equal(g.home.abbr, 'DET');
  assert.equal(g.away.id, 145);
  assert.equal(g.venue.lat, 42.339);
  assert.equal(g.abs, 'Preview');
  assert.equal(g.away.score, null);
  assert.equal(g.dh, '');
  assert.equal(out.v, SCHEDULE_CACHE_VERSION);
});

test('keeps scores, winners and records for finished games', async () => {
  const final = game({
    status: { abstractGameState: 'Final', statusCode: 'F', detailedState: 'Final' },
    teams: {
      away: { team: { id: 145, name: 'Chicago White Sox' }, score: 2, isWinner: false, leagueRecord: { wins: 1, losses: 3 } },
      home: { team: { id: 116, name: 'Detroit Tigers' }, score: 5, isWinner: true, leagueRecord: { wins: 3, losses: 1 } }
    }
  });
  const out = await normalizeSchedulePayload(2026, 1, payload(['2026-04-01', [final]]));
  const g = out.gamesByDate['2026-04-01'][0];
  assert.deepEqual([g.away.score, g.home.score, g.home.win, g.away.win], [2, 5, true, false]);
  assert.equal(g.home.rec, '3-1');
});

test('doubleheaders keep their game numbers', async () => {
  const g1 = game({ gamePk: 1, doubleHeader: 'Y', gameNumber: 1 });
  const g2 = game({ gamePk: 2, doubleHeader: 'Y', gameNumber: 2 });
  const out = await normalizeSchedulePayload(2026, 1, payload(['2026-04-01', [g1, g2]]));
  const list = out.gamesByDate['2026-04-01'];
  assert.deepEqual(list.map(g => g.gnum), [1, 2]);
  assert.deepEqual(list.map(g => g.dh), ['Y', 'Y']);
});

test('keeps postponement details', async () => {
  const ppd = game({
    status: { abstractGameState: 'Final', statusCode: 'DR', detailedState: 'Postponed', reason: 'Rain' },
    rescheduleDate: '2026-04-02T00:00:00Z'
  });
  const out = await normalizeSchedulePayload(2026, 1, payload(['2026-04-01', [ppd]]));
  const g = out.gamesByDate['2026-04-01'][0];
  assert.equal(g.reason, 'Rain');
  assert.equal(g.rescheduleDate, '2026-04-02T00:00:00Z');
});

test('MLB: falls back to the hard-coded park when the venue has no coordinates', async () => {
  const g = game({ venue: { id: 2394, name: 'Comerica Park' } });
  const out = await normalizeSchedulePayload(2026, 1, payload(['2026-04-01', [g]]));
  const v = out.gamesByDate['2026-04-01'][0].venue;
  assert.ok(Math.abs(v.lat - 42.339) < 0.1, 'uses Comerica fallback coords');
});

test('drops games that cannot be placed on the map', async () => {
  globalThis.fetch = async () => { throw new TypeError('offline'); }; // venue-coordinate lookup fails fast
  const g = game({ venue: { id: 99999, name: 'Mystery Field' } });
  const out = await normalizeSchedulePayload(2026, 11, payload(['2026-04-01', [g]]));
  assert.equal(out.gamesByDate['2026-04-01'], undefined);
});

test('every MLB franchise gets a home venue, even with no games', async () => {
  const out = await normalizeSchedulePayload(2026, 1, payload());
  assert.equal(Object.keys(out.homeVenues).length, 30);
});

test('home venue is the most-played regular-season park (not a one-off neutral site)', async () => {
  const neutral = game({ gamePk: 9, venue: { id: 7, name: 'Neutral', location: { defaultCoordinates: { latitude: 1, longitude: 2 } } } });
  const homeGames = [1, 2, 3].map(n => game({ gamePk: n }));
  const out = await normalizeSchedulePayload(2026, 1, payload(['2026-04-01', [neutral]], ['2026-04-02', homeGames]));
  assert.equal(out.homeVenues[116].id, 2394);
});

test('resolveCoordinates: special neutral-site dictionary wins over nothing', () => {
  const r = resolveCoordinates({ id: 1, name: 'Field of Dreams' }, 1, 11, new Map());
  assert.ok(r && Math.abs(r.lat - 42.4979) < 0.01);
});

test('preserves dayNight and series game metadata', async () => {
  const g = game({ dayNight: 'night', seriesGameNumber: 2, gamesInSeries: 3 });
  const out = await normalizeSchedulePayload(2026, 1, payload(['2026-04-01', [g]]));
  const norm = out.gamesByDate['2026-04-01'][0];
  assert.equal(norm.dn, 'night');
  assert.equal(norm.sgn, 2);
  assert.equal(norm.gis, 3);
});

test('resolveCoordinates matches accented LMB venues and AFL Tucson venue', () => {
  const merida = resolveCoordinates({ id: 2959, name: 'Parque de Beisbol Kukulcán' }, 1, 23, new Map());
  assert.ok(merida && merida.country === 'Mexico');
  const campeche = resolveCoordinates({ id: 2949, name: 'Estadio Cruz Azul Nelson Barrera Romellón' }, 1, 23, new Map());
  assert.ok(campeche && campeche.country === 'Mexico');
  const tucson = resolveCoordinates({ id: 2501, name: 'Kino Veterans Memorial Stadium' }, 1, 17, new Map());
  assert.ok(tucson && tucson.state === 'AZ');
});

test('NCAA D1 venue dictionary and generated 2026 schedule JSON have valid schema & coordinates', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const venues = JSON.parse(fs.readFileSync(path.join(root, 'data/venues/ncaa_d1.json'), 'utf8'));
  const venueEntries = Object.values(venues);
  assert.ok(venueEntries.length >= 250, 'D1 home ballparks cover (nearly) every home team');
  const SOURCES = new Set([undefined, 'wikipedia-stadium', 'wikipedia-campus', 'manual-osm', 'manual-osm-campus']);
  for (const [id, v] of Object.entries(venues)) {
    const hawaii = v.state === 'HI';
    assert.ok(typeof v.lat === 'number' && v.lat > 18 && v.lat < 55, `${id} lat`);
    assert.ok(typeof v.lng === 'number' && v.lng > (hawaii ? -161 : -130) && v.lng < -65, `${id} lng`);
    assert.ok(v.name && v.city && v.conf, `${id} name/city/conf`);
    assert.match(v.state, /^[A-Z]{2}$/, `${id} state is a 2-letter code`);
    assert.ok(SOURCES.has(v.src), `${id} has a known src tag`);
  }

  const schedPath = path.join(root, 'data/2026_ncaa_d1.json');
  assert.ok(fs.existsSync(schedPath), 'data/2026_ncaa_d1.json exists');
  const sched = JSON.parse(fs.readFileSync(schedPath, 'utf8'));
  assert.equal(sched.v, 2);
  assert.equal(sched.sportId, 22);
  const dates = Object.keys(sched.gamesByDate);
  assert.ok(dates.length > 50, 'populated D1 season dates');
  for (const d of dates) {
    assert.match(d, /^\d{4}-\d{2}-\d{2}$/);
    for (const g of sched.gamesByDate[d]) {
      assert.equal(g.sp, 22);
      assert.ok(typeof g.venue?.lat === 'number' && typeof g.venue?.lng === 'number');
      assert.ok(g.away?.id && g.home?.id);
      // Unknown-site neutral games must be flagged so the app lists them without a (misleading) pin
      if (g.venue.approx === 'neutral') assert.equal(g.neutral, true);
    }
  }
});

test('isUnplacedGame: neutral games with unknown site are listed but not pinned', async () => {
  const { isUnplacedGame, isNeutralSiteGame } = await import('../src/schedule.js');
  const base = { gt: 'R', sp: 22, home: { id: 1 }, venue: { id: 'ncaa-1', lat: 30, lng: -90 } };
  assert.equal(isUnplacedGame(base), false);
  assert.equal(isUnplacedGame({ ...base, neutral: true, venue: { ...base.venue, approx: 'neutral' } }), true);
  assert.equal(isUnplacedGame({ ...base, venue: { ...base.venue, approx: 'campus' } }), false, 'campus-approx parks still get pins');
  assert.equal(isNeutralSiteGame({ ...base, neutral: true }), true);
});
