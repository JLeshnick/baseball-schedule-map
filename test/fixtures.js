// Minimal shapes of statsapi.mlb.com /schedule responses used by tests.
export function game(overrides = {}) {
  return {
    gamePk: 1,
    gameType: 'R',
    gameDate: '2026-04-01T23:10:00Z',
    status: { abstractGameState: 'Preview', statusCode: 'S', detailedState: 'Scheduled' },
    teams: {
      away: { team: { id: 145, name: 'Chicago White Sox', abbreviation: 'CWS' }, score: undefined },
      home: { team: { id: 116, name: 'Detroit Tigers', abbreviation: 'DET' }, score: undefined }
    },
    venue: {
      id: 2394,
      name: 'Comerica Park',
      location: { city: 'Detroit', stateAbbrev: 'MI', country: 'USA', defaultCoordinates: { latitude: 42.339, longitude: -83.0485 } }
    },
    ...overrides
  };
}

export function payload(...datesAndGames) {
  return { dates: datesAndGames.map(([date, games]) => ({ date, games })) };
}
