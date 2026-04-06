/**
 * Sidebar.jsx — Panneau latéral : titre, stats, liste des stations.
 */

import { colorClass } from '../utils';
import styles from './Sidebar.module.css';

export function Sidebar({ stations, fuel, selectedId, homeLL, radiusKm, onSelect }) {
  const prices = stations.map(s => s[fuel]).filter(Boolean);
  const mn  = prices.length ? Math.min(...prices) : null;
  const mx  = prices.length ? Math.max(...prices) : null;
  const avg = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : null;

  const title = homeLL && radiusKm > 0
    ? `${stations.length} stations dans ${radiusKm} km`
    : `${stations.length} stations — Grand Montréal`;

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHead}>
        <h2>{title}</h2>
      </div>

      <div className={styles.statsBar}>
        <Stat label="Min ¢/L" value={mn != null ? mn.toFixed(1) : '—'} />
        <Stat label="Moy ¢/L" value={avg != null ? avg.toFixed(1) : '—'} />
        <Stat label="Max ¢/L" value={mx != null ? mx.toFixed(1) : '—'} />
        <Stat label="Stations" value={stations.length} />
      </div>

      <div className={styles.stationList}>
        {stations.length === 0 ? (
          <div className={styles.empty}>
            Aucune station dans ce rayon.<br /><br />
            Augmentez le rayon de recherche.
          </div>
        ) : stations.map(s => (
          <StationCard
            key={s.id}
            station={s}
            fuel={fuel}
            min={mn}
            max={mx}
            isActive={selectedId === s.id}
            onSelect={onSelect}
          />
        ))}
      </div>

      <div className={styles.dataNotice}>
        Source réelle:{' '}
        <a href="https://regieessencequebec.ca" target="_blank" rel="noreferrer">
          regieessencequebec.ca
        </a>
      </div>
    </aside>
  );
}

function Stat({ label, value }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statV}>{value}</span>
      <span className={styles.statL}>{label}</span>
    </div>
  );
}

function StationCard({ station: s, fuel, min, max, isActive, onSelect }) {
  const cls = colorClass(s[fuel], min, max);
  return (
    <div
      className={`${styles.card} ${isActive ? styles.active : ''}`}
      onClick={() => onSelect(s.id)}
    >
      <div className={`${styles.pbadge} ${styles[cls]}`}>
        {s[fuel].toFixed(1)}¢
      </div>
      <div className={styles.cinfo}>
        <div className={styles.cname}>{s.brand} — {s.zone}</div>
        <div className={styles.caddr}>{s.address}</div>
        {s.dist != null && (
          <div className={styles.cdist}>📍 {s.dist.toFixed(1)} km</div>
        )}
      </div>
    </div>
  );
}
