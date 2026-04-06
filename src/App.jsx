/**
 * App.jsx — Composant racine. État global + cache intelligent 1h.
 */

import { useState, useCallback, useEffect } from 'react';
import { Header }   from './components/Header';
import { Sidebar }  from './components/Sidebar';
import { MapView }  from './components/MapView';
import { useStations } from './hooks/useStations';
import { fetchStations, forceRefresh } from './services/stationsApi';
import './index.css';

export default function App() {
  const [allStations, setAllStations] = useState([]);
  const [dataSource,  setDataSource]  = useState(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [fetchedAt,   setFetchedAt]   = useState(null);  // timestamp dernière MAJ
  const [isStale,     setIsStale]     = useState(false);  // cache périmé réutilisé
  const [refreshing,  setRefreshing]  = useState(false);  // bouton refresh en cours

  const [fuel,       setFuel]       = useState('r');
  const [homeLL,     setHomeLL]     = useState(null);
  const [radiusKm,   setRadiusKm]   = useState(5);
  const [selectedId, setSelectedId] = useState(null);
  const [status,     setStatus]     = useState('Chargement…');
  const [flyTarget,  setFlyTarget]  = useState(null);

  // ── Helper: apply fetched result ────────────────────────────────────────
  function applyResult({ stations, source, fromCache, fetchedAt: ts, stale }) {
    setAllStations(stations);
    setDataSource(source);
    setFetchedAt(ts);
    setIsStale(!!stale);

    const age = fromCache ? formatAge(ts) : 'à l\'instant';
    if (source === 'regie') {
      setStatus(`✅ ${stations.length} stations — mis à jour ${age}`);
    } else {
      setStatus(`${stations.length} stations`);
    }
  }

  // ── Chargement initial (avec cache) ──────────────────────────────────────
  useEffect(() => {
    async function load() {
      setDataLoading(true);
      const result = await fetchStations();
      applyResult(result);
      setDataLoading(false);
    }
    load();
  }, []);

  // ── Rafraîchissement manuel ───────────────────────────────────────────────
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setStatus('Rafraîchissement…');
    const result = await forceRefresh();
    applyResult(result);
    setRefreshing(false);
  }, []);

  // ── Filtrage + tri réactif ────────────────────────────────────────────────
  const stations = useStations(allStations, { fuel, homeLL, radiusKm });

  // ── Localisation ──────────────────────────────────────────────────────────
  const handleLocationFound = useCallback((result, errMsg) => {
    if (!result) {
      setStatus(errMsg ? `❌ ${errMsg}` : '❌ Code postal introuvable');
      return;
    }
    setHomeLL({ lat: result.lat, lng: result.lng, label: result.label });
    const suffix = result.approximate ? ' (approx.)' : '';
    const icon   = result.fromGPS ? '🎯' : '📍';
    const label  = result.postal ? `${result.postal} — ${result.label}` : result.label;
    setStatus(`${icon} ${label}${suffix}`);
    setFlyTarget({ lat: result.lat, lng: result.lng, zoom: 13 });
  }, []);

  // ── Sélection station ─────────────────────────────────────────────────────
  const handleSelectStation = useCallback((id) => {
    setSelectedId(id);
    const s = stations.find(s => s.id === id);
    if (s) setFlyTarget({ lat: s.lat, lng: s.lng, zoom: 15 });
  }, [stations]);

  // ── Bannière source ───────────────────────────────────────────────────────
  const bannerText = fetchedAt
    ? `Dernière mise à jour : ${formatTime(fetchedAt)}${isStale ? ' (réseau indisponible)' : ''}`
    : null;

  return (
    <div className="app">
      {!dataLoading && (
        <div className={`data-banner ${dataSource === 'regie' ? 'success' : 'warning'}`}>
          {dataSource === 'regie' ? '✅' : '⚠️'}{' '}
          {bannerText} —{' '}
          <a href="https://regieessencequebec.ca" target="_blank" rel="noreferrer">
            Régie de l'énergie
          </a>
          <button
            className="refresh-btn"
            onClick={handleRefresh}
            disabled={refreshing}
            title="Forcer une mise à jour des prix"
          >
            {refreshing ? '⏳' : '🔄'} Rafraîchir
          </button>
        </div>
      )}

      <Header
        fuel={fuel}
        radiusKm={radiusKm}
        status={status}
        onFuelChange={setFuel}
        onRadiusChange={setRadiusKm}
        onLocationFound={handleLocationFound}
      />

      <div className="main">
        {dataLoading ? (
          <div className="loading-screen">
            <div className="loading-spinner" />
            <p>Chargement des prix…</p>
          </div>
        ) : (
          <>
            <Sidebar
              stations={stations}
              fuel={fuel}
              selectedId={selectedId}
              homeLL={homeLL}
              radiusKm={radiusKm}
              dataSource={dataSource}
              onSelect={handleSelectStation}
            />
            <MapView
              stations={stations}
              fuel={fuel}
              selectedId={selectedId}
              homeLL={homeLL}
              radiusKm={radiusKm}
              flyTarget={flyTarget}
              onSelect={handleSelectStation}
            />
          </>
        )}
      </div>
    </div>
  );
}

// ── Formatage du temps ────────────────────────────────────────────────────────

function formatAge(ts) {
  const mins = Math.floor((Date.now() - ts) / 60000);
  if (mins < 1)  return 'à l\'instant';
  if (mins < 60) return `il y a ${mins} min`;
  return `il y a ${Math.floor(mins / 60)}h`;
}

function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' });
}
