/**
 * geocoder.js — Code postal / adresse → coordonnées + GPS natif
 *
 * On supprime le lookup hardcodé des codes postaux :
 * il pointait vers le centre du quartier, pas vers l'adresse exacte.
 * Nominatim (OpenStreetMap) retourne des coordonnées précises gratuitement.
 */

import { normalizePostal } from '../utils';

// ── Code postal → coordonnées ─────────────────────────────────────────────────

/**
 * Convertit un code postal canadien en coordonnées via Nominatim.
 * Plus de lookup hardcodé — on obtient toujours la vraie position.
 *
 * @param {string} postalRaw  ex: "h2x1y6" ou "H2X 1Y6"
 * @returns {Promise<{ lat, lng, label, postal }>}
 */
export async function geocodePostal(postalRaw) {
  const postal = normalizePostal(postalRaw);

  // ── 1. Nominatim — précis, gratuit, basé sur OSM ──
  try {
    const url =
      `https://nominatim.openstreetmap.org/search` +
      `?postalcode=${encodeURIComponent(postal)}&country=Canada&format=json&limit=1&addressdetails=1`;

    const res  = await fetch(url, {
      headers: { 'User-Agent': 'EssenceMTL/2.0 (essencemtl@gmail.com)' },
      signal:  AbortSignal.timeout(6000),
    });
    const data = await res.json();

    if (data.length) {
      const addr  = data[0].address;
      const label = addr.suburb
                 || addr.neighbourhood
                 || addr.city_district
                 || addr.city
                 || addr.town
                 || addr.village
                 || data[0].display_name.split(',')[0];

      return {
        lat:   parseFloat(data[0].lat),
        lng:   parseFloat(data[0].lon),
        label,
        postal,
      };
    }
  } catch (err) {
    console.warn('[geocoder] Nominatim indisponible:', err.message);
  }

  // ── 2. Fallback centre de Montréal ──
  console.warn('[geocoder] Code postal introuvable, fallback Montréal centre');
  return {
    lat:   45.5088,
    lng:  -73.5540,
    label: 'Montréal (position approx.)',
    postal,
    approximate: true,
  };
}

// ── Adresse complète → coordonnées ───────────────────────────────────────────

/**
 * Géocode une adresse complète via Nominatim.
 * Utilisé pour repositionner les stations dont les coordonnées semblent fausses.
 *
 * @param {string} address  ex: "4705 Rue Sherbrooke O, Montréal"
 * @returns {Promise<{ lat, lng } | null>}
 */
export async function geocodeAddress(address) {
  if (!address) return null;
  try {
    const url =
      `https://nominatim.openstreetmap.org/search` +
      `?q=${encodeURIComponent(address + ', Québec, Canada')}` +
      `&format=json&limit=1&countrycodes=ca`;

    const res  = await fetch(url, {
      headers: { 'User-Agent': 'EssenceMTL/2.0' },
      signal:  AbortSignal.timeout(5000),
    });
    const data = await res.json();
    if (!data.length) return null;

    return {
      lat: parseFloat(data[0].lat),
      lng: parseFloat(data[0].lon),
    };
  } catch {
    return null;
  }
}

// ── GPS natif du navigateur ───────────────────────────────────────────────────

/**
 * Demande la position GPS du navigateur + reverse geocode pour le nom du lieu.
 * @returns {Promise<{ lat, lng, label, fromGPS: true }>}
 */
export function getGPSLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('GPS non disponible dans ce navigateur'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        let label = 'Ma position GPS';
        try {
          const res  = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
            { headers: { 'User-Agent': 'EssenceMTL/2.0' }, signal: AbortSignal.timeout(4000) }
          );
          const data = await res.json();
          const addr = data.address;
          label = addr.suburb
               || addr.neighbourhood
               || addr.city_district
               || addr.city
               || addr.town
               || addr.village
               || 'Ma position GPS';
        } catch {
          // Pas de réseau pour le reverse geocode
        }

        resolve({ lat, lng, label, fromGPS: true });
      },
      (err) => {
        const messages = {
          1: 'Permission GPS refusée',
          2: 'Position GPS indisponible',
          3: 'Délai GPS dépassé',
        };
        reject(new Error(messages[err.code] || 'Erreur GPS'));
      },
      { timeout: 8000, maximumAge: 60000 }
    );
  });
}
