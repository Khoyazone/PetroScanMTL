/**
 * MapView.jsx — Carte Leaflet via react-leaflet.
 * Remplace map.js du projet vanilla.
 */

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap, Circle, Marker, Popup, LayerGroup } from 'react-leaflet';
import L from 'leaflet';
import { colorClass, fmtPrice } from '../utils';
import 'leaflet/dist/leaflet.css';
import styles from './MapView.module.css';

// Composant interne qui réagit aux changements d'état de la carte
function MapController({ flyTarget }) {
  const map = useMap();
  const prevTarget = useRef(null);

  useEffect(() => {
    if (!flyTarget) return;
    const isSame = prevTarget.current &&
      prevTarget.current.lat === flyTarget.lat &&
      prevTarget.current.lng === flyTarget.lng &&
      prevTarget.current.zoom === flyTarget.zoom;
    if (!isSame) {
      map.flyTo([flyTarget.lat, flyTarget.lng], flyTarget.zoom, { duration: 0.7 });
      prevTarget.current = flyTarget;
    }
  }, [flyTarget, map]);

  return null;
}

function makeMarkerIcon(label, cls) {
  return L.divIcon({
    className: '',
    html: `<div class="pm ${cls}">${label}</div>`,
    iconAnchor: [24, 10],
  });
}

function makeHomeIcon() {
  return L.divIcon({
    className: '',
    html: `<div class="pm home">🏠</div>`,
    iconAnchor: [14, 14],
  });
}

function StationMarkers({ stations, fuel, onSelect }) {
  const prices = stations.map(s => s[fuel]).filter(Boolean);
  if (!prices.length) return null;
  const mn = Math.min(...prices);
  const mx = Math.max(...prices);

  return (
    <LayerGroup>
      {stations.map(s => {
        if (s[fuel] == null) return null;
        const cls  = colorClass(s[fuel], mn, mx);
        const icon = makeMarkerIcon(s[fuel].toFixed(1), cls);

        return (
          <Marker
            key={s.id}
            position={[s.lat, s.lng]}
            icon={icon}
            eventHandlers={{ click: () => onSelect(s.id) }}
          >
            <Popup maxWidth={230}>
              <div>
                <div className="pop-brand">{s.brand}</div>
                <div className="pop-name">{s.zone}</div>
                <div className="pop-addr">{s.address}</div>
                <div className="pop-prices">
                  <div className="pp"><span className="pp-v">{fmtPrice(s.r)}</span><span className="pp-l">Régulier</span></div>
                  <div className="pp"><span className="pp-v">{fmtPrice(s.s)}</span><span className="pp-l">Super</span></div>
                  {s.d && <div className="pp"><span className="pp-v">{fmtPrice(s.d)}</span><span className="pp-l">Diesel</span></div>}
                </div>
                <div className="pop-foot">
                  {s.updated}
                  {s.dist != null ? ` · ${s.dist.toFixed(1)} km de chez vous` : ''}
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </LayerGroup>
  );
}

export function MapView({ stations, fuel, selectedId, homeLL, radiusKm, flyTarget, onSelect }) {
  return (
    <div className={styles.mapWrap}>
      <MapContainer
        center={[45.53, -73.60]}
        zoom={11}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>'
          subdomains="abcd"
          maxZoom={19}
        />

        <MapController flyTarget={flyTarget} />

        <StationMarkers
          stations={stations}
          fuel={fuel}
          selectedId={selectedId}
          onSelect={onSelect}
        />

        {homeLL && (
          <>
            <Marker position={[homeLL.lat, homeLL.lng]} icon={makeHomeIcon()}>
              <Popup>Votre position</Popup>
            </Marker>
            {radiusKm > 0 && (
              <Circle
                center={[homeLL.lat, homeLL.lng]}
                radius={radiusKm * 1000}
                pathOptions={{
                  color: '#60a5fa',
                  fillColor: '#60a5fa',
                  fillOpacity: 0.05,
                  weight: 1.5,
                  dashArray: '6 4',
                }}
              />
            )}
          </>
        )}
      </MapContainer>
    </div>
  );
}
