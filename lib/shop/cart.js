'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getProduct, itemPrice, SHIPPING_FEE, SHIPPING_FREE_ABOVE } from './products';

/**
 * Ratna Bhandar cart + orders.
 * Kept in this browser (localStorage) until the backend exists. Each action notes the API call
 * that should replace it, so the swap stays inside this file.
 */
const CART_KEY = 'vedicdhaam-cart-v1';
const ORDERS_KEY = 'vedicdhaam-orders-v1';

const CartContext = createContext(null);

const lineId = (slug, cfg) => [slug, cfg.grade, cfg.weight, cfg.form, [...(cfg.addons || [])].sort().join('+')].join('|');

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

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Drop lines whose product no longer exists in the catalogue.
    setItems(read(CART_KEY, []).filter((i) => getProduct(i.slug)));
    setOrders(read(ORDERS_KEY, []));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) write(CART_KEY, items);
  }, [items, loaded]);

  useEffect(() => {
    if (loaded) write(ORDERS_KEY, orders);
  }, [orders, loaded]);

  // Future: POST /api/cart/items
  const add = useCallback((slug, cfg, qty = 1) => {
    const id = lineId(slug, cfg);
    setItems((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) return prev.map((i) => (i.id === id ? { ...i, qty: Math.min(9, i.qty + qty) } : i));
      return [...prev, { id, slug, ...cfg, addons: cfg.addons || [], qty }];
    });
  }, []);

  // Future: PATCH /api/cart/items/:id
  const setQty = useCallback((id, qty) => {
    setItems((prev) => (qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty: Math.min(9, qty) } : i))));
  }, []);

  // Future: DELETE /api/cart/items/:id
  const remove = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const lines = useMemo(
    () =>
      items
        .map((i) => {
          const product = getProduct(i.slug);
          if (!product) return null;
          const price = itemPrice(product, i);
          return { ...i, product, price, lineTotal: price.total * i.qty };
        })
        .filter(Boolean),
    [items]
  );

  const totals = useMemo(() => {
    const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
    const shipping = subtotal === 0 || subtotal >= SHIPPING_FREE_ABOVE ? 0 : SHIPPING_FEE;
    return { subtotal, shipping, total: subtotal + shipping, count: lines.reduce((s, l) => s + l.qty, 0) };
  }, [lines]);

  // Future: POST /api/orders (then redirect to the payment gateway for online payment)
  const placeOrder = useCallback(
    (customer, payment) => {
      const order = {
        id: 'VD' + Date.now().toString(36).toUpperCase().slice(-6) + Math.random().toString(36).slice(2, 4).toUpperCase(),
        createdAt: new Date().toISOString(),
        status: 'placed',
        customer,
        payment,
        lines: lines.map(({ product, ...l }) => ({ ...l, name: product.name, image: product.image, unit: product.unit })),
        totals,
      };
      setOrders((prev) => [order, ...prev]);
      setItems([]);
      return order;
    },
    [lines, totals]
  );

  const value = useMemo(
    () => ({ loaded, items, lines, totals, orders, add, setQty, remove, clear, placeOrder }),
    [loaded, items, lines, totals, orders, add, setQty, remove, clear, placeOrder]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
