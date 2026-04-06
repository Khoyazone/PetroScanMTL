/**
 * utils.js — Fonctions pures (pas de DOM, pas d'effets de bord)
 * Portées telles quelles depuis le projet Vanilla JS.
 */

export function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function colorClass(price, min, max) {
  const pct = (price - min) / (max - min + 0.01);
  if (pct < 0.25) return 'g';
  if (pct < 0.50) return 'y';
  if (pct < 0.75) return 'o';
  return 'r';
}

export function fmtPrice(value) {
  return value != null ? value.toFixed(1) + '¢' : '—';
}

export function normalizePostal(raw) {
  const clean = raw.toUpperCase().replace(/\s/g, '');
  if (clean.length >= 6) return clean.slice(0, 3) + ' ' + clean.slice(3, 6);
  return clean;
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = Math.imul(1664525, s) + 1013904223 >>> 0;
    return s / 4294967296;
  };
}

const BRANDS = [
  'Petro-Canada', 'Shell', 'Esso', 'Couche-Tard',
  'Pioneer', 'Ultramar', 'Irving', 'Sonic',
  'Gulf', 'Indépendant', 'Fas Gas', 'Costco',
];

const STREETS = [
  'boul. Décarie', 'rue Sherbrooke O.', 'rue Sherbrooke E.',
  'boul. Saint-Laurent', 'av. du Parc', 'boul. Métropolitain',
  'rue Jean-Talon', 'boul. Henri-Bourassa', 'av. Papineau',
  'boul. Pie-IX', 'rue Notre-Dame', 'boul. Taschereau',
  'av. Victoria', 'boul. Rosemont', 'rue Sainte-Catherine',
];

const ZONES = [
  { n: 'Plateau-Mont-Royal',   lat: 45.5236, lng: -73.5785 },
  { n: 'Rosemont',             lat: 45.5411, lng: -73.5893 },
  { n: 'Verdun',               lat: 45.4648, lng: -73.5680 },
  { n: 'Côte-des-Neiges',      lat: 45.4938, lng: -73.6250 },
  { n: 'Ahuntsic',             lat: 45.5593, lng: -73.6603 },
  { n: 'Saint-Laurent',        lat: 45.5100, lng: -73.7000 },
  { n: 'Hochelaga',            lat: 45.5360, lng: -73.5290 },
  { n: 'Pointe-Saint-Charles', lat: 45.4780, lng: -73.5620 },
  { n: 'Outremont',            lat: 45.5175, lng: -73.6050 },
  { n: 'Westmount',            lat: 45.4868, lng: -73.5952 },
  { n: 'NDG',                  lat: 45.4748, lng: -73.6360 },
  { n: 'LaSalle',              lat: 45.4314, lng: -73.6336 },
  { n: 'Saint-Léonard',        lat: 45.5855, lng: -73.5960 },
  { n: 'Anjou',                lat: 45.6076, lng: -73.5566 },
  { n: 'Mercier',              lat: 45.5710, lng: -73.5220 },
  { n: 'Montréal-Nord',        lat: 45.6044, lng: -73.6247 },
  { n: 'RDP',                  lat: 45.6258, lng: -73.5478 },
  { n: 'Laval — Chomedey',     lat: 45.5710, lng: -73.7370 },
  { n: 'Laval — Vimont',       lat: 45.6126, lng: -73.7099 },
  { n: 'Laval — Sainte-Rose',  lat: 45.6414, lng: -73.7355 },
  { n: 'Longueuil — Centre',   lat: 45.5318, lng: -73.5186 },
  { n: 'Saint-Hubert',         lat: 45.5040, lng: -73.4300 },
  { n: 'Brossard',             lat: 45.4680, lng: -73.4719 },
  { n: 'Repentigny',           lat: 45.7420, lng: -73.4680 },
  { n: 'Terrebonne',           lat: 45.7018, lng: -73.6435 },
  { n: 'Boucherville',         lat: 45.5963, lng: -73.4338 },
  { n: 'Blainville',           lat: 45.6719, lng: -73.8693 },
  { n: 'Boisbriand',           lat: 45.6236, lng: -73.8360 },
];

export function generateStations() {
  const rand = seededRand(42);
  const stations = [];
  let id = 0;

  for (const zone of ZONES) {
    const count = Math.floor(rand() * 4) + 3;
    for (let i = 0; i < count; i++) {
      const lat = zone.lat + (rand() - 0.5) * 0.035;
      const lng = zone.lng + (rand() - 0.5) * 0.055;
      const base    = 185 + rand() * 22;
      const regular = Math.round(base * 10) / 10;
      const sup     = Math.round((regular + 9 + rand() * 5) * 10) / 10;
      const diesel  = rand() > 0.35
        ? Math.round((regular + 3 + rand() * 7) * 10) / 10
        : null;
      const brand  = BRANDS[Math.floor(rand() * BRANDS.length)];
      const num    = Math.floor(rand() * 3800) + 100;
      const street = STREETS[Math.floor(rand() * STREETS.length)];
      const mins   = Math.floor(rand() * 90);
      const updated = mins < 5  ? 'Il y a < 5 min'
                    : mins < 60 ? `Il y a ${mins} min`
                    :             `Il y a ${Math.floor(mins / 60)}h`;
      stations.push({ id: id++, zone: zone.n, brand, address: `${num} ${street}`, lat, lng, r: regular, s: sup, d: diesel, updated });
    }
  }
  return stations;
}
