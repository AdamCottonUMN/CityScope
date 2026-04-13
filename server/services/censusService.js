import { getStateFips } from '../utils/stateFips.js';

const ACS_BASE = 'https://api.census.gov/data/2022/acs/acs5';

const VARIABLES = [
  'NAME',
  'B19013_001E',
  'B25064_001E',
  'B25088_002E',
  'B01003_001E',
  'B23025_003E',
  'B23025_005E',
  'B15003_001E',
  'B15003_022E',
  'B15003_023E',
  'B15003_024E',
  'B15003_025E',
].join(',');

const MISSING = -666666666;

function parseSafe(val) {
  const n = parseInt(val, 10);
  return n === MISSING || isNaN(n) ? null : n;
}

function matchesCity(censusName, searchName) {
  const placePart = censusName.toLowerCase().split(',')[0];
  const base = placePart.replace(/\s+(city|town|village|borough|township|cdp|municipality)$/, '').trim();
  const search = searchName.toLowerCase().trim();
  return base === search || base.startsWith(search + ' ') || base.includes(search);
}

export async function fetchCityData(cityName, stateAbbr) {
  const stateFips = getStateFips(stateAbbr);
  if (!stateFips) throw new Error(`Unknown state: ${stateAbbr}`);

  const apiKey = process.env.CENSUS_API_KEY;
  const params = new URLSearchParams({
    get: VARIABLES,
    for: 'place:*',
    in: `state:${stateFips}`,
  });
  if (apiKey) params.append('key', apiKey);

  const url = `${ACS_BASE}?${params}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Census API error: ${res.status} ${res.statusText}`);
  }

  const raw = await res.json();
  const [headers, ...rows] = raw;

  const matches = rows.filter(row => matchesCity(row[0], cityName));

  if (matches.length === 0) {
    throw new Error(`No city matching "${cityName}" found in ${stateAbbr}. Try a different spelling or a nearby larger city.`);
  }

  const best =
    matches.find(row => {
      const base = row[0].toLowerCase().split(',')[0]
        .replace(/\s+(city|town|village|borough|township|cdp|municipality)$/, '').trim();
      return base === cityName.toLowerCase().trim();
    }) ?? matches[0];

  const idx = (name) => headers.indexOf(name);

  const income       = parseSafe(best[idx('B19013_001E')]);
  const rent         = parseSafe(best[idx('B25064_001E')]);
  const ownerCosts   = parseSafe(best[idx('B25088_002E')]);
  const population   = parseSafe(best[idx('B01003_001E')]);
  const laborForce   = parseSafe(best[idx('B23025_003E')]);
  const unemployed   = parseSafe(best[idx('B23025_005E')]);
  const pop25plus    = parseSafe(best[idx('B15003_001E')]);
  const bach         = parseSafe(best[idx('B15003_022E')]);
  const masters      = parseSafe(best[idx('B15003_023E')]);
  const professional = parseSafe(best[idx('B15003_024E')]);
  const doctoral     = parseSafe(best[idx('B15003_025E')]);

  if (!income || !rent || !population) {
    throw new Error(`Insufficient data available for "${cityName}, ${stateAbbr}". Try a larger nearby city.`);
  }

  const unemployment =
    laborForce && unemployed != null
      ? parseFloat(((unemployed / laborForce) * 100).toFixed(1))
      : null;

  const bachelorRate =
    pop25plus && bach != null && masters != null && professional != null && doctoral != null
      ? parseFloat(((bach + masters + professional + doctoral) / pop25plus * 100).toFixed(1))
      : null;

  const displayName = best[0]
    .split(',')[0]
    .replace(/\s+(city|town|village|borough|township|cdp|municipality)$/i, '')
    .trim();

  return {
    name: displayName,
    fullName: best[0],
    state: stateAbbr.toUpperCase(),
    metrics: { income, rent, ownerCosts, population, unemployment, bachelorRate },
  };
}
