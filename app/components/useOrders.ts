'use client';

import { useCallback, useEffect, useState } from 'react';
import { Order, SEEDED_ORDERS } from '@/lib/stores';

const KEY = 'mes_orders_v2';
const LATEST_KEY = 'mes_latest_order_id';
const EVENT = 'mes:orders-changed';

function readOrders(): Order[] {
  if (typeof window === 'undefined') return SEEDED_ORDERS;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return SEEDED_ORDERS;
    return JSON.parse(raw) as Order[];
  } catch {
    return SEEDED_ORDERS;
  }
}

function writeOrders(orders: Order[]) {
  window.sessionStorage.setItem(KEY, JSON.stringify(orders));
  window.dispatchEvent(new Event(EVENT));
}

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>(SEEDED_ORDERS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!window.sessionStorage.getItem(KEY)) {
      writeOrders(SEEDED_ORDERS);
    }
    setOrders(readOrders());
    setHydrated(true);
    const handler = () => setOrders(readOrders());
    window.addEventListener(EVENT, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(EVENT, handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const addOrder = useCallback((order: Order) => {
    const next = [order, ...readOrders()];
    writeOrders(next);
    window.sessionStorage.setItem(LATEST_KEY, order.orderId);
  }, []);

  const markShipped = useCallback((orderId: string) => {
    const next = readOrders().map((o) =>
      o.orderId === orderId ? { ...o, status: 'SHIPPED' as const } : o,
    );
    writeOrders(next);
  }, []);

  return { orders, addOrder, markShipped, hydrated };
}

export function getLatestOrderId(): string | null {
  if (typeof window === 'undefined') return null;
  return window.sessionStorage.getItem(LATEST_KEY);
}
