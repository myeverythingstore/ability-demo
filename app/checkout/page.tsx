'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { useSimulatedLocation } from '../components/useSimulatedLocation';
import { useOrders } from '../components/useOrders';
import {
  PRODUCT,
  buildOrder,
  formatCurrency,
  nearestStore,
} from '@/lib/stores';

export default function CheckoutPage() {
  const router = useRouter();
  const { location, hydrated } = useSimulatedLocation();
  const { addOrder } = useOrders();
  const { store } = useMemo(() => nearestStore(location), [location]);

  const [name, setName] = useState('Pat Customer');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');

  const effectiveCity = city || location.city;
  const effectiveAddress =
    address ||
    `123 Main Street, ${location.city}, ${location.province}`;

  const handlePlace = () => {
    const order = buildOrder({
      customer: {
        name,
        city: effectiveCity,
        province: location.province,
        address: effectiveAddress,
      },
      fulfillingStore: store,
    });
    addOrder(order);
    router.push('/order-confirmed');
  };

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 py-10 flex-1 w-full">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mb-6">
          Checkout
        </h1>

        <div className="grid gap-6 md:grid-cols-3">
          <section className="md:col-span-2 space-y-6">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="font-semibold mb-4">Cart</h2>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg bg-slate-50 border border-gray-200 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-slate-900">{PRODUCT.name}</p>
                  <p className="text-sm text-gray-500">Qty 1</p>
                </div>
                <p className="font-semibold">{formatCurrency(PRODUCT.price)}</p>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="font-semibold mb-4">Customer info</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                </Field>
                <Field label="City">
                  <input
                    value={hydrated ? (city || location.city) : ''}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                </Field>
                <Field label="Shipping address" full>
                  <input
                    placeholder={
                      hydrated
                        ? `123 Main Street, ${location.city}, ${location.province}`
                        : ''
                    }
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                </Field>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                Pre-filled from your simulated location. Edit anything for the demo.
              </p>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="font-semibold mb-4">Order summary</h2>
              <div className="text-sm space-y-2">
                <Row label="Subtotal" value={formatCurrency(PRODUCT.price)} />
                <Row label="Shipping" value="Free" />
                <div className="border-t border-gray-200 my-2" />
                <Row
                  label="Total"
                  value={formatCurrency(PRODUCT.price)}
                  bold
                />
              </div>
            </div>

            <div className="rounded-xl border border-green-200 bg-green-50 p-5">
              <p className="text-xs uppercase tracking-wider text-green-800 mb-1">
                Fulfilled by
              </p>
              <p className="font-semibold text-slate-900">
                {hydrated ? store.name : '—'}
              </p>
              <p className="text-sm text-gray-700 mt-1">
                {hydrated ? `${store.city}, ${store.province}` : ''}
              </p>
            </div>

            <button
              onClick={handlePlace}
              disabled={!hydrated}
              className="w-full rounded-lg bg-slate-900 text-white text-sm font-medium px-5 py-3 hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              Place Order
            </button>
            <p className="text-xs text-gray-500 text-center">
              Demo only — no payment is collected.
            </p>
          </aside>
        </div>
      </main>
    </>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <label className={'block ' + (full ? 'sm:col-span-2' : '')}>
      <span className="block text-xs uppercase tracking-wider text-gray-500 mb-1">
        {label}
      </span>
      {children}
    </label>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-600">{label}</span>
      <span className={bold ? 'font-semibold text-slate-900' : ''}>{value}</span>
    </div>
  );
}
