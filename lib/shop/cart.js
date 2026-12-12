'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { asList } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import * as shopApi from '@/lib/services/shop';
import { applyServerConfig, applyServerProducts, getProduct, itemPrice, SHIPPING_FEE, SHIPPING_FREE_ABOVE } from './products';

/**
 * Ratna Bhandar cart + orders, backed by the PHP API:
 *   GET/POST/PATCH/DELETE /cart (guest carts keyed by X-Cart-Id), POST /shop/quote, POST /orders,
 *   GET /shop/products + GET /shop/config (merged over the local catalogue).
 * The cart is also cached in this browser so it shows instantly and keeps working if the server
 * is unreachable (prices then come from the local catalogue).
 */
const CART_KEY = 'vedicdhaam-cart-v1';
const LEGACY_ORDERS_KEY = 'vedicdhaam-orders-v1'; // pre-backend orders: never reached the team
const RECENT_ORDERS_KEY = 'vedicdhaam-recent-orders'; // [{ orderNo, phone }] placed from this browser

const CartContext = createContext(null);

export const lineId = (slug, cfg) => [slug, cfg.grade, cfg.weight, cfg.form, [...(cfg.addons || [])].sort().join('+')].join('|');

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

/* ---------------- response normalisers (tolerate camel / snake / nested variants) ---------------- */

const parseAddons = (a) => {
  if (Array.isArray(a)) return a;
  if (typeof a === 'string' && a) {
    try {
      const j = JSON.parse(a);
      if (Array.isArray(j)) return j;
    } catch {}
    return a.split(/[+,]/).filter(Boolean);
  }
  return [];
};

const bi = (obj, en, hi) => (obj && typeof obj === 'object' ? obj : en || hi ? { en: en || hi, hi: hi || en } : typeof obj === 'string' ? { en: obj, hi: obj } : null);

function priceOf(l) {
  const p = l.price && typeof l.price === 'object' ? l.price : null;
  const total = Number(p?.total ?? l.itemTotal ?? l.unitTotal ?? (typeof l.price === 'number' ? l.price : NaN));
  if (Number.isNaN(total)) return null;
  return { stone: Number(p?.stone ?? l.stonePrice ?? total), form: Number(p?.form ?? l.formPrice ?? 0), addons: Number(p?.addons ?? l.addonsPrice ?? 0), total };
}

/** A cart / order / quote line from the server → { id, slug, grade, weight, form, addons, qty, price?, lineTotal? } */
export function normalizeLine(l) {
  if (!l || !l.slug) return null;
  const cfg = { grade: l.grade || 'standard', weight: Number(l.weight) || 0, form: l.form || 'loose', addons: parseAddons(l.addons) };
  const price = priceOf(l);
  const qty = Math.max(1, Number(l.qty ?? l.quantity) || 1);
  return {
    id: l.id && String(l.id).includes('|') ? String(l.id) : l.lineKey || lineId(l.slug, cfg),
    serverId: l.id,
    slug: l.slug,
    ...cfg,
    qty,
    ...(price && { price, lineTotal: Number(l.lineTotal ?? price.total * qty) }),
    name: bi(l.name, l.nameEn, l.nameHi),
    image: l.image,
    unit: l.unit,
  };
}

function totalsFrom(t, lines) {
  const sum = lines.reduce((s, l) => s + (l.lineTotal || 0), 0);
  const subtotal = Number(t?.subtotal ?? sum);
  const shipping = Number(t?.shipping ?? (subtotal === 0 || subtotal >= SHIPPING_FREE_ABOVE ? 0 : SHIPPING_FEE));
  return {
    subtotal,
    shipping,
    total: Number(t?.total ?? subtotal + shipping),
    count: Number(t?.count ?? t?.itemCount ?? lines.reduce((s, l) => s + l.qty, 0)),
  };
}

/** Server order → the shape the shop pages render. */
export function normalizeOrder(raw) {
  const d = raw?.order || raw || {};
  const lines = asList(d.lines || d.items || []).map(normalizeLine).filter(Boolean);
  const customer = d.customer && typeof d.customer === 'object' ? d.customer : { name: d.name, phone: d.phone, email: d.email, address: d.address, city: d.city, state: d.state, pincode: d.pincode, gotra: d.gotra, note: d.note };
  const gateway = d.payment && typeof d.payment === 'object' ? d.payment : raw?.payment && typeof raw.payment === 'object' ? raw.payment : null;
  return {
    orderNo: d.orderNo || d.orderNumber || d.id,
    createdAt: d.createdAt,
    status: d.status || 'placed',
    paymentMethod: d.paymentMethod || (typeof d.payment === 'string' ? d.payment : 'cod'),
    paymentStatus: d.paymentStatus || 'pending',
    customer,
    lines,
    totals: totalsFrom(d.totals || d, lines),
    trackingNo: d.trackingNo || null,
    courier: d.courier || null,
    history: asList(d.statusHistory || d.history || []),
    gateway,
  };
}

/** Pulls the list of lines out of a cart / quote response. Returns null when the shape is unknown. */
function linesFrom(data) {
  if (!data) return null;
  const list = Array.isArray(data) ? data : data.items || data.lines || data.cart?.items || data.cart?.lines;
  if (!Array.isArray(list)) return null;
  return list.map(normalizeLine).filter(Boolean);
}

export const recentOrders = () => read(RECENT_ORDERS_KEY, []);
export const legacyOrders = () => read(LEGACY_ORDERS_KEY, []);

/* ---------------- provider ---------------- */

export function CartProvider({ children }) {
  const { user, ready } = useAuth();
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [synced, setSynced] = useState(false); // last server call succeeded
  const [quoteData, setQuoteData] = useState(null); // { byId, totals } from POST /shop/quote
  const [catalogVersion, setCatalogVersion] = useState(0);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  /* catalogue + config from the server (merged over the local list) */
  useEffect(() => {
    let alive = true;
    (async () => {
      let changed = false;
      try {
        const cfg = await shopApi.getShopConfig();
        applyServerConfig(cfg.data);
        changed = true;
      } catch {}
      try {
        for (let page = 1; page <= 10; page++) {
          const res = await shopApi.listProducts({ page, limit: 100 });
          const rows = asList(res.data);
          if (applyServerProducts(rows)) changed = true;
          const total = Number(res.meta?.total);
          if (rows.length < 100 || (total && page * 100 >= total)) break;
        }
      } catch {}
      if (alive && changed) setCatalogVersion((v) => v + 1);
    })();
    return () => {
      alive = false;
    };
  }, []);

  /* local cache first */
  useEffect(() => {
    setItems(read(CART_KEY, []).filter((i) => i && i.slug));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) write(CART_KEY, items);
  }, [items, loaded]);

  const adopt = useCallback((res) => {
    const lines = linesFrom(res?.data);
    setSynced(true);
    if (lines) setItems(lines.map(({ price, lineTotal, name, image, unit, ...i }) => i));
    return lines;
  }, []);

  /* server cart: load once auth is known, and again when the user signs in / out */
  useEffect(() => {
    if (!loaded || !ready) return;
    let alive = true;
    (async () => {
      try {
        const res = await shopApi.getCart();
        if (!alive) return;
        const server = linesFrom(res.data) || [];
        const local = itemsRef.current;
        const missing = local.filter((l) => !server.some((s) => s.id === l.id));
        if (server.length === 0 && local.length) {
          // First visit with the backend (or a fresh guest cart): push the cached lines up.
          let last = null;
          for (const l of local) last = await shopApi.addCartItem(l);
          if (alive && last) adopt(last);
        } else {
          if (missing.length && user) for (const l of missing) await shopApi.addCartItem(l).catch(() => {});
          if (alive) adopt(missing.length && user ? await shopApi.getCart() : res);
        }
      } catch {
        if (alive) setSynced(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [loaded, ready, user?.id, adopt]); // eslint-disable-line react-hooks/exhaustive-deps

  /* server-confirmed prices for the current lines */
  useEffect(() => {
    if (!loaded) return;
    if (!items.length) {
      setQuoteData(null);
      return;
    }
    let alive = true;
    const id = setTimeout(async () => {
      try {
        const res = await shopApi.quote(items);
        if (!alive) return;
        const lines = linesFrom(res.data) || [];
        const byId = Object.fromEntries(lines.filter((l) => l.price).map((l) => [l.id, l]));
        setQuoteData({ byId, totals: res.data?.totals || null, count: lines.length });
      } catch {
        if (alive) setQuoteData(null);
      }
    }, 250);
    return () => {
      alive = false;
      clearTimeout(id);
    };
  }, [items, loaded, catalogVersion]);

  const run = useCallback(
    (call) =>
      call()
        .then(adopt)
        .catch(() => setSynced(false)),
    [adopt]
  );

  // POST /cart
  const add = useCallback(
    (slug, cfg, qty = 1) => {
      const id = lineId(slug, cfg);
      setItems((prev) => {
        const existing = prev.find((i) => i.id === id);
        if (existing) return prev.map((i) => (i.id === id ? { ...i, qty: Math.min(9, i.qty + qty) } : i));
        return [...prev, { id, slug, ...cfg, addons: cfg.addons || [], qty }];
      });
      run(() => shopApi.addCartItem({ slug, ...cfg, qty }));
    },
    [run]
  );

  // PATCH /cart (qty ≤ 0 removes)
  const setQty = useCallback(
    (id, qty) => {
      const next = Math.min(9, qty);
      setItems((prev) => (next <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty: next } : i))));
      run(() => (next <= 0 ? shopApi.removeCartLine(id) : shopApi.setCartQty(id, next)));
    },
    [run]
  );

  // DELETE /cart { id }
  const remove = useCallback(
    (id) => {
      setItems((prev) => prev.filter((i) => i.id !== id));
      run(() => shopApi.removeCartLine(id));
    },
    [run]
  );

  // DELETE /cart {}
  const clear = useCallback(() => {
    setItems([]);
    run(() => shopApi.clearCart());
  }, [run]);

  const lines = useMemo(
    () =>
      items
        .map((i) => {
          const product = getProduct(i.slug);
          if (!product) return null;
          const q = quoteData?.byId[i.id];
          const price = q?.price || itemPrice(product, i);
          return { ...i, product, price, lineTotal: q?.lineTotal && q.qty === i.qty ? q.lineTotal : price.total * i.qty, confirmed: Boolean(q) };
        })
        .filter(Boolean),
    // catalogVersion: server prices were merged into the catalogue
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, quoteData, catalogVersion]
  );

  const totals = useMemo(() => {
    const local = totalsFrom(null, lines);
    const allQuoted = quoteData && lines.length && lines.every((l) => l.confirmed);
    return allQuoted && quoteData.totals ? { ...totalsFrom(quoteData.totals, lines), confirmed: true } : { ...local, confirmed: Boolean(allQuoted) };
  }, [lines, quoteData]);

  /**
   * POST /orders — the server re-prices everything and empties the cart.
   * Resolves to a normalised order (see normalizeOrder); throws ApiError on failure.
   */
  const placeOrder = useCallback(
    async (customer, payment) => {
      const res = await shopApi.placeOrder({ customer, payment, items: itemsRef.current });
      const order = normalizeOrder(res.data);
      if (!order.lines.length) order.lines = lines.map(({ product, ...l }) => ({ ...l, name: product.name, image: product.image, unit: product.unit }));
      if (!order.customer?.name) order.customer = customer;
      if (!order.totals.total) order.totals = totals;
      order.paymentMethod = order.paymentMethod || payment;
      if (order.orderNo) write(RECENT_ORDERS_KEY, [{ orderNo: order.orderNo, phone: customer.phone }, ...recentOrders().filter((o) => o.orderNo !== order.orderNo)].slice(0, 20));
      setItems([]);
      return order;
    },
    [lines, totals]
  );

  const value = useMemo(
    () => ({ loaded, synced, catalogVersion, items, lines, totals, add, setQty, remove, clear, placeOrder }),
    [loaded, synced, catalogVersion, items, lines, totals, add, setQty, remove, clear, placeOrder]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
