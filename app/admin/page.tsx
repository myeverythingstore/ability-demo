'use client';

import { useMemo } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { useOrders } from '../components/useOrders';
import { ABILITY_STORES, RoutedBy, formatCurrency, formatDate } from '@/lib/stores';

export default function AdminPage() {
  const { orders, hydrated } = useOrders();

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = orders.filter((o) => {
      const d = new Date(o.placedAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const gmv = orders.reduce((s, o) => s + o.price, 0);
    const commission = orders.reduce((s, o) => s + o.mesCommission, 0);
    const payouts = orders.reduce((s, o) => s + o.storePayout, 0);
    const customerRouted = orders.filter((o) => o.routedBy === 'customer').length;
    const overrideRate = orders.length === 0 ? 0 : customerRouted / orders.length;
    return {
      thisMonthCount: thisMonth.length,
      gmv,
      commission,
      payouts,
      customerRouted,
      overrideRate,
    };
  }, [orders]);

  const storeBreakdown = useMemo(() => {
    return ABILITY_STORES.map((s) => {
      const list = orders.filter((o) => o.fulfillingStore.id === s.id);
      return {
        store: s,
        count: list.length,
        gmv: list.reduce((sum, o) => sum + o.price, 0),
      };
    });
  }, [orders]);

  return (
    <>
      <SiteHeader />
      <main className="bg-slate-50 flex-1 w-full">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <div className="mb-6">
            <p className="text-xs uppercase tracking-wider text-slate-500 mb-1">
              MES Operations
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Network admin — all stores
            </h1>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-3">
            <Kpi label="Orders this month" value={String(stats.thisMonthCount)} />
            <Kpi label="Total GMV" value={formatCurrency(stats.gmv)} />
            <Kpi
              label="MES commission (15%)"
              value={formatCurrency(stats.commission)}
            />
            <Kpi label="Store payouts (85%)" value={formatCurrency(stats.payouts)} />
          </div>
          <p className="text-xs text-slate-500 mb-6">
            Customer override rate:{' '}
            <span className="font-mono text-slate-700">
              {Math.round(stats.overrideRate * 100)}%
            </span>{' '}
            ({stats.customerRouted} of {orders.length}) chose a non-default
            fulfilling store.
          </p>

          <div className="grid gap-6 lg:grid-cols-3">
            <section className="lg:col-span-2 rounded-xl border border-slate-300 bg-white overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-200 bg-slate-100 flex items-center justify-between">
                <h2 className="font-semibold text-slate-900 text-sm">
                  Order ledger — all members
                </h2>
                <span className="text-xs text-slate-500 font-mono">
                  {orders.length} record{orders.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr className="text-left">
                      <Th>Order #</Th>
                      <Th>Fulfilling store</Th>
                      <Th>Customer city</Th>
                      <Th>Routed</Th>
                      <Th right>Total</Th>
                      <Th right>MES 15%</Th>
                      <Th right>Store 85%</Th>
                      <Th>Status</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {hydrated &&
                      orders.map((o) => (
                        <tr
                          key={o.orderId}
                          className="border-t border-slate-200 align-top"
                        >
                          <Td mono>{o.orderId}</Td>
                          <Td>
                            <div className="text-slate-900">
                              {o.fulfillingStore.name}
                            </div>
                            <div className="text-xs text-slate-500">
                              {formatDate(o.placedAt)}
                            </div>
                          </Td>
                          <Td>
                            {o.customer.city}, {o.customer.province}
                          </Td>
                          <Td>
                            <RoutedPill routedBy={o.routedBy} />
                          </Td>
                          <Td right mono>
                            {formatCurrency(o.price)}
                          </Td>
                          <Td right mono>
                            {formatCurrency(o.mesCommission)}
                          </Td>
                          <Td right mono>
                            {formatCurrency(o.storePayout)}
                          </Td>
                          <Td>
                            <StatusPill status={o.status} />
                          </Td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-xl border border-slate-300 bg-white overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-200 bg-slate-100">
                <h2 className="font-semibold text-slate-900 text-sm">
                  Volume by member store
                </h2>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr className="text-left">
                    <Th>Store</Th>
                    <Th right>Orders</Th>
                    <Th right>GMV</Th>
                  </tr>
                </thead>
                <tbody>
                  {storeBreakdown.map((row) => (
                    <tr
                      key={row.store.id}
                      className="border-t border-slate-200 align-top"
                    >
                      <Td>
                        <div className="text-slate-900">{row.store.name}</div>
                        <div className="text-xs text-slate-500">
                          {row.store.city}, {row.store.province}
                        </div>
                      </Td>
                      <Td right mono>
                        {row.count}
                      </Td>
                      <Td right mono>
                        {formatCurrency(row.gmv)}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>

          <p className="text-xs text-slate-500 mt-4">
            Demo data: a handful of seeded historical orders plus any orders placed
            in this browser session.
          </p>
        </div>
      </main>
    </>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-300 bg-white p-5">
      <p className="text-xs uppercase tracking-wider text-slate-500 mb-1">{label}</p>
      <p className="text-2xl font-semibold text-slate-900 font-mono">{value}</p>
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

function RoutedPill({ routedBy }: { routedBy: RoutedBy }) {
  const isAuto = routedBy === 'auto';
  const cls = isAuto
    ? 'bg-slate-100 text-slate-700 border-slate-200'
    : 'bg-indigo-100 text-indigo-800 border-indigo-200';
  return (
    <span
      className={
        'inline-block rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ' +
        cls
      }
    >
      {isAuto ? 'Auto (closest)' : 'Customer chose'}
    </span>
  );
}
