import { STATE_NAMES } from '../utils/stateFips.js';

async function getCityCoordinates(cityName, stateAbbr) {
  const stateName = STATE_NAMES[stateAbbr.toUpperCase()] ?? stateAbbr;
  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('city', cityName);
  url.searchParams.set('state', stateName);
  url.searchParams.set('country', 'US');
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '1');

  const res = await fetch(url.toString(), {
    headers: { 'User-Agent': 'CityScope/1.0 (open-source hackathon demo)' },
  });
  if (!res.ok) return null;

  const results = await res.json();
  if (!results.length) return null;
  return { lat: results[0].lat, lon: results[0].lon };
}

async function getCountyFromCoordinates(lat, lon) {
  const url = `https://geocoding.geo.census.gov/geocoder/geographies/coordinates?x=${lon}&y=${lat}&benchmark=Public_AR_Current&vintage=Current_Current&layers=Counties&format=json`;
  const res = await fetch(url);
  if (!res.ok) return null;

  const data = await res.json();
  const county = data?.result?.geographies?.Counties?.[0];
  if (!county) return null;

  return { name: county.NAME, fips5: county.STATE + county.COUNTY };
}

async function getUSALEEPAverage(countyName, stateAbbr) {
  const countyKey = `${countyName}, ${stateAbbr.toUpperCase()}`;
  const url = `https://data.cdc.gov/resource/5h56-n989.json?county_name=${encodeURIComponent(countyKey)}&$select=le&$where=le IS NOT NULL&$limit=500`;

  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) return null;

  const tracts = await res.json();
  const values = tracts.map(r => parseFloat(r.le)).filter(v => !isNaN(v));
  if (!values.length) return null;

  return parseFloat((values.reduce((a, b) => a + b, 0) / values.length).toFixed(1));
}

export async function fetchLifeExpectancy(cityName, stateAbbr) {
  try {
    const coords = await getCityCoordinates(cityName, stateAbbr);
    if (!coords) return null;

    const county = await getCountyFromCoordinates(coords.lat, coords.lon);
    if (!county) return null;

    const le = await getUSALEEPAverage(county.name, stateAbbr);
    if (le == null) return null;

    return { value: le, county: county.name };
  } catch {
    return null;
  }
}
