/**
 * useStations.js — Hook personnalisé pour filtrer et trier les stations.
 * Remplace la fonction refresh() de app.js vanilla.
 */

import { useMemo } from 'react';
import { haversine } from '../utils';

export function useStations(allStations, { fuel, homeLL, radiusKm }) {
  return useMemo(() => {
    // 1. Annoter avec la distance
    let stations = allStations.map(s => ({
      ...s,
      dist: homeLL ? haversine(homeLL.lat, homeLL.lng, s.lat, s.lng) : null,
    }));

    // 2. Filtrer : seulement les stations avec le carburant sélectionné
    stations = stations.filter(s => s[fuel] != null);

    // 3. Filtrer : par rayon si une position est définie
    if (homeLL && radiusKm > 0) {
      stations = stations.filter(s => s.dist <= radiusKm);
    }

    // 4. Trier : moins cher en premier
    stations.sort((a, b) => a[fuel] - b[fuel]);

    return stations;
  }, [allStations, fuel, homeLL, radiusKm]);
}
