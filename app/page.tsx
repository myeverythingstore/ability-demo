'use client';

import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SiteHeader } from './components/SiteHeader';
import { useSimulatedLocation } from './components/useSimulatedLocation';
import { useStoreSelection } from './components/useStoreSelection';
import {
  PRODUCT,
  formatCurrency,
  formatDistance,
  formatShipDays,
  nearestStore,
  storesByDistance,
} from '@/lib/stores';

export default function HomePage() {
  const { location, hydrated: locHydrated } = useSimulatedLocation();
  const { selectedStoreId, setSelectedStoreId, hydrated: selHydrated } =
    useStoreSelection();
  const hydrated = locHydrated && selHydrated;

  const ranked = useMemo(() => storesByDistance(location), [location]);
  const defaultEntry = useMemo(() => nearestStore(location), [location]);
  const defaultId = defaultEntry.store.id;

  const currentEntry =
    (selectedStoreId && ranked.find((r) => r.store.id === selectedStoreId)) ||
    ranked[0];
  const currentStore = currentEntry.store;
  const currentDistance = currentEntry.distanceKm;
  const isOverridden = !!selectedStoreId && selectedStoreId !== defaultId;

  const [open, setOpen] = useState(false);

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
                {hydrated ? currentStore.name : '—'}
              </p>
              <p className="text-sm text-gray-700">
                {hydrated
                  ? `${currentStore.city}, ${currentStore.province} · ${formatDistance(currentDistance)} away · In stock · ${formatShipDays(currentStore.shipDays)}`
                  : 'Calculating distance…'}
              </p>

              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-slate-900"
                aria-expanded={open}
              >
                Change fulfilling store
                <ChevronDown
                  className={
                    'w-4 h-4 transition-transform ' + (open ? 'rotate-180' : '')
                  }
                />
              </button>

              <div
                className={
                  'grid transition-all duration-200 ease-out ' +
                  (open ? 'grid-rows-[1fr] mt-4' : 'grid-rows-[0fr]')
                }
              >
                <div className="overflow-hidden">
                  <ul className="space-y-2">
                    {ranked.map(({ store, distanceKm }) => {
                      const isSelected = store.id === currentStore.id;
                      const isDefault = store.id === defaultId;
                      return (
                        <li key={store.id}>
                          <label
                            className={
                              'flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors ' +
                              (isSelected
                                ? 'border-green-500 bg-green-50'
                                : 'border-gray-200 bg-white hover:bg-slate-50')
                            }
                          >
                            <input
                              type="radio"
                              name="fulfilling-store"
                              value={store.id}
                              checked={isSelected}
                              onChange={() =>
                                setSelectedStoreId(isDefault ? null : store.id)
                              }
                              className="mt-1 accent-green-600"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="font-medium text-slate-900">
                                  {store.name}
                                </span>
                                {isDefault && (
                                  <span className="text-xs font-semibold text-green-700">
                                    [Default]
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">
                                {store.city}, {store.province} ·{' '}
                                {formatDistance(distanceKm)} · ★{store.rating.toFixed(1)} ·{' '}
                                {formatShipDays(store.shipDays)}
                              </p>
                            </div>
                          </label>
                        </li>
                      );
                    })}
                  </ul>

                  {isOverridden && (
                    <button
                      type="button"
                      onClick={() => setSelectedStoreId(null)}
                      className="mt-3 text-xs text-slate-600 hover:text-slate-900 underline underline-offset-2"
                    >
                      Reset to default
                    </button>
                  )}
                </div>
              </div>

              <p className="text-xs text-gray-500 mt-3">
                {isOverridden
                  ? 'Customer override — order will ship from the store you selected.'
                  : 'Default: closest Ability member store with stock on hand.'}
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
            Each order is matched to the nearest store with on-hand inventory —
            customers can override.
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
