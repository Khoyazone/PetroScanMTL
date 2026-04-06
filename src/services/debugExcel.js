/**
 * debugGeoJSON.js
 * Outil de diagnostic : inspecte le vrai GeoJSON de la Régie.
 *
 * Usage depuis la console du navigateur (F12) :
 *   window.__debugGeoJSON()
 */

const REGIE_GEOJSON_URL = 'https://regieessencequebec.ca/stations.geojson.gz';

export async function debugGeoJSON() {
  console.log('[debug] Téléchargement du GeoJSON de la Régie…');
  try {
    const res = await fetch(REGIE_GEOJSON_URL, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const geojson = await res.json();
    const features = geojson.features || [];

    console.log(`✅ ${features.length} stations reçues`);
    console.log('📌 Type GeoJSON:', geojson.type);

    if (!features.length) { console.error('❌ Aucune feature!'); return; }

    const first = features[0];
    console.log('\n📌 Structure d\'une feature :');
    console.log('  geometry.type:', first.geometry?.type);
    console.log('  coordinates [lng, lat]:', first.geometry?.coordinates);
    console.log('\n📌 Propriétés disponibles :');
    console.log(Object.keys(first.properties || {}));
    console.log('\n📌 Exemple de station :');
    console.table([first.properties]);

    // Chercher une station Costco
    const costco = features.find(f =>
      JSON.stringify(f.properties).toLowerCase().includes('costco')
    );
    if (costco) {
      console.log('\n📌 Exemple Costco :');
      console.table([costco.properties]);
      console.log('  Coordonnées GPS :', costco.geometry?.coordinates);
    }

    // Vérifier les prix
    const props = first.properties || {};
    const priceKeys = Object.keys(props).filter(k =>
      /prix|price|ord|sup|die|reg/i.test(k)
    );
    console.log('\n💰 Clés de prix détectées :', priceKeys);
    priceKeys.forEach(k => console.log(`  ${k}:`, props[k]));

    return geojson;
  } catch (err) {
    console.error('[debug] Erreur:', err.message);
  }
}

if (typeof window !== 'undefined') {
  window.__debugGeoJSON = debugGeoJSON;
  // Nettoyer l'ancien cache xlsx pour forcer un re-fetch GeoJSON
  localStorage.removeItem('essencemtl_stations_v1');
}
