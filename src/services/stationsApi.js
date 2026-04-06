/**
 * stationsApi.js
 * Récupère les données de la Régie de l'énergie via GeoJSON compressé.
 *
 * URL : https://regieessencequebec.ca/stations.geojson.gz
 * - Format GeoJSON standard (coordonnées GPS exactes intégrées)
 * - Compressé gzip (.gz) — le navigateur le décompresse automatiquement
 * - Access-Control-Allow-Origin: * → pas besoin de proxy CORS !
 * - Cache-Control: max-age=60 → mis à jour toutes les minutes côté serveur
 *
 * Stratégie de cache local :
 *   - Cache < 1h  → retour immédiat depuis localStorage
 *   - Cache ≥ 1h  → fetch réseau → mise à jour du cache
 *   - Échec réseau + cache périmé → réutilise le cache
 *   - Aucun cache + échec → données simulées
 */

import { generateStations } from '../utils';

const REGIE_GEOJSON_URL = 'https://regieessencequebec.ca/stations.geojson.gz';

const CACHE_KEY    = 'essencemtl_stations_v2'; // v2 = nouveau format GeoJSON
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 heure

// ── Cache helpers ─────────────────────────────────────────────────────────────

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { stations, source, fetchedAt } = JSON.parse(raw);
    if (!stations || !fetchedAt) return null;
    return { stations, source, fetchedAt };
  } catch {
    return null;
  }
}

function writeCache(stations, source) {
  try {
    const fetchedAt = Date.now();
    localStorage.setItem(CACHE_KEY, JSON.stringify({ stations, source, fetchedAt }));
    return fetchedAt;
  } catch {
    return Date.now();
  }
}

function isCacheStale(fetchedAt) {
  return Date.now() - fetchedAt > CACHE_TTL_MS;
}

// ── API principale ────────────────────────────────────────────────────────────

/**
 * @returns {Promise<{
 *   stations: object[],
 *   source: 'regie' | 'simulées',
 *   fromCache: boolean,
 *   stale?: boolean,
 *   fetchedAt: number
 * }>}
 */
export async function fetchStations() {
  const cached = readCache();

  // Cache frais → pas de réseau
  if (cached && !isCacheStale(cached.fetchedAt)) {
    return { ...cached, fromCache: true };
  }

  // Fetch réseau
  try {
    const res = await fetch(REGIE_GEOJSON_URL, {
      signal: AbortSignal.timeout(15000),
      // Le navigateur décompresse le .gz automatiquement via Accept-Encoding
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const geojson = await res.json();
    const stations = parseGeoJSON(geojson);

    if (!stations.length) throw new Error('Aucune station dans le GeoJSON');

    const fetchedAt = writeCache(stations, 'regie');
    return { stations, source: 'regie', fromCache: false, fetchedAt };

  } catch (err) {
    console.warn('[stationsApi] Fetch GeoJSON échoué:', err.message);

    // Cache périmé disponible → mieux que rien
    if (cached) {
      console.warn('[stationsApi] Réutilisation du cache périmé.');
      return { ...cached, fromCache: true, stale: true };
    }

    // Aucun cache → données simulées
    const stations  = generateStations();
    const fetchedAt = writeCache(stations, 'simulées');
    return { stations, source: 'simulées', fromCache: false, fetchedAt };
  }
}

/**
 * Force un nouveau fetch en effaçant le cache.
 */
export async function forceRefresh() {
  try { localStorage.removeItem(CACHE_KEY); } catch { /* ignore */ }
  return fetchStations();
}

// ── Parsing GeoJSON ───────────────────────────────────────────────────────────

/**
 * Convertit un GeoJSON FeatureCollection en tableau de stations.
 *
 * Structure GeoJSON attendue (à valider avec window.__debugGeoJSON()) :
 * {
 *   type: "FeatureCollection",
 *   features: [{
 *     type: "Feature",
 *     geometry: { type: "Point", coordinates: [lng, lat] },
 *     properties: {
 *       id, nom, enseigne, adresse, ville,
 *       prix_ordinaire, prix_super, prix_diesel,
 *       date_maj, ...
 *     }
 *   }]
 * }
 */
function parseGeoJSON(geojson) {
  if (!geojson?.features?.length) return [];

  // Log des clés de propriétés pour debug (première feature)
  const sampleProps = geojson.features[0]?.properties || {};
  console.info('[stationsApi] Colonnes GeoJSON:', Object.keys(sampleProps));

  return geojson.features
    .map((feature, i) => normalizeFeature(feature, i))
    .filter(Boolean);
}

function normalizeFeature(feature, i) {
  // Coordonnées GPS depuis la géométrie GeoJSON (toujours [lng, lat] en GeoJSON)
  const coords = feature.geometry?.coordinates;
  if (!coords || coords.length < 2) return null;

  const lng = parseFloat(coords[0]);
  const lat = parseFloat(coords[1]);

  if (isNaN(lat) || isNaN(lng)) return null;
  if (lat < 44 || lat > 63)    return null; // hors Québec
  if (lng < -80 || lng > -57)  return null;

  const p = feature.properties || {};

  // Prix — chercher par noms de colonnes courants
  const prixR = parsePrice(findProp(p, [
    'prix_ordinaire', 'prixOrdinaire', 'prix_regulier', 'regular_price',
    'ordinaire', 'regular', 'unleaded', 'essence_ordinaire',
  ]));
  const prixS = parsePrice(findProp(p, [
    'prix_super', 'prixSuper', 'super_price',
    'super', 'premium', 'essence_super',
  ]));
  const prixD = parsePrice(findProp(p, [
    'prix_diesel', 'prixDiesel', 'diesel_price',
    'diesel', 'carburant_diesel',
  ]));

  if (prixR === null && prixS === null && prixD === null) return null;

  const brand   = findProp(p, ['enseigne', 'brand', 'marque', 'nom_enseigne']) || 'Indépendant';
  const address = findProp(p, ['adresse', 'address', 'rue']) || '';
  const city    = findProp(p, ['ville', 'city', 'municipalite', 'municipalité']) || '';
  const updated = formatUpdated(findProp(p, [
    'date_maj', 'date_mise_a_jour', 'updated_at', 'date_modification', 'date',
  ]));

  return {
    id:      i,
    zone:    String(city).trim(),
    brand:   String(brand).trim(),
    address: String(address).trim(),
    lat,
    lng,
    r: prixR,
    s: prixS,
    d: prixD,
    updated,
  };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function findProp(obj, keys) {
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null && obj[key] !== '') {
      return obj[key];
    }
  }
  return null;
}

function parsePrice(val) {
  if (val === null || val === undefined || val === '') return null;
  const n = typeof val === 'number' ? val : parseFloat(String(val).replace(',', '.'));
  if (isNaN(n) || n <= 0) return null;
  // Prix en $/L (ex: 1.799) → convertir en ¢/L
  if (n < 5) return Math.round(n * 1000) / 10;
  // Déjà en ¢/L
  return Math.round(n * 10) / 10;
}

function formatUpdated(val) {
  if (!val) return 'Données Régie';
  try {
    const d    = new Date(val);
    if (isNaN(d.getTime())) return 'Données Régie';
    const mins = Math.floor((Date.now() - d.getTime()) / 60000);
    if (mins < 1)   return 'À l\'instant';
    if (mins < 60)  return `Il y a ${mins} min`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)   return `Il y a ${hrs}h`;
    return `Il y a ${Math.floor(hrs / 24)} j`;
  } catch {
    return 'Données Régie';
  }
}
