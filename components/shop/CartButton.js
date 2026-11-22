'use client';

import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/lib/shop/cart';
import { useLang } from '@/lib/i18n';
import headerStyles from '../Header.module.css';
import styles from './shop.module.css';

export default function CartButton() {
  const { totals, loaded } = useCart();
  const { t } = useLang();
  const count = loaded ? totals.count : 0;
  return (
    <Link
      href="/ratna-shop/cart"
      className={headerStyles.iconBtn}
      aria-label={t({ en: `Cart, ${count} items`, hi: `टोकरी, ${count} वस्तुएँ` })}
    >
      <ShoppingBag size={19} aria-hidden="true" />
      {count > 0 && <span className={styles.cartCount}>{count}</span>}
    </Link>
  );
}
