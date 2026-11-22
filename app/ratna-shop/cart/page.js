'use client';

import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useCart } from '@/lib/shop/cart';
import { formatINR } from '@/lib/shop/products';
import { LineMeta, Summary } from '@/components/shop/CartParts';
import GemImage from '@/components/shop/GemImage';
import styles from '@/components/shop/shop.module.css';

export default function CartPage() {
  const { t } = useLang();
  const { lines, totals, setQty, remove, loaded } = useCart();

  return (
    <div className={`container page-top ${styles.page}`}>
      <h1 className={styles.pageTitle}>{t({ en: 'Your cart', hi: 'आपकी टोकरी' })}</h1>

      {!loaded ? null : lines.length === 0 ? (
        <div className={styles.emptyBox}>
          <ShoppingBag size={40} aria-hidden="true" />
          <p>{t({ en: 'Your cart is empty.', hi: 'आपकी टोकरी खाली है।' })}</p>
          <Link href="/ratna-shop" className="btn btn-primary">
            {t({ en: 'Browse gemstones', hi: 'रत्न देखें' })}
          </Link>
        </div>
      ) : (
        <div className={styles.cartLayout}>
          <ul className={styles.lines}>
            {lines.map((l) => (
              <li key={l.id} className={styles.line}>
                <Link href={`/ratna-shop/${l.slug}`} className={styles.lineImg}>
                  <GemImage product={l.product} alt="" />
                </Link>
                <div className={styles.lineInfo}>
                  <Link href={`/ratna-shop/${l.slug}`}>
                    <strong>{t(l.product.name)}</strong>
                  </Link>
                  <LineMeta line={l} />
                  <span className={styles.linePrice}>{formatINR(l.price.total)}</span>
                </div>
                <div className={styles.lineActions}>
                  <div className={styles.qty}>
                    <button type="button" onClick={() => setQty(l.id, l.qty - 1)} aria-label={t({ en: 'Decrease', hi: 'घटाएँ' })}>
                      <Minus size={15} />
                    </button>
                    <span>{l.qty}</span>
                    <button type="button" onClick={() => setQty(l.id, l.qty + 1)} aria-label={t({ en: 'Increase', hi: 'बढ़ाएँ' })}>
                      <Plus size={15} />
                    </button>
                  </div>
                  <strong>{formatINR(l.lineTotal)}</strong>
                  <button type="button" className={styles.remove} onClick={() => remove(l.id)} aria-label={t({ en: 'Remove', hi: 'हटाएँ' })}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <Summary totals={totals}>
            <Link href="/ratna-shop/checkout" className="btn btn-primary btn-block">
              {t({ en: 'Proceed to checkout', hi: 'आगे बढ़ें' })}
            </Link>
            <Link href="/ratna-shop" className={styles.continue}>
              {t({ en: '← Continue shopping', hi: '← और रत्न देखें' })}
            </Link>
          </Summary>
        </div>
      )}
    </div>
  );
}
