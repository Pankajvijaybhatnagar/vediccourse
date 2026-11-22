'use client';

import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useCart } from '@/lib/shop/cart';
import { PLANETS, defaultWeight, formatINR, startingPrice } from '@/lib/shop/products';
import GemImage from './GemImage';
import styles from './shop.module.css';

export default function ProductCard({ product }) {
  const { t, lang } = useLang();
  const { add } = useCart();
  const main = lang === 'hi' ? product.name.hi : product.name.en;
  const sub = lang === 'hi' ? product.name.en : product.name.hi;
  const unit = product.unit === 'carat' ? t({ en: 'carat', hi: 'कैरेट' }) : t({ en: 'ratti', hi: 'रत्ती' });

  return (
    <article className={styles.card}>
      <Link href={`/ratna-shop/${product.slug}`} className={styles.cardMedia}>
        <GemImage product={product} alt={main} />
        <span className={`${styles.typeTag} ${product.type === 'ratna' ? styles.typeRatna : ''}`}>
          {product.type === 'ratna' ? t({ en: 'Main Ratna', hi: 'मुख्य रत्न' }) : t({ en: 'Upratna', hi: 'उपरत्न' })}
        </span>
      </Link>
      <div className={styles.cardBody}>
        <div className={styles.planetRow}>
          {product.planets.map((k) => (
            <span key={k} className={styles.planetChip} style={{ '--pc': PLANETS[k].color }}>
              {t(PLANETS[k].name)}
            </span>
          ))}
        </div>
        <h3 className={styles.cardTitle}>
          <Link href={`/ratna-shop/${product.slug}`}>{main}</Link>
        </h3>
        <p className={styles.cardSub}>{sub}</p>
        <p className={styles.cardNote}>{t(product.highlight)}</p>
        <div className={styles.cardFoot}>
          <div>
            <small>{t({ en: 'per', hi: 'प्रति' })} {unit}</small>
            <strong>
              {formatINR(product.low)} – {formatINR(product.high)}
            </strong>
          </div>
          <button
            type="button"
            className={`btn btn-primary btn-sm ${styles.quickAdd}`}
            onClick={() => add(product.slug, { grade: 'standard', weight: defaultWeight(product), form: 'loose', addons: [] })}
            aria-label={t({ en: `Add ${product.name.en} to cart`, hi: `${product.name.hi} टोकरी में डालें` })}
            title={t({ en: `Standard, ${defaultWeight(product)} ${product.unit === 'carat' ? 'ct' : 'ratti'}`, hi: `साधारण, ${defaultWeight(product)} ${unit}` })}
          >
            <ShoppingBag size={15} aria-hidden="true" />
          </button>
        </div>
        <p className={styles.fromPrice}>
          {t({ en: 'From', hi: 'आरंभ' })} {formatINR(startingPrice(product))}
        </p>
      </div>
    </article>
  );
}
