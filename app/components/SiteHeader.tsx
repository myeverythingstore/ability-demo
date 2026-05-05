'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SIMULATED_CITIES } from '@/lib/stores';
import { useSimulatedLocation } from './useSimulatedLocation';

export function SiteHeader() {
  const pathname = usePathname();
  const { location, setLocation } = useSimulatedLocation();
  const isBackOffice = pathname?.startsWith('/admin') || pathname?.startsWith('/store-dashboard');

  return (
    <header
      className={
        'border-b ' +
        (isBackOffice
          ? 'border-slate-300 bg-slate-100'
          : 'border-gray-200 bg-white')
      }
    >
      <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://myeverythingstore.ca/cdn/shop/files/New_Logo_Store.jpg?v=1733245396&width=200"
            alt="My Everything Store"
            className="h-8 md:h-10 w-auto"
          />
          {isBackOffice && (
            <span className="text-xs uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 text-white">
              {pathname?.startsWith('/admin') ? 'Admin' : 'Seller'}
            </span>
          )}
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          {!isBackOffice && (
            <label className="flex items-center gap-2">
              <span className="text-gray-500">Simulate location</span>
              <select
                value={location.label}
                onChange={(e) => {
                  const next = SIMULATED_CITIES.find((c) => c.label === e.target.value);
                  if (next) setLocation(next);
                }}
                className="rounded-lg border border-gray-300 px-2 py-1 text-sm bg-white"
              >
                {SIMULATED_CITIES.map((c) => (
                  <option key={c.label} value={c.label}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Link
            href="/store-dashboard"
            className="text-gray-500 hover:text-gray-900"
          >
            Seller
          </Link>
          <Link href="/admin" className="text-gray-500 hover:text-gray-900">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
