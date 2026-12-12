// --------------------------------------------------------------------------
// 1. Levels & Static MLB Team / Ballpark Fallback Metadata (All 30 Franchises)
// --------------------------------------------------------------------------
export const LEVELS = [
  { id: 1,  code: 'MLB', label: 'Major League Baseball' },
  { id: 11, code: 'AAA', label: 'Triple-A' },
  { id: 12, code: 'AA',  label: 'Double-A' },
  { id: 13, code: 'A+',  label: 'High-A' },
  { id: 14, code: 'A',   label: 'Single-A' },
  {
    id: 22,
    code: 'D1',
    label: 'NCAA Division I',
    source: {
      type: 'static-json',
      dataKey: 'ncaa_d1',
      gameUrl: g => (g.pk ? `https://www.espn.com/college-baseball/game/_/gameId/${g.pk}` : ''),
      gameUrlLabel: 'ESPN'
    }
  },
  { id: 23, code: 'LMB', label: 'Mexican League' },
  { id: 51, code: 'WBC', label: 'World Baseball Classic' },
  { id: 17, code: 'AFL', label: 'Arizona Fall League', leagueId: 119 }
];

export const LEVEL_BY_ID = new Map(LEVELS.map(l => [l.id, l]));

export function getLevelSource(sportId) {
  const lvl = LEVEL_BY_ID.get(sportId);
  const src = lvl?.source || { type: 'mlb-api' };
  const isMlbApi = src.type === 'mlb-api';
  return {
    type: src.type,
    dataKey: src.dataKey || String(sportId),
    leagueId: lvl?.leagueId || null,
    supportsLivePolling: src.supportsLivePolling ?? isMlbApi,
    supportsDetailHydration: src.supportsDetailHydration ?? isMlbApi,
    useLocalStorageCache: src.useLocalStorageCache ?? isMlbApi,
    logoUrl: src.logoUrl || (isMlbApi ? (teamId => `https://www.mlbstatic.com/team-logos/${teamId}.svg`) : (() => '')),
    gameUrl: src.gameUrl || (isMlbApi ? (g => `https://www.mlb.com/gameday/${g.pk}`) : (() => '')),
    gameUrlLabel: src.gameUrlLabel || 'Gameday'
  };
}

export const MLB_TEAMS = [
  // AL East
  {
    id: 110, name: 'Baltimore Orioles', shortName: 'Orioles', abbr: 'BAL', slug: 'orioles',
    league: 'AL', division: 'AL East', color: '#DF4601', altColor: '#a1a1aa',
    venue: { name: 'Oriole Park at Camden Yards', city: 'Baltimore', state: 'MD', country: 'USA', lat: 39.2839, lng: -76.6217 }
  },
  {
    id: 111, name: 'Boston Red Sox', shortName: 'Red Sox', abbr: 'BOS', slug: 'redsox',
    league: 'AL', division: 'AL East', color: '#BD3039', altColor: '#60a5fa',
    venue: { name: 'Fenway Park', city: 'Boston', state: 'MA', country: 'USA', lat: 42.3467, lng: -71.0972 }
  },
  {
    id: 147, name: 'New York Yankees', shortName: 'Yankees', abbr: 'NYY', slug: 'yankees',
    league: 'AL', division: 'AL East', color: '#3b82f6', altColor: '#a1a1aa',
    venue: { name: 'Yankee Stadium', city: 'Bronx', state: 'NY', country: 'USA', lat: 40.8296, lng: -73.9262 }
  },
  {
    id: 139, name: 'Tampa Bay Rays', shortName: 'Rays', abbr: 'TB', slug: 'rays',
    league: 'AL', division: 'AL East', color: '#38bdf8', altColor: '#818cf8',
    venue: { name: 'Tropicana Field', city: 'St. Petersburg', state: 'FL', country: 'USA', lat: 27.7682, lng: -82.6534 }
  },
  {
    id: 141, name: 'Toronto Blue Jays', shortName: 'Blue Jays', abbr: 'TOR', slug: 'bluejays',
    league: 'AL', division: 'AL East', color: '#2563eb', altColor: '#ef4444',
    venue: { name: 'Rogers Centre', city: 'Toronto', state: 'ON', country: 'Canada', lat: 43.6414, lng: -79.3894 }
  },

  // AL Central
  {
    id: 145, name: 'Chicago White Sox', shortName: 'White Sox', abbr: 'CWS', slug: 'whitesox',
    league: 'AL', division: 'AL Central', color: '#a1a1aa', altColor: '#52525b',
    venue: { name: 'Rate Field', city: 'Chicago', state: 'IL', country: 'USA', lat: 41.8300, lng: -87.6339 }
  },
  {
    id: 114, name: 'Cleveland Guardians', shortName: 'Guardians', abbr: 'CLE', slug: 'guardians',
    league: 'AL', division: 'AL Central', color: '#E31937', altColor: '#60a5fa',
    venue: { name: 'Progressive Field', city: 'Cleveland', state: 'OH', country: 'USA', lat: 41.4962, lng: -81.6852 }
  },
  {
    id: 116, name: 'Detroit Tigers', shortName: 'Tigers', abbr: 'DET', slug: 'tigers',
    league: 'AL', division: 'AL Central', color: '#FA4616', altColor: '#60a5fa',
    venue: { name: 'Comerica Park', city: 'Detroit', state: 'MI', country: 'USA', lat: 42.3390, lng: -83.0485 }
  },
  {
    id: 118, name: 'Kansas City Royals', shortName: 'Royals', abbr: 'KC', slug: 'royals',
    league: 'AL', division: 'AL Central', color: '#2563eb', altColor: '#eab308',
    venue: { name: 'Kauffman Stadium', city: 'Kansas City', state: 'MO', country: 'USA', lat: 39.0517, lng: -94.4803 }
  },
  {
    id: 142, name: 'Minnesota Twins', shortName: 'Twins', abbr: 'MIN', slug: 'twins',
    league: 'AL', division: 'AL Central', color: '#D31145', altColor: '#60a5fa',
    venue: { name: 'Target Field', city: 'Minneapolis', state: 'MN', country: 'USA', lat: 44.9817, lng: -93.2776 }
  },

  // AL West
  {
    id: 133, name: 'Athletics', shortName: 'Athletics', abbr: 'ATH', slug: 'athletics',
    league: 'AL', division: 'AL West', color: '#16a34a', altColor: '#eab308',
    venue: { name: 'Sutter Health Park', city: 'West Sacramento', state: 'CA', country: 'USA', lat: 38.5804, lng: -121.5138 }
  },
  {
    id: 117, name: 'Houston Astros', shortName: 'Astros', abbr: 'HOU', slug: 'astros',
    league: 'AL', division: 'AL West', color: '#EB6E1F', altColor: '#60a5fa',
    venue: { name: 'Daikin Park', city: 'Houston', state: 'TX', country: 'USA', lat: 29.7573, lng: -95.3555 }
  },
  {
    id: 108, name: 'Los Angeles Angels', shortName: 'Angels', abbr: 'LAA', slug: 'angels',
    league: 'AL', division: 'AL West', color: '#BA0021', altColor: '#a1a1aa',
    venue: { name: 'Angel Stadium', city: 'Anaheim', state: 'CA', country: 'USA', lat: 33.8003, lng: -117.8827 }
  },
  {
    id: 136, name: 'Seattle Mariners', shortName: 'Mariners', abbr: 'SEA', slug: 'mariners',
    league: 'AL', division: 'AL West', color: '#14b8a6', altColor: '#60a5fa',
    venue: { name: 'T-Mobile Park', city: 'Seattle', state: 'WA', country: 'USA', lat: 47.5914, lng: -122.3325 }
  },
  {
    id: 140, name: 'Texas Rangers', shortName: 'Rangers', abbr: 'TEX', slug: 'rangers',
    league: 'AL', division: 'AL West', color: '#2563eb', altColor: '#ef4444',
    venue: { name: 'Globe Life Field', city: 'Arlington', state: 'TX', country: 'USA', lat: 32.7473, lng: -97.0842 }
  },

  // NL East
  {
    id: 144, name: 'Atlanta Braves', shortName: 'Braves', abbr: 'ATL', slug: 'braves',
    league: 'NL', division: 'NL East', color: '#CE1141', altColor: '#60a5fa',
    venue: { name: 'Truist Park', city: 'Atlanta', state: 'GA', country: 'USA', lat: 33.8907, lng: -84.4677 }
  },
  {
    id: 146, name: 'Miami Marlins', shortName: 'Marlins', abbr: 'MIA', slug: 'marlins',
    league: 'NL', division: 'NL East', color: '#00A3E0', altColor: '#ef4444',
    venue: { name: 'loanDepot park', city: 'Miami', state: 'FL', country: 'USA', lat: 25.7781, lng: -80.2197 }
  },
  {
    id: 121, name: 'New York Mets', shortName: 'Mets', abbr: 'NYM', slug: 'mets',
    league: 'NL', division: 'NL East', color: '#FF5910', altColor: '#3b82f6',
    venue: { name: 'Citi Field', city: 'Flushing', state: 'NY', country: 'USA', lat: 40.7571, lng: -73.8458 }
  },
  {
    id: 143, name: 'Philadelphia Phillies', shortName: 'Phillies', abbr: 'PHI', slug: 'phillies',
    league: 'NL', division: 'NL East', color: '#E81828', altColor: '#60a5fa',
    venue: { name: 'Citizens Bank Park', city: 'Philadelphia', state: 'PA', country: 'USA', lat: 39.9061, lng: -75.1665 }
  },
  {
    id: 120, name: 'Washington Nationals', shortName: 'Nationals', abbr: 'WSH', slug: 'nationals',
    league: 'NL', division: 'NL East', color: '#dc2626', altColor: '#60a5fa',
    venue: { name: 'Nationals Park', city: 'Washington', state: 'DC', country: 'USA', lat: 38.8730, lng: -77.0074 }
  },

  // NL Central
  {
    id: 112, name: 'Chicago Cubs', shortName: 'Cubs', abbr: 'CHC', slug: 'cubs',
    league: 'NL', division: 'NL Central', color: '#2563eb', altColor: '#ef4444',
    venue: { name: 'Wrigley Field', city: 'Chicago', state: 'IL', country: 'USA', lat: 41.9484, lng: -87.6553 }
  },
  {
    id: 113, name: 'Cincinnati Reds', shortName: 'Reds', abbr: 'CIN', slug: 'reds',
    league: 'NL', division: 'NL Central', color: '#C6011F', altColor: '#a1a1aa',
    venue: { name: 'Great American Ball Park', city: 'Cincinnati', state: 'OH', country: 'USA', lat: 39.0974, lng: -84.5065 }
  },
  {
    id: 158, name: 'Milwaukee Brewers', shortName: 'Brewers', abbr: 'MIL', slug: 'brewers',
    league: 'NL', division: 'NL Central', color: '#eab308', altColor: '#60a5fa',
    venue: { name: 'American Family Field', city: 'Milwaukee', state: 'WI', country: 'USA', lat: 43.0280, lng: -87.9712 }
  },
  {
    id: 134, name: 'Pittsburgh Pirates', shortName: 'Pirates', abbr: 'PIT', slug: 'pirates',
    league: 'NL', division: 'NL Central', color: '#f59e0b', altColor: '#71717a',
    venue: { name: 'PNC Park', city: 'Pittsburgh', state: 'PA', country: 'USA', lat: 40.4469, lng: -80.0057 }
  },
  {
    id: 138, name: 'St. Louis Cardinals', shortName: 'Cardinals', abbr: 'STL', slug: 'cardinals',
    league: 'NL', division: 'NL Central', color: '#C41E3A', altColor: '#60a5fa',
    venue: { name: 'Busch Stadium', city: 'St. Louis', state: 'MO', country: 'USA', lat: 38.6226, lng: -90.1928 }
  },

  // NL West
  {
    id: 109, name: 'Arizona Diamondbacks', shortName: 'D-backs', abbr: 'AZ', slug: 'dbacks',
    league: 'NL', division: 'NL West', color: '#A71930', altColor: '#2dd4bf',
    venue: { name: 'Chase Field', city: 'Phoenix', state: 'AZ', country: 'USA', lat: 33.4455, lng: -112.0667 }
  },
  {
    id: 115, name: 'Colorado Rockies', shortName: 'Rockies', abbr: 'COL', slug: 'rockies',
    league: 'NL', division: 'NL West', color: '#8b5cf6', altColor: '#a1a1aa',
    venue: { name: 'Coors Field', city: 'Denver', state: 'CO', country: 'USA', lat: 39.7559, lng: -104.9942 }
  },
  {
    id: 119, name: 'Los Angeles Dodgers', shortName: 'Dodgers', abbr: 'LAD', slug: 'dodgers',
    league: 'NL', division: 'NL West', color: '#2563eb', altColor: '#ef4444',
    venue: { name: 'Dodger Stadium', city: 'Los Angeles', state: 'CA', country: 'USA', lat: 34.0739, lng: -118.2400 }
  },
  {
    id: 135, name: 'San Diego Padres', shortName: 'Padres', abbr: 'SD', slug: 'padres',
    league: 'NL', division: 'NL West', color: '#eab308', altColor: '#a16207',
    venue: { name: 'Petco Park', city: 'San Diego', state: 'CA', country: 'USA', lat: 32.7076, lng: -117.1570 }
  },
  {
    id: 137, name: 'San Francisco Giants', shortName: 'Giants', abbr: 'SF', slug: 'giants',
    league: 'NL', division: 'NL West', color: '#FD5A1E', altColor: '#a1a1aa',
    venue: { name: 'Oracle Park', city: 'San Francisco', state: 'CA', country: 'USA', lat: 37.7786, lng: -122.3893 }
  }
];

export const TEAM_BY_ID = new Map(MLB_TEAMS.map(t => [t.id, t]));

export const DIVISIONS_ORDER = [
  { league: 'AL', leagueName: 'American League', divisions: ['AL East', 'AL Central', 'AL West'] },
  { league: 'NL', leagueName: 'National League', divisions: ['NL East', 'NL Central', 'NL West'] }
];

export const SPECIAL_VENUE_COORDS = {
  'tokyo dome': { lat: 35.7056, lng: 139.7519, city: 'Tokyo', state: '', country: 'Japan' },
  'london stadium': { lat: 51.5387, lng: -0.0166, city: 'London', state: '', country: 'United Kingdom' },
  'gocheok sky dome': { lat: 37.4982, lng: 126.8671, city: 'Seoul', state: '', country: 'South Korea' },
  'estadio alfredo harp helu': { lat: 19.4021, lng: -99.0837, city: 'Mexico City', state: '', country: 'Mexico' },
  'hiram bithorn stadium': { lat: 18.4167, lng: -66.0731, city: 'San Juan', state: 'PR', country: 'Puerto Rico' },
  'field of dreams': { lat: 42.4979, lng: -91.0554, city: 'Dyersville', state: 'IA', country: 'USA' },
  'rickwood field': { lat: 33.5023, lng: -86.8555, city: 'Birmingham', state: 'AL', country: 'USA' },
  'bristol motor speedway': { lat: 36.5157, lng: -82.2569, city: 'Bristol', state: 'TN', country: 'USA' },
  'journey bank ballpark': { lat: 41.2419, lng: -77.0468, city: 'Williamsport', state: 'PA', country: 'USA' },
  'muncy bank ballpark': { lat: 41.2419, lng: -77.0468, city: 'Williamsport', state: 'PA', country: 'USA' },
  'george m. steinbrenner field': { lat: 27.9803, lng: -82.5067, city: 'Tampa', state: 'FL', country: 'USA' },
  'estadio quisqueya': { lat: 18.4819, lng: -69.9219, city: 'Santo Domingo', state: '', country: 'Dominican Republic' },
  'estadio mobil super': { lat: 25.7167, lng: -100.3156, city: 'Monterrey', state: 'NL', country: 'Mexico' },
  'walmart park': { lat: 25.7167, lng: -100.3156, city: 'Monterrey', state: 'NL', country: 'Mexico' },
  'palacio sultan': { lat: 25.7167, lng: -100.3156, city: 'Monterrey', state: 'NL', country: 'Mexico' },
  'kino veterans memorial stadium': { lat: 32.1778, lng: -110.9289, city: 'Tucson', state: 'AZ', country: 'USA' },
  'estadio francisco villa': { lat: 24.0277, lng: -104.6426, city: 'Durango', state: '', country: 'Mexico' },
  'estadio hermanos serdan': { lat: 19.0772, lng: -98.1656, city: 'Puebla', state: '', country: 'Mexico' },
  'estadio alberto romo chavez': { lat: 21.8837, lng: -102.2757, city: 'Aguascalientes', state: '', country: 'Mexico' },
  'estadio de la revolucion': { lat: 25.5419, lng: -103.4281, city: 'Torreón', state: '', country: 'Mexico' },
  'parque centenario 27 de febrero': { lat: 17.9814, lng: -92.9447, city: 'Villahermosa', state: '', country: 'Mexico' },
  'parque francisco i. madero': { lat: 25.4368, lng: -100.9718, city: 'Saltillo', state: '', country: 'Mexico' },
  'estadio beto avila': { lat: 19.1604, lng: -96.1228, city: 'Veracruz', state: '', country: 'Mexico' },
  'estadio panamericano de los charros': { lat: 20.7289, lng: -103.3849, city: 'Zapopan', state: '', country: 'Mexico' },
  'kukulcan': { lat: 20.9462, lng: -89.5919, city: 'Mérida', state: '', country: 'Mexico' },
  'parque la junta': { lat: 27.4864, lng: -99.5142, city: 'Nuevo Laredo', state: '', country: 'Mexico' },
  'estadio domingo santana': { lat: 21.1235, lng: -101.6524, city: 'León', state: '', country: 'Mexico' },
  'nelson barrera romellon': { lat: 19.8321, lng: -90.5179, city: 'Campeche', state: '', country: 'Mexico' },
  'estadio kickapoo lucky eagle': { lat: 26.9125, lng: -101.4192, city: 'Monclova', state: '', country: 'Mexico' },
  'uni-trade stadium': { lat: 27.5476, lng: -99.4547, city: 'Laredo', state: 'TX', country: 'USA' },
  'estadio chihuahua': { lat: 28.6976, lng: -106.1058, city: 'Chihuahua', state: '', country: 'Mexico' },
  'estadio conspiradores': { lat: 20.4712, lng: -100.2856, city: 'Querétaro', state: '', country: 'Mexico' },
  'toros mobil park': { lat: 32.5021, lng: -116.9255, city: 'Tijuana', state: '', country: 'Mexico' },
  "estadio yu'va": { lat: 17.0681, lng: -96.7124, city: 'Oaxaca', state: '', country: 'Mexico' }
};
