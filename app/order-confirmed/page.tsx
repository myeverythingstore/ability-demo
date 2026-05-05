'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { getLatestOrderId, useOrders } from '../components/useOrders';
import { Order, formatCurrency, formatDate } from '@/lib/stores';

export default function OrderConfirmedPage() {
  const { orders, hydrated } = useOrders();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    const id = getLatestOrderId();
    setOrder(orders.find((o) => o.orderId === id) ?? orders[0] ?? null);
  }, [orders, hydrated]);

  const shipBy = order
    ? new Date(new Date(order.placedAt).getTime() + 2 * 24 * 60 * 60 * 1000).toISOString()
    : null;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-12 flex-1 w-full">
        <div className="rounded-xl border border-green-200 bg-green-50 p-6 mb-6">
          <p className="text-xs uppercase tracking-wider text-green-800 mb-1">
            Thanks for your order
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Your order is on its way
          </h1>
        </div>

        {order ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-5">
            <Row label="Order #" value={order.orderId} mono />
            <Row label="Product" value={order.productName} />
            <Row label="Total" value={formatCurrency(order.price)} />
            <div className="border-t border-gray-200 pt-5">
              <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">
                Fulfilled by
              </p>
              <p className="font-semibold text-slate-900">
                {order.fulfillingStore.name}
              </p>
              <p className="text-sm text-gray-700">
                {order.fulfillingStore.address}
              </p>
            </div>
            <Row
              label="Estimated ship date"
              value={shipBy ? formatDate(shipBy) : '—'}
            />
            <Row
              label="Shipping to"
              value={`${order.customer.name} — ${order.customer.address}`}
            />
          </div>
        ) : hydrated ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-gray-600">
            No order found. <Link href="/" className="underline">Return to product</Link>.
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/store-dashboard"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-50"
          >
            Open seller dashboard
          </Link>
          <Link
            href="/admin"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-50"
          >
            Open MES admin
          </Link>
          <Link
            href="/"
            className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm hover:bg-slate-800"
          >
            Back to store
          </Link>
        </div>
      </main>
    </>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">{label}</p>
      <p className={'text-slate-900 ' + (mono ? 'font-mono text-sm' : '')}>{value}</p>
    </div>
  );
}
