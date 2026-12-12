'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, CreditCard, Lock } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/shop/cart';
import { formatINR } from '@/lib/shop/products';
import { payWithRazorpay } from '@/lib/razorpay';
import { getShopConfig } from '@/lib/services/shop';
import { authErrorMessage } from '@/components/auth/errors';
import { LineMeta, Summary } from '@/components/shop/CartParts';
import styles from '@/components/shop/shop.module.css';

const DEFAULT_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Other',
];

export default function CheckoutPage() {
  const { t } = useLang();
  const { user } = useAuth();
  const { lines, totals, placeOrder, loaded } = useCart();
  const [form, setForm] = useState(() => ({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: '',
    city: '',
    state: 'Uttar Pradesh',
    pincode: '',
    gotra: '',
    note: '',
  }));
  const [payment, setPayment] = useState('cod');
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [pay, setPay] = useState({ state: 'idle', error: null }); // idle | paying | paid | dismissed | failed
  const [states, setStates] = useState(DEFAULT_STATES);

  // Full states / UTs list from GET /shop/config when the server provides one.
  useEffect(() => {
    getShopConfig()
      .then((res) => {
        const list = res.data?.STATES || res.data?.states;
        if (Array.isArray(list) && list.length) setStates(list.map((x) => (typeof x === 'string' ? x : x.name || x.en || x.label?.en)).filter(Boolean));
      })
      .catch(() => {});
  }, []);

  // Pre-fill from the signed-in user once auth has loaded.
  useEffect(() => {
    if (!user) return;
    setForm((f) => ({ ...f, name: f.name || user.name || '', phone: f.phone || user.phone || '', email: f.email || user.email || '' }));
  }, [user]);

  const startPayment = async (order) => {
    setPay({ state: 'paying', error: null });
    try {
      const r = await payWithRazorpay({
        orderNo: order.orderNo,
        payment: order.gateway,
        prefill: { name: order.customer?.name, contact: order.customer?.phone, email: order.customer?.email || undefined },
        description: `Order #${order.orderNo}`,
      });
      setPay({ state: r.status, error: null });
    } catch (err) {
      setPay({ state: 'failed', error: err?.code ? authErrorMessage(err) : { en: err?.message || 'Payment failed.', hi: 'भुगतान असफल रहा।' } });
    }
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const needsGotra = lines.some((l) => l.addons.includes('abhimantrit'));

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    if (form.name.trim().length < 2) err.name = true;
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, '').slice(-10))) err.phone = true;
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) err.email = true;
    if (form.address.trim().length < 8) err.address = true;
    if (!form.city.trim()) err.city = true;
    if (!/^\d{6}$/.test(form.pincode)) err.pincode = true;
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    setSubmitError(null);
    try {
      const order = await placeOrder({ ...form, name: form.name.trim(), phone: form.phone.replace(/\D/g, '').slice(-10), email: form.email.trim() }, payment);
      setDone(order);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (payment === 'online' || order.gateway) startPayment(order);
    } catch (err) {
      setSubmitError(authErrorMessage(err) || { en: 'Could not place the order. Please try again.', hi: 'ऑर्डर नहीं हो सका। कृपया पुनः प्रयास करें।' });
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className={`container page-top ${styles.page}`}>
        <div className={styles.success}>
          <CheckCircle2 size={56} aria-hidden="true" />
          <h1>{t({ en: 'Order placed!', hi: 'ऑर्डर हो गया!' })}</h1>
          <p>
            {t({ en: 'Order number', hi: 'ऑर्डर संख्या' })}: <strong>{done.orderNo}</strong>
          </p>
          <p>
            {t({
              en: `Our team will call ${done.customer.name} on +91 ${done.customer.phone} within 24 hours to confirm the stone, size and delivery.`,
              hi: `हमारी टीम 24 घंटे में +91 ${done.customer.phone} पर ${done.customer.name} जी से रत्न, नाप और डिलीवरी की पुष्टि हेतु संपर्क करेगी।`,
            })}
          </p>
          <p className={styles.bigPrice}>{formatINR(done.totals.total)}</p>
          <p className={styles.small}>
            {pay.state === 'paid' || done.paymentStatus === 'paid'
              ? t({ en: 'Payment received. Thank you!', hi: 'भुगतान प्राप्त हुआ। धन्यवाद!' })
              : done.paymentMethod === 'cod'
                ? t({ en: 'Pay in cash when it arrives.', hi: 'डिलीवरी पर नकद भुगतान करें।' })
                : done.paymentMethod === 'online' || done.gateway
                  ? pay.state === 'paying'
                    ? t({ en: 'Opening secure payment…', hi: 'सुरक्षित भुगतान खुल रहा है…' })
                    : t({ en: 'Your order is saved. Complete the payment to confirm it faster.', hi: 'आपका ऑर्डर सहेजा गया है। जल्दी पुष्टि हेतु भुगतान पूरा करें।' })
                  : t({ en: 'A UPI payment link will be sent to your phone.', hi: 'आपके फ़ोन पर UPI भुगतान लिंक भेजा जाएगा।' })}
          </p>
          {pay.error && (
            <p className="error-text" role="alert">
              {t(pay.error)}
            </p>
          )}
          {(done.paymentMethod === 'online' || done.gateway) && pay.state !== 'paid' && pay.state !== 'paying' && done.paymentStatus !== 'paid' && (
            <button type="button" className="btn btn-primary" onClick={() => startPayment(done)}>
              <CreditCard size={16} aria-hidden="true" /> {t({ en: `Pay ${formatINR(done.totals.total)} now`, hi: `अभी ${formatINR(done.totals.total)} भुगतान करें` })}
            </button>
          )}
          <div className={styles.successActions}>
            <Link href="/ratna-shop/orders" className="btn btn-primary">
              {t({ en: 'View my orders', hi: 'मेरे ऑर्डर देखें' })}
            </Link>
            <Link href="/ratna-shop" className="btn btn-ghost">
              {t({ en: 'Continue shopping', hi: 'और रत्न देखें' })}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loaded && lines.length === 0 && !busy) {
    return (
      <div className={`container page-top ${styles.page}`}>
        <div className={styles.emptyBox}>
          <p>{t({ en: 'Your cart is empty.', hi: 'आपकी टोकरी खाली है।' })}</p>
          <Link href="/ratna-shop" className="btn btn-primary">
            {t({ en: 'Browse gemstones', hi: 'रत्न देखें' })}
          </Link>
        </div>
      </div>
    );
  }

  const field = (k, label, props = {}) => (
    <div className="field">
      <label htmlFor={`co-${k}`}>{t(label)}</label>
      <input id={`co-${k}`} className={`input ${errors[k] ? 'invalid' : ''}`} value={form[k]} onChange={set(k)} {...props} />
    </div>
  );

  return (
    <div className={`container page-top ${styles.page}`}>
      <h1 className={styles.pageTitle}>{t({ en: 'Checkout', hi: 'ऑर्डर पूरा करें' })}</h1>
      <form className={styles.cartLayout} onSubmit={submit} noValidate>
        <div className={styles.coForm}>
          <section className={styles.panel}>
            <h2>{t({ en: 'Delivery details', hi: 'डिलीवरी विवरण' })}</h2>
            <div className={styles.formGrid}>
              {field('name', { en: 'Full name *', hi: 'पूरा नाम *' }, { autoComplete: 'name' })}
              {field('phone', { en: 'Mobile number *', hi: 'मोबाइल नंबर *' }, { inputMode: 'tel', autoComplete: 'tel', placeholder: '98XXXXXXXX' })}
              {field('email', { en: 'Email (optional)', hi: 'ईमेल (वैकल्पिक)' }, { type: 'email', autoComplete: 'email' })}
              {field('pincode', { en: 'PIN code *', hi: 'पिन कोड *' }, { inputMode: 'numeric', maxLength: 6, autoComplete: 'postal-code' })}
              <div className={`field ${styles.full}`}>
                <label htmlFor="co-address">{t({ en: 'Address (house, street, area) *', hi: 'पता (मकान, गली, क्षेत्र) *' })}</label>
                <textarea id="co-address" rows={3} className={`input ${errors.address ? 'invalid' : ''}`} style={{ minHeight: 0 }} value={form.address} onChange={set('address')} autoComplete="street-address" />
              </div>
              {field('city', { en: 'City *', hi: 'शहर *' }, { autoComplete: 'address-level2' })}
              <div className="field">
                <label htmlFor="co-state">{t({ en: 'State', hi: 'राज्य' })}</label>
                <select id="co-state" className="input" value={form.state} onChange={set('state')}>
                  {states.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            {Object.keys(errors).length > 0 && (
              <p className="error-text" role="alert">
                {t({ en: 'Please check the highlighted fields.', hi: 'कृपया लाल रंग वाले खाने जाँचें।' })}
              </p>
            )}
          </section>

          {needsGotra && (
            <section className={styles.panel}>
              <h2>{t({ en: 'For abhimantrit (energising)', hi: 'अभिमंत्रण हेतु' })}</h2>
              <p className={styles.small}>{t({ en: 'Our pandits will do the sankalp in this name and gotra.', hi: 'हमारे पंडित इसी नाम व गोत्र से संकल्प करेंगे।' })}</p>
              <div className={styles.formGrid}>
                {field('gotra', { en: 'Gotra', hi: 'गोत्र' })}
              </div>
            </section>
          )}

          <section className={styles.panel}>
            <h2>{t({ en: 'Payment', hi: 'भुगतान' })}</h2>
            {[
              ['cod', { en: 'Cash on delivery', hi: 'कैश ऑन डिलीवरी' }, { en: 'Pay when the stone arrives', hi: 'रत्न मिलने पर भुगतान करें' }],
              ['online', { en: 'Pay online now', hi: 'अभी ऑनलाइन भुगतान' }, { en: 'UPI, cards, net banking — secure Razorpay checkout', hi: 'UPI, कार्ड, नेट बैंकिंग — सुरक्षित Razorpay भुगतान' }],
              ['upi', { en: 'UPI payment link', hi: 'UPI भुगतान लिंक' }, { en: 'We send a secure payment link after confirming your order', hi: 'ऑर्डर पुष्टि के बाद सुरक्षित भुगतान लिंक भेजा जाएगा' }],
            ].map(([id, label, note]) => (
              <label key={id} className={styles.addon}>
                <input type="radio" name="payment" checked={payment === id} onChange={() => setPayment(id)} />
                <span>
                  <strong>{t(label)}</strong>
                  <small>{t(note)}</small>
                </span>
              </label>
            ))}
            <div className="field" style={{ marginTop: 12 }}>
              <label htmlFor="co-note">{t({ en: 'Note for us (ring size, birth details…)', hi: 'हमारे लिए संदेश (अंगूठी का नाप, जन्म विवरण…)' })}</label>
              <textarea id="co-note" rows={2} className="input" style={{ minHeight: 0 }} value={form.note} onChange={set('note')} />
            </div>
          </section>
        </div>

        <Summary totals={totals}>
          <ul className={styles.miniLines}>
            {lines.map((l) => (
              <li key={l.id}>
                <span>
                  {t(l.product.name)} × {l.qty}
                  <LineMeta line={l} />
                </span>
                <strong>{formatINR(l.lineTotal)}</strong>
              </li>
            ))}
          </ul>
          {submitError && (
            <p className="error-text" role="alert">
              {t(submitError)}
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            <Lock size={16} aria-hidden="true" />{' '}
            {busy
              ? t({ en: 'Placing order…', hi: 'ऑर्डर हो रहा है…' })
              : t({ en: `Place order · ${formatINR(totals.total)}`, hi: `ऑर्डर करें · ${formatINR(totals.total)}` })}
          </button>
        </Summary>
      </form>
    </div>
  );
}
