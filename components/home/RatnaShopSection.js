'use client';

import Link from 'next/link';
import { ArrowRight, Gem } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import Reveal from '@/components/Reveal';
import GemImage from '@/components/shop/GemImage';
import { PLANETS, formatINR, visibleProducts } from '@/lib/shop/products';
import { useCart } from '@/lib/shop/cart';
import styles from './ratnaShopSection.module.css';

export default function RatnaShopSection() {
  const { t } = useLang();
  useCart(); // re-render when the server catalogue arrives
  const MAIN = visibleProducts().filter((p) => p.type === 'ratna');
  return (
    <section className={styles.section} aria-labelledby="ratna-home-title">
      <Reveal className={styles.head}>
        <span className={styles.badge}>
          <Gem size={15} aria-hidden="true" /> {t({ en: 'New · Ratna Bhandar', hi: 'नया · रत्न भंडार' })}
        </span>
        <h2 id="ratna-home-title">
          {t({ en: 'Navratna for the nine grahas', hi: 'नवग्रहों के नवरत्न' })}
        </h2>
        <p>
          {t({
            en: 'Natural main ratnas and affordable upratnas — certified, energised by our pandits on request, delivered with cash on delivery.',
            hi: 'प्राकृतिक मुख्य रत्न एवं किफायती उपरत्न — प्रमाणित, इच्छानुसार पंडितों द्वारा अभिमंत्रित, कैश ऑन डिलीवरी के साथ।',
          })}
        </p>
      </Reveal>
      <div className={styles.rail}>
        {MAIN.map((p) => (
          <Link key={p.slug} href={`/ratna-shop/${p.slug}`} className={styles.item} style={{ '--pc': PLANETS[p.planets[0]].color }}>
            <span className={styles.img}>
              <GemImage product={p} alt="" />
            </span>
            <strong>{t(p.name)}</strong>
            <small>{t(PLANETS[p.planets[0]].name)}</small>
            <em>
              {formatINR(p.low)}/{p.unit === 'carat' ? t({ en: 'ct', hi: 'कैरेट' }) : t({ en: 'ratti', hi: 'रत्ती' })}
            </em>
          </Link>
        ))}
      </div>
      <div className={styles.ctas}>
        <Link href="/ratna-shop" className="btn btn-primary">
          {t({ en: 'Shop all gemstones', hi: 'सभी रत्न देखें' })} <ArrowRight size={16} />
        </Link>
        <Link href="/ratna-shop#lagna" className="btn btn-ghost">
          {t({ en: 'Which gem suits me?', hi: 'मेरे लिए कौन सा रत्न?' })}
        </Link>
      </div>
    </section>
  );
}
