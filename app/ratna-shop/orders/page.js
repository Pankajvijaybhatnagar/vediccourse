'use client';

import Link from 'next/link';
import { Package } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useCart } from '@/lib/shop/cart';
import { formatINR } from '@/lib/shop/products';
import { LineMeta } from '@/components/shop/CartParts';
import styles from '@/components/shop/shop.module.css';

export default function OrdersPage() {
  const { t, lang } = useLang();
  const { orders, loaded } = useCart();

  return (
    <div className={`container page-top ${styles.page}`}>
      <h1 className={styles.pageTitle}>{t({ en: 'My orders', hi: 'मेरे ऑर्डर' })}</h1>
      {!loaded ? null : orders.length === 0 ? (
        <div className={styles.emptyBox}>
          <Package size={40} aria-hidden="true" />
          <p>{t({ en: 'No orders yet.', hi: 'अभी कोई ऑर्डर नहीं।' })}</p>
          <Link href="/ratna-shop" className="btn btn-primary">
            {t({ en: 'Browse gemstones', hi: 'रत्न देखें' })}
          </Link>
        </div>
      ) : (
        <ul className={styles.orders}>
          {orders.map((o) => (
            <li key={o.id} className={styles.panel}>
              <div className={styles.orderHead}>
                <div>
                  <strong>#{o.id}</strong>
                  <small>{new Date(o.createdAt).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small>
                </div>
                <span className={styles.status}>{t({ en: 'Awaiting confirmation call', hi: 'पुष्टि कॉल की प्रतीक्षा' })}</span>
              </div>
              <ul className={styles.miniLines}>
                {o.lines.map((l) => (
                  <li key={l.id}>
                    <span>
                      {t(l.name)} × {l.qty}
                      <LineMeta line={l} />
                    </span>
                    <strong>{formatINR(l.lineTotal)}</strong>
                  </li>
                ))}
              </ul>
              <div className={styles.orderFoot}>
                <span>
                  {o.payment === 'cod' ? t({ en: 'Cash on delivery', hi: 'कैश ऑन डिलीवरी' }) : t({ en: 'UPI / online', hi: 'UPI / ऑनलाइन' })} · {o.customer.city}
                </span>
                <strong>{formatINR(o.totals.total)}</strong>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
