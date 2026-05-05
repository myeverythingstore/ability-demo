'use client';

import { useCallback, useEffect, useState } from 'react';

const KEY = 'mes_selected_store_id';
const EVENT = 'mes:selected-store-changed';
const LOCATION_EVENT = 'mes:location-changed';

function readStoredId(): string | null {
  if (typeof window === 'undefined') return null;
  return window.sessionStorage.getItem(KEY);
}

export function useStoreSelection() {
  const [selectedStoreId, setSelectedStoreIdState] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSelectedStoreIdState(readStoredId());
    setHydrated(true);

    const handler = () => setSelectedStoreIdState(readStoredId());
    const onLocationChange = () => {
      window.sessionStorage.removeItem(KEY);
      setSelectedStoreIdState(null);
    };

    window.addEventListener(EVENT, handler);
    window.addEventListener('storage', handler);
    window.addEventListener(LOCATION_EVENT, onLocationChange);
    return () => {
      window.removeEventListener(EVENT, handler);
      window.removeEventListener('storage', handler);
      window.removeEventListener(LOCATION_EVENT, onLocationChange);
    };
  }, []);

  const setSelectedStoreId = useCallback((id: string | null) => {
    if (id) {
      window.sessionStorage.setItem(KEY, id);
    } else {
      window.sessionStorage.removeItem(KEY);
    }
    window.dispatchEvent(new Event(EVENT));
    setSelectedStoreIdState(id);
  }, []);

  return { selectedStoreId, setSelectedStoreId, hydrated };
}
