'use client';

import { useCallback, useEffect, useState } from 'react';
import { SIMULATED_CITIES, SimulatedCity } from '@/lib/stores';

const KEY = 'mes_simulated_location';
const EVENT = 'mes:location-changed';

const DEFAULT = SIMULATED_CITIES[0];

function readStoredLocation(): SimulatedCity {
  if (typeof window === 'undefined') return DEFAULT;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    const parsed = JSON.parse(raw) as SimulatedCity;
    const match = SIMULATED_CITIES.find((c) => c.label === parsed.label);
    return match ?? DEFAULT;
  } catch {
    return DEFAULT;
  }
}

export function useSimulatedLocation() {
  const [location, setLocationState] = useState<SimulatedCity>(DEFAULT);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setLocationState(readStoredLocation());
    setHydrated(true);
    const handler = () => setLocationState(readStoredLocation());
    window.addEventListener(EVENT, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(EVENT, handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const setLocation = useCallback((next: SimulatedCity) => {
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
    setLocationState(next);
  }, []);

  return { location, setLocation, hydrated };
}
