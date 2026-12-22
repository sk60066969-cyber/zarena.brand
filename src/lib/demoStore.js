// -----------------------------------------------------------------------------
// Demo store — a localStorage stand-in used ONLY when Supabase is unconfigured.
// It exists so the design can be reviewed immediately. It is not a backend:
// data lives in one browser, "accounts" are not authenticated, and nothing is
// shared between devices. Configure Supabase before taking real orders.
// -----------------------------------------------------------------------------
import { demoCategories, demoProducts, demoCoupons, demoReviews } from '../data/demoCatalog';

const KEY = 'zarena.demo.v1';
const uid = () =>
  (globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`);

const blank = () => ({
  categories: structuredClone(demoCategories),
  products: structuredClone(demoProducts),
  coupons: structuredClone(demoCoupons),
  reviews: structuredClone(demoReviews),
  orders: [],
  wishlist: [],
  users: [],
  session: null,
  seq: 1001,
});

let cache = null;

export function db() {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...blank(), ...JSON.parse(raw) } : blank();
  } catch {
    cache = blank();
  }
  return cache;
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* quota or private mode — the session still works in memory */
  }
  return cache;
}

export function resetDemo() {
  cache = blank();
  save();
  return cache;
}

export { uid };

/** The demo "admin": the first account registered in demo mode can see the dashboard. */
export function demoProfile(user) {
  if (!user) return null;
  return { id: user.id, full_name: user.full_name, phone: user.phone, address: user.address, city: user.city, is_admin: true };
}

export function nextOrderNumber() {
  const d = db();
  d.seq = (d.seq || 1001) + 1;
  save();
  return `ZRN-${d.seq}`;
}
