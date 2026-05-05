'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { SiteHeader } from './components/SiteHeader';
import { useSimulatedLocation } from './components/useSimulatedLocation';
import { PRODUCT, formatCurrency, nearestStore } from '@/lib/stores';

export default function HomePage() {
  const { location, hydrated } = useSimulatedLocation();
  const { store, distanceKm } = useMemo(() => nearestStore(location), [location]);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 py-10 flex-1 w-full">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="w-full overflow-hidden rounded-lg bg-slate-50 flex items-center justify-center p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://yaletownmedical.ca/cdn/shop/files/RAISED_TOILET_SEAT_W_ARMS_3.5_600LBS._BARIATRIC_G4-300BHRX1.jpg?v=1740170266&width=990"
                alt="Bariatric Raised Toilet Seat with Arms - 4 inch"
                className="w-full max-h-[400px] object-contain"
              />
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">
                Mobility &amp; Bath Safety
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                {PRODUCT.name}
              </h1>
              <p className="mt-3 text-2xl font-semibold text-slate-900">
                {formatCurrency(PRODUCT.price)}
              </p>
            </div>

            <p className="text-gray-700 leading-relaxed">{PRODUCT.description}</p>

            <ul className="text-sm text-gray-700 space-y-1.5 list-disc pl-5">
              {PRODUCT.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>

            <div
              className="rounded-xl border border-green-200 bg-green-50 p-5"
              data-testid="ships-from"
            >
              <p className="text-xs uppercase tracking-wider text-green-800 mb-1">
                Ships from
              </p>
              <p className="font-semibold text-slate-900">
                {hydrated ? store.name : '—'}
              </p>
              <p className="text-sm text-gray-700">
                {hydrated
                  ? `${store.city}, ${store.province} — ${Math.round(
                      distanceKm,
                    )} km from ${location.city}`
                  : 'Calculating distance…'}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Order routed automatically to the nearest Ability member store with
                stock on hand.
              </p>
            </div>

            <Link
              href="/checkout"
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 text-white text-sm font-medium px-5 py-3 hover:bg-slate-800 transition-colors"
            >
              Add to Cart &amp; Checkout
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <Card title="250 member stores">
            One catalog, fulfilled by the Ability member closest to your customer.
          </Card>
          <Card title="Geo-routed at checkout">
            Each order is matched to the nearest store with on-hand inventory.
          </Card>
          <Card title="85% to the store">
            Members keep the majority of the sale. MES handles storefront, payments
            and routing.
          </Card>
        </div>
      </main>
      <footer className="border-t border-gray-200 py-6 text-center text-xs text-gray-500">
        My Everything Store demo · For Ability Members buying group review
      </footer>
    </>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <p className="font-semibold text-slate-900 mb-1">{title}</p>
      <p className="text-sm text-gray-600">{children}</p>
    </div>
  );
}
