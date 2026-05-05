'use client';

import { useMemo } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { useOrders } from '../components/useOrders';
import { ABILITY_STORES, formatCurrency, formatDate } from '@/lib/stores';

export default function StoreDashboardPage() {
  const { orders, markShipped, hydrated } = useOrders();

  const focusStoreId = useMemo(() => {
    if (!hydrated) return ABILITY_STORES[0].id;
    const newest = orders[0];
    return newest?.fulfillingStore.id ?? ABILITY_STORES[0].id;
  }, [orders, hydrated]);

  const store =
    ABILITY_STORES.find((s) => s.id === focusStoreId) ?? ABILITY_STORES[0];
  const myOrders = orders.filter((o) => o.fulfillingStore.id === store.id);
  const newCount = myOrders.filter((o) => o.status === 'NEW').length;
  const totalPayout = myOrders.reduce((sum, o) => sum + o.storePayout, 0);

  return (
    <>
      <SiteHeader />
      <main className="bg-slate-50 flex-1 w-full">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500 mb-1">
                Ability Member Storefront
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                {store.name}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                {store.city}, {store.province} · Store ID{' '}
                <span className="font-mono">{store.id}</span>
              </p>
            </div>
            <div className="flex gap-3">
              <Stat label="New orders" value={String(newCount)} />
              <Stat label="Total orders" value={String(myOrders.length)} />
              <Stat label="Payouts (visible)" value={formatCurrency(totalPayout)} />
            </div>
          </div>

          <div className="rounded-xl border border-slate-300 bg-white overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200 bg-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900 text-sm">
                Orders to fulfill
              </h2>
              <span className="text-xs text-slate-500 font-mono">
                {myOrders.length} record{myOrders.length === 1 ? '' : 's'}
              </span>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr className="text-left">
                  <Th>Order #</Th>
                  <Th>Customer</Th>
                  <Th>Address</Th>
                  <Th>Product</Th>
                  <Th right>Your payout (85%)</Th>
                  <Th>Status</Th>
                  <Th>Action</Th>
                </tr>
              </thead>
              <tbody>
                {myOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                      No orders yet for this store.
                    </td>
                  </tr>
                )}
                {myOrders.map((o) => (
                  <tr key={o.orderId} className="border-t border-slate-200 align-top">
                    <Td mono>{o.orderId}</Td>
                    <Td>
                      <div className="font-medium text-slate-900">{o.customer.name}</div>
                      <div className="text-xs text-slate-500">
                        {formatDate(o.placedAt)}
                      </div>
                    </Td>
                    <Td>{o.customer.address}</Td>
                    <Td>{o.productName}</Td>
                    <Td right>
                      <span className="font-mono">{formatCurrency(o.storePayout)}</span>
                    </Td>
                    <Td>
                      <StatusPill status={o.status} />
                    </Td>
                    <Td>
                      {o.status === 'NEW' ? (
                        <button
                          onClick={() => markShipped(o.orderId)}
                          className="rounded-md bg-slate-900 text-white text-xs font-medium px-3 py-1.5 hover:bg-slate-800"
                        >
                          Mark as Shipped
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500">—</span>
                      )}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-slate-500 mt-4">
            This view automatically focuses on the store fulfilling the most recent
            order. In production each Ability member sees only their own orders.
          </p>
        </div>
      </main>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-300 bg-white px-4 py-3 min-w-[140px]">
      <p className="text-xs uppercase tracking-wider text-slate-500">{label}</p>
      <p className="text-lg font-semibold text-slate-900 font-mono">{value}</p>
    </div>
  );
}

function Th({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return (
    <th
      className={
        'px-4 py-2.5 text-xs uppercase tracking-wider font-medium ' +
        (right ? 'text-right' : '')
      }
    >
      {children}
    </th>
  );
}

function Td({
  children,
  mono,
  right,
}: {
  children: React.ReactNode;
  mono?: boolean;
  right?: boolean;
}) {
  return (
    <td
      className={
        'px-4 py-3 text-slate-800 ' +
        (mono ? 'font-mono text-xs ' : '') +
        (right ? 'text-right' : '')
      }
    >
      {children}
    </td>
  );
}

function StatusPill({ status }: { status: 'NEW' | 'SHIPPED' }) {
  const cls =
    status === 'NEW'
      ? 'bg-amber-100 text-amber-800 border-amber-200'
      : 'bg-emerald-100 text-emerald-800 border-emerald-200';
  return (
    <span
      className={
        'inline-block rounded-md border px-2 py-0.5 text-xs font-medium ' + cls
      }
    >
      {status}
    </span>
  );
}
