/**
 * Header.jsx — Logo, recherche postale, bouton GPS, onglets carburant, rayon, statut.
 */

import { useState } from 'react';
import { geocodePostal, getGPSLocation } from '../services/geocoder';
import styles from './Header.module.css';

export function Header({ fuel, radiusKm, status, onFuelChange, onRadiusChange, onLocationFound }) {
  const [postalInput, setPostalInput] = useState('');
  const [loading, setLoading]         = useState(false);
  const [gpsLoading, setGpsLoading]   = useState(false);

  async function handlePostalSubmit(e) {
    e.preventDefault();
    if (!postalInput.trim()) return;
    setLoading(true);
    try {
      const result = await geocodePostal(postalInput);
      onLocationFound(result);
    } catch {
      onLocationFound(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleGPS() {
    setGpsLoading(true);
    try {
      const result = await getGPSLocation();
      onLocationFound(result);
    } catch (err) {
      onLocationFound(null, err.message);
    } finally {
      setGpsLoading(false);
    }
  }

  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <span className={styles.logoIcon}>⛽</span>
        <h1>PetroScan<span>MTL</span></h1>
      </div>

      <form className={styles.postalForm} onSubmit={handlePostalSubmit}>
        <span>📍</span>
        <input
          type="text"
          value={postalInput}
          onChange={e => setPostalInput(e.target.value.toUpperCase())}
          placeholder="Code postal  ex: H2X 1Y6"
          maxLength={7}
          autoComplete="off"
        />
        <button type="submit" disabled={loading || gpsLoading}>
          {loading ? '…' : 'Chercher'}
        </button>
      </form>

      <button
        className={styles.gpsBtn}
        onClick={handleGPS}
        disabled={loading || gpsLoading}
        title="Utiliser ma position GPS"
      >
        {gpsLoading ? '…' : '🎯 GPS'}
      </button>

      <div className={styles.fuelTabs}>
        {[
          { key: 'r', label: 'Régulier' },
          { key: 's', label: 'Super' },
          { key: 'd', label: 'Diesel' },
        ].map(({ key, label }) => (
          <button
            key={key}
            className={`${styles.fuelTab} ${fuel === key ? styles.active : ''}`}
            onClick={() => onFuelChange(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={styles.radiusWrap}>
        <span>Rayon</span>
        <select value={radiusKm} onChange={e => onRadiusChange(Number(e.target.value))}>
          <option value={0}>Tout</option>
          <option value={2}>2 km</option>
          <option value={5}>5 km</option>
          <option value={10}>10 km</option>
          <option value={20}>20 km</option>
        </select>
      </div>

      <div className={styles.statusPill}>
        <div className={styles.dot} />
        <span>{status}</span>
      </div>
    </header>
  );
}
