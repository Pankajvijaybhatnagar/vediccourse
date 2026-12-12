'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, Flame, Search, Truck, Wallet, Sparkles, Info } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import PageHeader from '@/components/PageHeader';
import ProductCard from '@/components/shop/ProductCard';
import GemImage from '@/components/shop/GemImage';
import { SIGNS } from '@/lib/zodiac';
import { LAGNA_GEMS, PLANETS, PLANET_ORDER, formatINR, getProduct, SHIPPING_FREE_ABOVE, visibleProducts } from '@/lib/shop/products';
import { useCart } from '@/lib/shop/cart';
import { IMAGE_CREDITS } from '@/lib/shop/imageCredits';
import styles from '@/components/shop/shop.module.css';

const SIGN_HI = {
  aries: 'मेष', taurus: 'वृषभ', gemini: 'मिथुन', cancer: 'कर्क', leo: 'सिंह', virgo: 'कन्या',
  libra: 'तुला', scorpio: 'वृश्चिक', sagittarius: 'धनु', capricorn: 'मकर', aquarius: 'कुंभ', pisces: 'मीन',
};

const trustItems = () => [
  { icon: BadgeCheck, title: { en: 'Natural stones', hi: 'प्राकृतिक रत्न' }, text: { en: 'Lab certificate on request', hi: 'माँगने पर लैब प्रमाणपत्र' } },
  { icon: Flame, title: { en: 'Abhimantrit option', hi: 'अभिमंत्रित विकल्प' }, text: { en: 'Energised by our pandits', hi: 'हमारे पंडितों द्वारा प्राण-प्रतिष्ठा' } },
  { icon: Truck, title: { en: 'Free shipping', hi: 'मुफ़्त डिलीवरी' }, text: { en: `On orders above ${formatINR(SHIPPING_FREE_ABOVE)}`, hi: `${formatINR(SHIPPING_FREE_ABOVE)} से अधिक के ऑर्डर पर` } },
  { icon: Wallet, title: { en: 'Cash on delivery', hi: 'कैश ऑन डिलीवरी' }, text: { en: 'Or pay online by UPI', hi: 'या UPI से ऑनलाइन भुगतान' } },
];

const TYPES = [
  ['all', { en: 'All', hi: 'सभी' }],
  ['ratna', { en: 'Main Ratna', hi: 'मुख्य रत्न' }],
  ['upratna', { en: 'Upratna', hi: 'उपरत्न' }],
];

export default function ShopClient({ initialType = 'all', initialPlanet = 'all' }) {
  const { t, lang } = useLang();
  const [type, setType] = useState(initialType);
  const [planet, setPlanet] = useState(PLANETS[initialPlanet] ? initialPlanet : 'all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('featured');
  const [lagna, setLagna] = useState('');
  // Bumps when GET /shop/products + /shop/config have been merged into the catalogue.
  const { catalogVersion } = useCart();
  const PRODUCTS = useMemo(() => visibleProducts(), [catalogVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const TRUST = trustItems();

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = PRODUCTS.filter(
      (p) =>
        (type === 'all' || p.type === type) &&
        (planet === 'all' || p.planets.includes(planet)) &&
        (!q ||
          [p.name.en, p.name.hi, p.slug, ...p.planets.flatMap((k) => [PLANETS[k].name.en, PLANETS[k].name.hi])]
            .join(' ')
            .toLowerCase()
            .includes(q))
    );
    if (sort === 'featured' && out.some((p) => p.sortOrder !== undefined)) out = [...out].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
    if (sort === 'low') out = [...out].sort((a, b) => a.low - b.low);
    if (sort === 'high') out = [...out].sort((a, b) => b.low - a.low);
    return out;
  }, [PRODUCTS, type, planet, query, sort]);

  const lagnaGems = lagna ? LAGNA_GEMS[lagna].map(getProduct).filter(Boolean) : [];

  return (
    <>
      <PageHeader
        eyebrow={{ en: 'Navratna & Upratna', hi: 'नवरत्न एवं उपरत्न' }}
        title={{ en: 'Ratna Bhandar —', hi: 'रत्न भंडार —' }}
        highlight={{ en: 'gemstones for all nine grahas', hi: 'नवग्रहों के शुभ रत्न' }}
        crumb={{ en: 'Ratna Shop', hi: 'रत्न भंडार' }}
        lead={{
          en: 'Main ratnas are rare and powerful; upratnas are their gentle, balanced and affordable alternatives. Choose by graha, grade and weight — every stone can be certified and energised before it reaches you.',
          hi: 'मुख्य रत्न (महारत्न) दुर्लभ एवं तीव्र प्रभावशाली होते हैं, जबकि उपरत्न उनके सौम्य, संतुलित और सहज उपलब्ध विकल्प हैं। ग्रह, गुणवत्ता और वज़न के अनुसार चुनें — हर रत्न प्रमाणित एवं अभिमंत्रित करवाया जा सकता है।',
        }}
      />

      <div className={`container ${styles.page}`}>
        <ul className={styles.trust}>
          {TRUST.map(({ icon: Icon, title, text }) => (
            <li key={title.en}>
              <Icon size={22} aria-hidden="true" />
              <div>
                <strong>{t(title)}</strong>
                <span>{t(text)}</span>
              </div>
            </li>
          ))}
        </ul>

        <section className={styles.filters} aria-label={t({ en: 'Filter gemstones', hi: 'रत्न छाँटें' })}>
          <div className={styles.filterTop}>
            <div className="tabs" role="tablist">
              {TYPES.map(([id, label]) => (
                <button key={id} role="tab" className="tab" aria-selected={type === id} onClick={() => setType(id)}>
                  {t(label)}
                </button>
              ))}
            </div>
            <div className={styles.searchRow}>
              <label className={styles.search}>
                <Search size={17} aria-hidden="true" />
                <span className="sr-only">{t({ en: 'Search', hi: 'खोजें' })}</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t({ en: 'Search ruby, Saturn, पुखराज…', hi: 'खोजें: माणिक्य, शनि, Neelam…' })}
                />
              </label>
              <select className={`input ${styles.sort}`} value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t({ en: 'Sort', hi: 'क्रम' })}>
                <option value="featured">{t({ en: 'Graha order', hi: 'ग्रह क्रम' })}</option>
                <option value="low">{t({ en: 'Price: low to high', hi: 'मूल्य: कम से अधिक' })}</option>
                <option value="high">{t({ en: 'Price: high to low', hi: 'मूल्य: अधिक से कम' })}</option>
              </select>
            </div>
          </div>
          <div className={styles.planetFilter}>
            <button className={styles.pFilter} aria-pressed={planet === 'all'} onClick={() => setPlanet('all')}>
              {t({ en: 'All grahas', hi: 'सभी ग्रह' })}
            </button>
            {PLANET_ORDER.map((k) => (
              <button key={k} className={styles.pFilter} style={{ '--pc': PLANETS[k].color }} aria-pressed={planet === k} onClick={() => setPlanet(k)}>
                <i aria-hidden="true" />
                {t(PLANETS[k].name)}
              </button>
            ))}
          </div>
        </section>

        <p className={styles.count}>{t({ en: `${list.length} gemstones`, hi: `${list.length} रत्न` })}</p>
        {list.length ? (
          <div className={styles.grid}>
            {list.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        ) : (
          <p className={styles.empty}>{t({ en: 'No gemstone matches. Try another graha or search.', hi: 'कोई रत्न नहीं मिला। दूसरा ग्रह या शब्द आज़माएँ।' })}</p>
        )}

        <section id="lagna" className={styles.lagna}>
          <div className={styles.lagnaHead}>
            <Sparkles size={22} aria-hidden="true" />
            <div>
              <h2>{t({ en: 'Which ratna suits me?', hi: 'मेरे लिए कौन सा रत्न शुभ है?' })}</h2>
              <p>
                {t({
                  en: 'Choose your lagna (ascendant). We show its lucky stones — the lagna lord’s gem first.',
                  hi: 'अपना लग्न चुनें। हम उसके शुभ रत्न दिखाएँगे — पहले लग्नेश का रत्न।',
                })}{' '}
                <Link href="/birth-chart">{t({ en: 'Don’t know your lagna?', hi: 'लग्न नहीं पता?' })}</Link>
              </p>
            </div>
          </div>
          <div className={styles.lagnaGrid}>
            {SIGNS.map((s) => (
              <button key={s.slug} className={styles.lagnaBtn} aria-pressed={lagna === s.slug} onClick={() => setLagna(s.slug)}>
                <span aria-hidden="true">{s.glyph}</span>
                {lang === 'hi' ? SIGN_HI[s.slug] : s.name}
              </button>
            ))}
          </div>
          {lagna && (
            <div className={styles.lagnaResult}>
              {lagnaGems.map((g, i) => (
                <Link key={g.slug} href={`/ratna-shop/${g.slug}`} className={styles.lagnaGem}>
                  <GemImage product={g} alt="" />
                  <div>
                    <small>{i === 0 ? t({ en: 'Lagna lord — primary', hi: 'लग्नेश — प्रमुख' }) : t({ en: 'Also favourable', hi: 'अन्य शुभ' })}</small>
                    <strong>{t(g.name)}</strong>
                    <span>{t(PLANETS[g.planets[0]].name)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <p className={styles.caution}>
            <Info size={16} aria-hidden="true" />
            <span>
              {t({
                en: 'This is a general guide. Planet strength, dashas and placement in your kundli matter — confirm with an astrologer before wearing, especially Neelam, Heera, Gomed and Lahsuniya.',
                hi: 'यह सामान्य मार्गदर्शन है। कुंडली में ग्रह का बल, दशा और स्थिति महत्वपूर्ण है — विशेषकर नीलम, हीरा, गोमेद और लहसुनिया धारण करने से पहले ज्योतिषी से परामर्श अवश्य लें।',
              })}{' '}
              <Link href="/astrologers">{t({ en: 'Talk to an astrologer →', hi: 'ज्योतिषी से बात करें →' })}</Link>
            </span>
          </p>
        </section>

        <section className={styles.tableWrap}>
          <h2>{t({ en: 'Navagraha ratna & upratna table', hi: 'नवग्रहों के मुख्य रत्न एवं प्रमुख उपरत्न' })}</h2>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t({ en: 'Graha', hi: 'ग्रह' })}</th>
                  <th>{t({ en: 'Main ratna', hi: 'मुख्य रत्न' })}</th>
                  <th>{t({ en: 'Approx. price', hi: 'अनुमानित मूल्य' })}</th>
                  <th>{t({ en: 'Upratna', hi: 'प्रमुख उपरत्न' })}</th>
                </tr>
              </thead>
              <tbody>
                {PLANET_ORDER.map((k) => {
                  const main = PRODUCTS.find((p) => p.type === 'ratna' && p.planets[0] === k);
                  const subs = PRODUCTS.filter((p) => p.type === 'upratna' && p.planets.includes(k));
                  return (
                    <tr key={k}>
                      <td className={styles.nowrap}>
                        <span className={styles.dot} style={{ background: PLANETS[k].color }} /> {t(PLANETS[k].name)}
                      </td>
                      <td>
                        <Link href={`/ratna-shop/${main.slug}`}>{t(main.name)}</Link>
                      </td>
                      <td className={styles.nowrap}>
                        {formatINR(main.low)} – {formatINR(main.high)}+ / {main.unit === 'carat' ? t({ en: 'carat', hi: 'कैरेट' }) : t({ en: 'ratti', hi: 'रत्ती' })}
                      </td>
                      <td>
                        {subs.map((s, i) => (
                          <span key={s.slug}>
                            {i > 0 && ', '}
                            <Link href={`/ratna-shop/${s.slug}`}>{t(s.name)}</Link>
                          </span>
                        ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className={styles.small}>
            {t({
              en: 'Prices are average market estimates. The actual price depends on origin (Burmese, Ceylon, Zambian…), clarity, depth of colour, cut and lab certificate.',
              hi: 'रत्नों के मूल्य बाज़ार के औसत अनुमान हैं। वास्तविक कीमत रत्न के मूल स्थान (जैसे बर्मी, सीलोन, ज़ाम्बियन), पारदर्शिता, रंग की गहराई, कट और प्रमाणित लैब सर्टिफिकेट के अनुसार कम या अधिक हो सकती है।',
            })}
          </p>
        </section>

        <details className={styles.credits}>
          <summary>{t({ en: 'Photo credits', hi: 'चित्र आभार' })}</summary>
          <p>{t({ en: 'Product photos are illustrative, from Wikimedia Commons:', hi: 'उत्पाद चित्र प्रतीकात्मक हैं, Wikimedia Commons से:' })}</p>
          <ul>
            {Object.entries(IMAGE_CREDITS).map(([name, c]) => (
              <li key={name}>
                <a href={c.source} target="_blank" rel="noopener noreferrer">
                  {name}
                </a>{' '}
                — {c.author || 'Unknown'} · {c.license}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </>
  );
}
