export type AbilityStore = {
  id: string;
  name: string;
  city: string;
  province: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  shipDays: number;
};

export const ABILITY_STORES: AbilityStore[] = [
  {
    id: 'amh-1',
    name: 'Amherstburg Home Health & Medical Supplies',
    city: 'Amherstburg',
    province: 'ON',
    address: '264 Sandwich St S, Amherstburg, ON N9V 2A5',
    lat: 42.1014,
    lng: -83.1097,
    rating: 4.7,
    shipDays: 3,
  },
  {
    id: 'adv-1',
    name: 'Advantage Home Health Solutions',
    city: 'Calgary',
    province: 'AB',
    address: '5403 Crowchild Trail NW, Calgary, AB T3B 4Z1',
    lat: 51.0764,
    lng: -114.1380,
    rating: 4.8,
    shipDays: 1,
  },
  {
    id: 'fam-1',
    name: 'Family 1st Medical',
    city: 'Halifax',
    province: 'NS',
    address: '210 Wyse Rd, Dartmouth, NS B3A 1M9',
    lat: 44.6707,
    lng: -63.5775,
    rating: 4.6,
    shipDays: 4,
  },
  {
    id: 'bcm-1',
    name: 'BC Medequip Home Health Care',
    city: 'Vancouver',
    province: 'BC',
    address: '3030 Lougheed Hwy, Coquitlam, BC V3B 6S5',
    lat: 49.2486,
    lng: -122.8810,
    rating: 4.8,
    shipDays: 2,
  },
  {
    id: 'hom-1',
    name: 'HomEquip',
    city: 'Winnipeg',
    province: 'MB',
    address: '1853 Grant Ave, Winnipeg, MB R3N 1Z2',
    lat: 49.8638,
    lng: -97.2080,
    rating: 4.9,
    shipDays: 2,
  },
];

export function getStoreById(id: string): AbilityStore | undefined {
  return ABILITY_STORES.find((s) => s.id === id);
}

export type SimulatedCity = {
  label: string;
  city: string;
  province: string;
  lat: number;
  lng: number;
};

export const SIMULATED_CITIES: SimulatedCity[] = [
  { label: 'Toronto, ON', city: 'Toronto', province: 'ON', lat: 43.6532, lng: -79.3832 },
  { label: 'Calgary, AB', city: 'Calgary', province: 'AB', lat: 51.0447, lng: -114.0719 },
  { label: 'Halifax, NS', city: 'Halifax', province: 'NS', lat: 44.6488, lng: -63.5752 },
  { label: 'Vancouver, BC', city: 'Vancouver', province: 'BC', lat: 49.2827, lng: -123.1207 },
  { label: 'Winnipeg, MB', city: 'Winnipeg', province: 'MB', lat: 49.8951, lng: -97.1384 },
];

export const PRODUCT = {
  id: 'btr-rts-4',
  name: 'Bariatric Raised Toilet Seat with Arms — 4 inch',
  price: 129.99,
  description:
    'Heavy-duty raised toilet seat with padded armrests for added stability. Supports up to 500 lb. Tool-free installation fits most standard and elongated toilets. Locks securely in place with adjustable side clamps.',
  image: '/product.svg',
  bullets: [
    '4" added seat height for safer transfers',
    'Padded armrests with 26" outer width',
    '500 lb weight capacity',
    'Tool-free clamp installation',
    'Easy to clean antimicrobial finish',
  ],
};

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function nearestStore(point: { lat: number; lng: number }): {
  store: AbilityStore;
  distanceKm: number;
} {
  let best = ABILITY_STORES[0];
  let bestDist = haversineKm(point, best);
  for (const s of ABILITY_STORES.slice(1)) {
    const d = haversineKm(point, s);
    if (d < bestDist) {
      best = s;
      bestDist = d;
    }
  }
  return { store: best, distanceKm: bestDist };
}

export function storesByDistance(point: {
  lat: number;
  lng: number;
}): { store: AbilityStore; distanceKm: number }[] {
  return ABILITY_STORES.map((store) => ({
    store,
    distanceKm: haversineKm(point, store),
  })).sort((a, b) => a.distanceKm - b.distanceKm);
}

export type RoutedBy = 'auto' | 'customer';

export type Order = {
  orderId: string;
  productId: string;
  productName: string;
  price: number;
  customer: { name: string; city: string; province: string; address: string };
  fulfillingStore: AbilityStore;
  mesCommission: number;
  storePayout: number;
  status: 'NEW' | 'SHIPPED';
  routedBy: RoutedBy;
  placedAt: string;
};

export const COMMISSION_RATE = 0.15;

export function buildOrder(input: {
  customer: { name: string; city: string; province: string; address: string };
  fulfillingStore: AbilityStore;
  routedBy: RoutedBy;
}): Order {
  const orderId = `MES-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
  const price = PRODUCT.price;
  const mesCommission = +(price * COMMISSION_RATE).toFixed(2);
  const storePayout = +(price - mesCommission).toFixed(2);
  return {
    orderId,
    productId: PRODUCT.id,
    productName: PRODUCT.name,
    price,
    customer: input.customer,
    fulfillingStore: input.fulfillingStore,
    mesCommission,
    storePayout,
    status: 'NEW',
    routedBy: input.routedBy,
    placedAt: new Date().toISOString(),
  };
}

const seedDate = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(10 + daysAgo, 30, 0, 0);
  return d.toISOString();
};

export const SEEDED_ORDERS: Order[] = [
  {
    orderId: 'MES-LX91A2-7K3D',
    productId: PRODUCT.id,
    productName: PRODUCT.name,
    price: PRODUCT.price,
    customer: {
      name: 'Margaret Chen',
      city: 'Mississauga',
      province: 'ON',
      address: '482 Burnhamthorpe Rd W, Mississauga, ON L5B 3C6',
    },
    fulfillingStore: ABILITY_STORES[0],
    mesCommission: 19.5,
    storePayout: 110.49,
    status: 'SHIPPED',
    routedBy: 'auto',
    placedAt: seedDate(8),
  },
  {
    orderId: 'MES-LX8YBR-2P9Q',
    productId: PRODUCT.id,
    productName: PRODUCT.name,
    price: PRODUCT.price,
    customer: {
      name: 'David Thompson',
      city: 'Edmonton',
      province: 'AB',
      address: '10220 103 Ave NW, Edmonton, AB T5J 0K4',
    },
    fulfillingStore: ABILITY_STORES[1],
    mesCommission: 19.5,
    storePayout: 110.49,
    status: 'SHIPPED',
    routedBy: 'auto',
    placedAt: seedDate(5),
  },
  {
    orderId: 'MES-LX7Q4F-MN3X',
    productId: PRODUCT.id,
    productName: PRODUCT.name,
    price: PRODUCT.price,
    customer: {
      name: 'Sarah MacDonald',
      city: 'Dartmouth',
      province: 'NS',
      address: '15 Albro Lake Rd, Dartmouth, NS B3A 3X8',
    },
    fulfillingStore: ABILITY_STORES[2],
    mesCommission: 19.5,
    storePayout: 110.49,
    status: 'SHIPPED',
    routedBy: 'auto',
    placedAt: seedDate(3),
  },
  {
    orderId: 'MES-LX6FZ1-VK8L',
    productId: PRODUCT.id,
    productName: PRODUCT.name,
    price: PRODUCT.price,
    customer: {
      name: 'Jasper Singh',
      city: 'Surrey',
      province: 'BC',
      address: '13450 102 Ave, Surrey, BC V3T 5X3',
    },
    fulfillingStore: ABILITY_STORES[3],
    mesCommission: 19.5,
    storePayout: 110.49,
    status: 'NEW',
    routedBy: 'auto',
    placedAt: seedDate(1),
  },
  {
    orderId: 'MES-LX5BC8-RT2W',
    productId: PRODUCT.id,
    productName: PRODUCT.name,
    price: PRODUCT.price,
    customer: {
      name: 'Linda Kowalski',
      city: 'Brandon',
      province: 'MB',
      address: '824 Rosser Ave, Brandon, MB R7A 0L1',
    },
    fulfillingStore: ABILITY_STORES[4],
    mesCommission: 19.5,
    storePayout: 110.49,
    status: 'NEW',
    routedBy: 'auto',
    placedAt: seedDate(0),
  },
  {
    orderId: 'MES-LX4WP3-DK7N',
    productId: PRODUCT.id,
    productName: PRODUCT.name,
    price: PRODUCT.price,
    customer: {
      name: 'Robert Hayes',
      city: 'London',
      province: 'ON',
      address: '511 Wellington St, London, ON N6A 3P2',
    },
    fulfillingStore: ABILITY_STORES[1],
    mesCommission: 19.5,
    storePayout: 110.49,
    status: 'SHIPPED',
    routedBy: 'customer',
    placedAt: seedDate(2),
  },
];

export function formatCurrency(n: number): string {
  return n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD' });
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDistance(km: number): string {
  if (km < 100) return `${Math.round(km)} km`;
  return `${Math.round(km).toLocaleString('en-CA')} km`;
}

export function formatShipDays(days: number): string {
  return `Ships in ${days} day${days === 1 ? '' : 's'}`;
}
