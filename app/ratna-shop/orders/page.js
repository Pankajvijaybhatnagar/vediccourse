'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CreditCard, Package, Search, Truck } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { asList } from '@/lib/api';
import { normalizeOrder, recentOrders, legacyOrders } from '@/lib/shop/cart';
import { cancelOrder, getGuestOrder, getOrder, listMyOrders, lookupOrder } from '@/lib/services/shop';
import { payWithRazorpay } from '@/lib/razorpay';
import { formatINR } from '@/lib/shop/products';
import { LineMeta } from '@/components/shop/CartParts';
import { authErrorMessage } from '@/components/auth/errors';
import styles from '@/components/shop/shop.module.css';

const FLOW = ['placed', 'confirmed', 'energising', 'shipped', 'delivered'];

const STATUS = {
  placed: { en: 'Awaiting confirmation call', hi: 'पुष्टि कॉल की प्रतीक्षा' },
  confirmed: { en: 'Confirmed', hi: 'पुष्टि हुई' },
  energising: { en: 'Being energised (abhimantrit)', hi: 'अभिमंत्रण हो रहा है' },
  shipped: { en: 'Shipped', hi: 'भेज दिया गया' },
  delivered: { en: 'Delivered', hi: 'पहुँच गया' },
  cancelled: { en: 'Cancelled', hi: 'रद्द' },
};

const PAYMENT = {
  cod: { en: 'Cash on delivery', hi: 'कैश ऑन डिलीवरी' },
  upi: { en: 'UPI payment link', hi: 'UPI भुगतान लिंक' },
  online: { en: 'Online payment', hi: 'ऑनलाइन भुगतान' },
};

const PAY_STATUS = {
  pending: { en: 'Payment pending', hi: 'भुगतान बाकी' },
  cod_pending: { en: 'Pay on delivery', hi: 'डिलीवरी पर भुगतान' },
  paid: { en: 'Paid', hi: 'भुगतान हो गया' },
  failed: { en: 'Payment failed', hi: 'भुगतान असफल' },
  refunded: { en: 'Refunded', hi: 'धनवापसी हुई' },
};

function OrderCard({ order, guestPhone, onChange }) {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const [o, setO] = useState(order);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => setO(order), [order]);

  const reload = useCallback(async () => {
    try {
      const res = guestPhone && !user ? await getGuestOrder(o.orderNo, guestPhone) : await getOrder(o.orderNo);
      const fresh = normalizeOrder(res.data);
      setO((prev) => ({ ...prev, ...fresh, lines: fresh.lines.length ? fresh.lines : prev.lines }));
    } catch {}
  }, [o.orderNo, guestPhone, user]);

  const toggle = () => {
    if (!open && !o.lines.length) reload();
    setOpen((v) => !v);
  };

  const cancel = async () => {
    if (!window.confirm(t({ en: 'Cancel this order?', hi: 'क्या यह ऑर्डर रद्द करें?' }))) return;
    setBusy(true);
    setError(null);
    try {
      await cancelOrder(o.orderNo);
      setO((prev) => ({ ...prev, status: 'cancelled' }));
      onChange?.();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await payWithRazorpay({ orderNo: o.orderNo, prefill: { name: o.customer?.name, contact: o.customer?.phone } });
      if (r.status === 'paid') setO((prev) => ({ ...prev, paymentStatus: 'paid' }));
      reload();
    } catch (err) {
      setError(err?.code ? authErrorMessage(err) : { en: err?.message || 'Payment failed.', hi: 'भुगतान असफल रहा।' });
    } finally {
      setBusy(false);
    }
  };

  const step = FLOW.indexOf(o.status);
  const canCancel = user && ['placed', 'confirmed'].includes(o.status);
  const canPay = o.paymentMethod !== 'cod' && !['paid', 'refunded'].includes(o.paymentStatus) && o.status !== 'cancelled';
  const fmt = (d) => (d ? new Date(d).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '');

  return (
    <li className={styles.panel}>
      <div className={styles.orderHead}>
        <div>
          <strong>#{o.orderNo}</strong>
          <small>{fmt(o.createdAt)}</small>
        </div>
        <span className={styles.status}>{t(STATUS[o.status] || { en: o.status, hi: o.status })}</span>
      </div>

      {o.status !== 'cancelled' && step >= 0 && (
        <ol style={{ display: 'flex', flexWrap: 'wrap', gap: 6, listStyle: 'none', padding: 0, margin: '8px 0', fontSize: 13 }} aria-label={t({ en: 'Order progress', hi: 'ऑर्डर की स्थिति' })}>
          {FLOW.map((s, i) => (
            <li key={s} style={{ opacity: i <= step ? 1 : 0.45, fontWeight: i === step ? 700 : 400 }}>
              {i > 0 && '→ '}
              {t(STATUS[s])}
            </li>
          ))}
        </ol>
      )}

      {o.trackingNo && (
        <p className={styles.small}>
          <Truck size={14} aria-hidden="true" /> {o.courier ? `${o.courier} · ` : ''}
          {t({ en: 'Tracking no.', hi: 'ट्रैकिंग नं.' })} <strong>{o.trackingNo}</strong>
        </p>
      )}

      {(open || o.lines.length <= 3) && o.lines.length > 0 && (
        <ul className={styles.miniLines}>
          {o.lines.map((l) => (
            <li key={l.id}>
              <span>
                {t(l.name || { en: l.slug, hi: l.slug })} × {l.qty}
                <LineMeta line={l} />
              </span>
              {l.lineTotal ? <strong>{formatINR(l.lineTotal)}</strong> : null}
            </li>
          ))}
        </ul>
      )}

      <div className={styles.orderFoot}>
        <span>
          {t(PAYMENT[o.paymentMethod] || PAYMENT.cod)} · {t(PAY_STATUS[o.paymentStatus] || { en: o.paymentStatus, hi: o.paymentStatus })}
          {o.customer?.city ? ` · ${o.customer.city}` : ''}
        </span>
        <strong>{formatINR(o.totals.total)}</strong>
      </div>

      {error && (
        <p className="error-text" role="alert">
          {t(error)}
        </p>
      )}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
        {(o.lines.length > 3 || !o.lines.length) && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={toggle}>
            {open ? t({ en: 'Hide items', hi: 'वस्तुएँ छिपाएँ' }) : t({ en: 'Show items', hi: 'वस्तुएँ देखें' })}
          </button>
        )}
        {canPay && (
          <button type="button" className="btn btn-primary btn-sm" onClick={pay} disabled={busy}>
            <CreditCard size={14} aria-hidden="true" /> {t({ en: 'Pay now', hi: 'अभी भुगतान करें' })}
          </button>
        )}
        {canCancel && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={cancel} disabled={busy}>
            {t({ en: 'Cancel order', hi: 'ऑर्डर रद्द करें' })}
          </button>
        )}
      </div>
    </li>
  );
}

function GuestLookup({ onFound }) {
  const { t } = useLang();
  const [phone, setPhone] = useState('');
  const [orderNo, setOrderNo] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    const p = phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(p) || !orderNo.trim()) {
      setError({ en: 'Enter your mobile number and order number.', hi: 'अपना मोबाइल नंबर और ऑर्डर संख्या दर्ज करें।' });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await lookupOrder({ phone: p, orderNo: orderNo.trim().replace(/^#/, '').toUpperCase() });
      onFound(normalizeOrder(res.data), p);
    } catch (err) {
      setError(err.status === 404 ? { en: 'No order found with these details.', hi: 'इन विवरणों से कोई ऑर्डर नहीं मिला।' } : authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={styles.panel} onSubmit={submit} noValidate style={{ marginBottom: 20 }}>
      <h2>{t({ en: 'Track an order', hi: 'ऑर्डर ट्रैक करें' })}</h2>
      <div className={styles.formGrid}>
        <div className="field">
          <label htmlFor="lk-phone">{t({ en: 'Mobile number', hi: 'मोबाइल नंबर' })}</label>
          <input id="lk-phone" className="input" inputMode="tel" placeholder="98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="lk-order">{t({ en: 'Order number', hi: 'ऑर्डर संख्या' })}</label>
          <input id="lk-order" className="input" placeholder="VDXXXXXXXX" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} />
        </div>
      </div>
      {error && (
        <p className="error-text" role="alert">
          {t(error)}
        </p>
      )}
      <button className="btn btn-primary" disabled={busy}>
        <Search size={16} aria-hidden="true" /> {busy ? t({ en: 'Searching…', hi: 'खोज रहे हैं…' }) : t({ en: 'Find order', hi: 'ऑर्डर खोजें' })}
      </button>
    </form>
  );
}

export default function OrdersPage() {
  const { t } = useLang();
  const { user, ready, openSignIn } = useAuth();
  const [orders, setOrders] = useState(null); // [{ order, phone? }]
  const [error, setError] = useState(null);
  const [legacy, setLegacy] = useState([]);

  const load = useCallback(async () => {
    setError(null);
    try {
      if (user) {
        const res = await listMyOrders();
        setOrders(asList(res.data).map((d) => ({ order: normalizeOrder(d) })));
      } else {
        // Guests: orders placed from this browser, fetched by order number + phone.
        const found = await Promise.all(
          recentOrders().map(({ orderNo, phone }) =>
            getGuestOrder(orderNo, phone)
              .then((res) => ({ order: normalizeOrder(res.data), phone }))
              .catch(() => null)
          )
        );
        setOrders(found.filter((x) => x && x.order.orderNo));
      }
    } catch (err) {
      setError(authErrorMessage(err));
      setOrders([]);
    }
  }, [user]);

  useEffect(() => {
    if (ready) load();
  }, [ready, load]);

  useEffect(() => setLegacy(legacyOrders()), []);

  const addFound = (order, phone) => setOrders((prev) => [{ order, phone }, ...(prev || []).filter((x) => x.order.orderNo !== order.orderNo)]);

  return (
    <div className={`container page-top ${styles.page}`}>
      <h1 className={styles.pageTitle}>{t({ en: 'My orders', hi: 'मेरे ऑर्डर' })}</h1>

      {ready && !user && (
        <>
          <p className="muted">
            {t({ en: 'Sign in to see all your orders, or track one with your mobile number and order number.', hi: 'सभी ऑर्डर देखने हेतु साइन इन करें, या मोबाइल नंबर व ऑर्डर संख्या से ट्रैक करें।' })}{' '}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => openSignIn()}>
              {t({ en: 'Sign in', hi: 'साइन इन' })}
            </button>
          </p>
          <GuestLookup onFound={addFound} />
        </>
      )}

      {error && (
        <p className="error-text" role="alert">
          {t(error)}
        </p>
      )}

      {orders === null ? null : orders.length === 0 ? (
        <div className={styles.emptyBox}>
          <Package size={40} aria-hidden="true" />
          <p>{t({ en: 'No orders yet.', hi: 'अभी कोई ऑर्डर नहीं।' })}</p>
          <Link href="/ratna-shop" className="btn btn-primary">
            {t({ en: 'Browse gemstones', hi: 'रत्न देखें' })}
          </Link>
        </div>
      ) : (
        <ul className={styles.orders}>
          {orders.map(({ order, phone }) => (
            <OrderCard key={order.orderNo} order={order} guestPhone={phone} onChange={load} />
          ))}
        </ul>
      )}

      {legacy.length > 0 && (
        <section className={styles.panel} style={{ marginTop: 24 }}>
          <h2>{t({ en: 'Older orders on this device (not submitted)', hi: 'इस डिवाइस के पुराने ऑर्डर (भेजे नहीं गए)' })}</h2>
          <p className={styles.small}>
            {t({
              en: 'These were saved only in this browser before online ordering started, so our team never received them. Please place them again from the shop.',
              hi: 'ये ऑनलाइन ऑर्डर शुरू होने से पहले केवल इस ब्राउज़र में सहेजे गए थे, इसलिए हमारी टीम तक नहीं पहुँचे। कृपया दुकान से दोबारा ऑर्डर करें।',
            })}
          </p>
          <ul className={styles.miniLines}>
            {legacy.map((o) => (
              <li key={o.id}>
                <span>
                  #{o.id} · {(o.lines || []).map((l) => t(l.name || { en: l.slug, hi: l.slug })).join(', ')}
                </span>
                <strong>{formatINR(o.totals?.total || 0)}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
