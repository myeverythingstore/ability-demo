# Ability Members — My Everything Store demo

A disposable Next.js prototype built to record a video for a meeting with the
head of the Ability Members buying group. It illustrates how **My Everything
Store** would fulfill orders across **250 Ability member stores** by
geo-routing each order to the closest member with stock on hand.

This is **not** connected to any production system. There is no database, no
auth, and no payment processing. All data lives in `lib/stores.ts` and the
browser's `sessionStorage`.

## Stack

- Next.js 16 (App Router) + React 19
- Tailwind CSS v4
- TypeScript
- Deploy target: Vercel

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Pages

| Route              | Purpose                                                                 |
| ------------------ | ----------------------------------------------------------------------- |
| `/`                | Single product page with a "Simulate location" dropdown (top right).    |
| `/checkout`        | Cart, customer info pre-filled from the simulated city, order summary.  |
| `/order-confirmed` | Thank-you page showing the order ID, fulfilling store, est. ship date.  |
| `/store-dashboard` | Mock seller view for the most recently fulfilling Ability member.       |
| `/admin`           | Mock MES network admin view — KPIs and full order ledger, all stores.   |

## How geo-routing works

`lib/stores.ts` holds five Ability member stores with `lat`/`lng`. The
"Simulate location" dropdown sets a customer point, and `nearestStore()` picks
the closest member by Haversine distance. The "Ships from" panel on `/` and
the "Fulfilled by" panel on `/checkout` and `/order-confirmed` reflect that
choice.

## How to swap in real store data

Everything is in **`lib/stores.ts`**:

1. **`ABILITY_STORES`** — replace the 5 demo stores with the real members.
   Each entry needs `id`, `name`, `city`, `province`, `address`, `lat`, `lng`.
   The full 250-member list can be dropped in here without other changes.
2. **`SIMULATED_CITIES`** — the dropdown options. Add or change the cities
   you want to demo from.
3. **`PRODUCT`** — change the product name, price, description, bullets, and
   image (drop a new file into `public/`).
4. **`SEEDED_ORDERS`** — fake historical orders so `/admin` looks populated.
   Adjust freely, or empty the array if you want a clean slate.
5. **`COMMISSION_RATE`** — currently 0.15 (MES takes 15%, store keeps 85%).

No other file references store data directly — everything imports from
`lib/stores.ts`.

## Recording script

The whole demo is six steps:

1. Open `/` with **Toronto, ON** selected — the "Ships from" panel reads
   *Amherstburg Home Health & Medical Supplies, ~349 km from you*.
2. Switch the dropdown to **Calgary, AB** — the panel updates to
   *Advantage Home Health Solutions, ~6 km from you*.
3. Click **Add to Cart & Checkout**, then **Place Order** on the checkout page.
4. Land on `/order-confirmed` — read out the **Fulfilled by** store name and
   the order ID.
5. Open `/store-dashboard` in a new tab — the new order appears at the top
   for the Calgary store, status `NEW`, with the 85% payout amount.
6. Open `/admin` in a new tab — the order shows in the master ledger with
   the 15% commission line item, and KPIs at the top reflect the new GMV.

> Tip: open `/store-dashboard` and `/admin` in the **same** browser tab the
> order was placed in — orders are kept in `sessionStorage`, which is
> per-tab. Use Duplicate Tab (or middle-click the nav links) to keep state.

## What this prototype intentionally does *not* do

- No real payment — "Place Order" just persists the order to `sessionStorage`.
- No auth — `/admin` and `/store-dashboard` are open URLs.
- No database — refresh the tab and live orders go away (seeded ones return).
- No inventory check — the nearest store is picked unconditionally.
- No shipping carrier integration — "estimated ship date" is +2 days.

## Project layout

```
app/
  page.tsx                product page
  checkout/page.tsx
  order-confirmed/page.tsx
  store-dashboard/page.tsx
  admin/page.tsx
  components/
    SiteHeader.tsx        shared header + simulate-location dropdown
    useSimulatedLocation.ts
    useOrders.ts          sessionStorage-backed order store
lib/
  stores.ts               all data + Haversine helpers + Order type
public/
  product.svg             product image placeholder
```
