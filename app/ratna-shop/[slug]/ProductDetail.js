'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Check, ChevronRight, Minus, Plus, ShoppingBag, Zap } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useCart } from '@/lib/shop/cart';
import { asList } from '@/lib/api';
import { getProductBySlug } from '@/lib/services/shop';
import {
  ADDONS,
  CARAT_OPTIONS,
  FORMS,
  GRADES,
  PLANETS,
  applyServerProducts,
  visibleProducts,
  RATTI_OPTIONS,
  defaultWeight,
  describe,
  formatINR,
  getProduct,
  itemPrice,
  unitPrice,
} from '@/lib/shop/products';
import GemImage from '@/components/shop/GemImage';
import ProductCard from '@/components/shop/ProductCard';
import styles from '@/components/shop/shop.module.css';

const STRONG = ['neelam-blue-sapphire', 'heera-diamond', 'gomed-hessonite', 'lahsuniya-cats-eye'];

/** Loads GET /shop/products?slug=… (server price, stock, related) and merges it over the local catalogue. */
export default function ProductDetail({ slug }) {
  const { t } = useLang();
  const { catalogVersion } = useCart();
  const [state, setState] = useState({ loading: !getProduct(slug), related: null, missing: false, version: 0 });

  useEffect(() => {
    let alive = true;
    getProductBySlug(slug)
      .then((res) => {
        const d = res.data || {};
        const row = d.product || (d.slug ? d : asList(d)[0]);
        if (row) applyServerProducts([row]);
        const rel = asList(d.related || row?.related || []);
        if (rel.length) applyServerProducts(rel);
        if (alive) setState((s) => ({ loading: false, missing: !getProduct(slug), related: rel.length ? rel.map((r) => r.slug).filter(Boolean) : null, version: s.version + 1 }));
      })
      .catch(() => alive && setState((s) => ({ ...s, loading: false, missing: !getProduct(slug) })));
    return () => {
      alive = false;
    };
  }, [slug]);

  const product = getProduct(slug);
  if (!product || product.hidden) {
    return (
      <div className={`container page-top ${styles.page}`}>
        <div className={styles.emptyBox}>
          <p>{state.loading ? t({ en: 'Loading…', hi: 'लोड हो रहा है…' }) : t({ en: 'This gemstone is not available.', hi: 'यह रत्न उपलब्ध नहीं है।' })}</p>
          {!state.loading && (
            <Link href="/ratna-shop" className="btn btn-primary">
              {t({ en: 'Browse gemstones', hi: 'रत्न देखें' })}
            </Link>
          )}
        </div>
      </div>
    );
  }
  return <ProductView key={`${slug}-${catalogVersion}-${state.version}`} product={product} relatedSlugs={state.related} />;
}

function ProductView({ product, relatedSlugs }) {
  const { t, lang } = useLang();
  const router = useRouter();
  const { add } = useCart();

  const [grade, setGrade] = useState('standard');
  const [weight, setWeight] = useState(defaultWeight(product));
  const [form, setForm] = useState('loose');
  const [addons, setAddons] = useState(['certificate']);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const planet = PLANETS[product.planets[0]];
  const isCarat = product.unit === 'carat';
  const unitLabel = isCarat ? t({ en: 'carat', hi: 'कैरेट' }) : t({ en: 'ratti', hi: 'रत्ती' });
  const weights = isCarat ? CARAT_OPTIONS : RATTI_OPTIONS;
  const cfg = { grade, weight, form, addons };
  const price = itemPrice(product, cfg);

  const toggleAddon = (id) => setAddons((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  const addToCart = () => {
    add(product.slug, cfg, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };
  const buyNow = () => {
    add(product.slug, cfg, qty);
    router.push('/ratna-shop/checkout');
  };

  const PRODUCTS = visibleProducts();
  const related = (relatedSlugs ? relatedSlugs.map(getProduct) : product.type === 'ratna'
      ? PRODUCTS.filter((p) => p.type === 'upratna' && p.planets.includes(product.planets[0]))
      : [getProduct(product.substitute), ...PRODUCTS.filter((p) => p.slug !== product.slug && p.type === 'upratna' && p.planets.some((k) => product.planets.includes(k)))]).filter((p) => p && !p.hidden);

  const name = lang === 'hi' ? product.name.hi : product.name.en;
  const alt = lang === 'hi' ? product.name.en : product.name.hi;

  return (
    <div className={`container page-top ${styles.page}`}>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <Link href="/">{t({ en: 'Home', hi: 'होम' })}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link href="/ratna-shop">{t({ en: 'Ratna Shop', hi: 'रत्न भंडार' })}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">{name}</span>
      </nav>

      <div className={styles.detail}>
        <div className={styles.gallery}>
          <div className={styles.galleryMain} style={{ '--pc': planet.color }}>
            <GemImage product={product} alt={name} priority />
          </div>
          <p className={styles.small}>{t({ en: 'Photo is illustrative; every natural stone is unique.', hi: 'चित्र प्रतीकात्मक है; हर प्राकृतिक रत्न अद्वितीय होता है।' })}</p>
        </div>

        <div className={styles.info}>
          <div className={styles.planetRow}>
            <span className={`${styles.typeTag} ${styles.typeInline} ${product.type === 'ratna' ? styles.typeRatna : ''}`}>
              {product.type === 'ratna' ? t({ en: 'Main Ratna', hi: 'मुख्य रत्न' }) : t({ en: 'Upratna', hi: 'उपरत्न' })}
            </span>
            {product.planets.map((k) => (
              <Link key={k} href={`/ratna-shop?graha=${k}`} className={styles.planetChip} style={{ '--pc': PLANETS[k].color }}>
                {t(PLANETS[k].name)}
              </Link>
            ))}
          </div>
          <h1 className={styles.title}>
            {name} <small>({alt})</small>
          </h1>
          <p className={styles.highlight}>{t(product.highlight)}</p>
          <p className={styles.about}>{t(describe(product))}</p>
          {product.origin && (
            <p className={styles.meta}>
              <strong>{t({ en: 'Origin', hi: 'उत्पत्ति' })}:</strong> {t(product.origin)}
            </p>
          )}

          <div className={styles.priceBox}>
            <div>
              <span className={styles.bigPrice}>{formatINR(price.total * qty)}</span>
              <small>
                {formatINR(unitPrice(product, grade))} / {unitLabel} × {weight}
                {qty > 1 ? ` × ${qty}` : ''}
              </small>
            </div>
            <small className={styles.range}>
              {t({ en: 'Market range', hi: 'बाज़ार मूल्य' })}: {formatINR(product.low)} – {formatINR(product.high)}+ / {unitLabel}
              {product.estimated && ` (${t({ en: 'estimate', hi: 'अनुमानित' })})`}
            </small>
          </div>

          <fieldset className={styles.opt}>
            <legend>{t({ en: 'Quality grade', hi: 'गुणवत्ता' })}</legend>
            <div className={styles.gradeGrid}>
              {GRADES.filter((g) => !g.hidden).map((g) => (
                <label key={g.id} className={styles.gradeCard} data-on={grade === g.id}>
                  <input type="radio" name="grade" value={g.id} checked={grade === g.id} onChange={() => setGrade(g.id)} />
                  <strong>{t(g.label)}</strong>
                  <span>
                    {formatINR(unitPrice(product, g.id))}/{unitLabel}
                  </span>
                  <small>{t(g.note)}</small>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.opt}>
            <legend>
              {t({ en: 'Weight', hi: 'वज़न' })} ({unitLabel})
            </legend>
            <div className={styles.chips}>
              {weights.map((w) => (
                <button key={w} type="button" className={styles.chip} aria-pressed={weight === w} onClick={() => setWeight(w)}>
                  {w}
                </button>
              ))}
            </div>
            {!isCarat && (
              <small className={styles.hint}>
                {t({
                  en: '1 ratti ≈ 0.91 carat. A common rule is 1 ratti for every 10–12 kg of body weight.',
                  hi: '1 रत्ती ≈ 0.91 कैरेट। सामान्य नियम: शरीर के हर 10–12 किलो वज़न पर 1 रत्ती।',
                })}
              </small>
            )}
          </fieldset>

          <fieldset className={styles.opt}>
            <legend>{t({ en: 'Make it', hi: 'बनवाएँ' })}</legend>
            <div className={styles.chips}>
              {FORMS.filter((f) => !f.hidden).map((f) => (
                <button key={f.id} type="button" className={styles.chip} aria-pressed={form === f.id} onClick={() => setForm(f.id)}>
                  {t(f.label)}
                  {f.price > 0 && <em> +{formatINR(f.price)}</em>}
                </button>
              ))}
            </div>
            <small className={styles.hint}>
              {t({ en: 'Recommended metal', hi: 'उपयुक्त धातु' })}: {t(planet.metal)}
            </small>
          </fieldset>

          <fieldset className={styles.opt}>
            <legend>{t({ en: 'Add-ons', hi: 'अतिरिक्त सेवाएँ' })}</legend>
            {ADDONS.filter((a) => !a.hidden).map((a) => {
              const free = a.freeAbove && price.stone >= a.freeAbove;
              return (
                <label key={a.id} className={styles.addon}>
                  <input type="checkbox" checked={addons.includes(a.id)} onChange={() => toggleAddon(a.id)} />
                  <span>
                    <strong>{t(a.label)}</strong>
                    <small>{t(a.note)}</small>
                  </span>
                  <em>{free ? t({ en: 'Free', hi: 'निःशुल्क' }) : `+${formatINR(a.price)}`}</em>
                </label>
              );
            })}
          </fieldset>

          <div className={styles.buyRow}>
            <div className={styles.qty} aria-label={t({ en: 'Quantity', hi: 'मात्रा' })}>
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="−">
                <Minus size={16} />
              </button>
              <span aria-live="polite">{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(9, q + 1))} aria-label="+">
                <Plus size={16} />
              </button>
            </div>
            <button type="button" className="btn btn-ghost" onClick={addToCart} disabled={product.inStock === false}>
              {added ? <Check size={17} /> : <ShoppingBag size={17} />}
              {added ? t({ en: 'Added', hi: 'जोड़ा गया' }) : t({ en: 'Add to cart', hi: 'टोकरी में डालें' })}
            </button>
            <button type="button" className="btn btn-primary" onClick={buyNow} disabled={product.inStock === false}>
              <Zap size={17} /> {t({ en: 'Buy now', hi: 'अभी खरीदें' })}
            </button>
          </div>
          {product.inStock === false && (
            <p className="error-text" role="status">
              {t({ en: 'Out of stock right now. Ask us on the contact page and we will source it for you.', hi: 'अभी स्टॉक में नहीं है। संपर्क पृष्ठ पर पूछें, हम मँगवा देंगे।' })}
            </p>
          )}
          {added && (
            <p className={styles.addedNote} role="status">
              {t({ en: 'Added to your cart.', hi: 'टोकरी में जोड़ दिया गया।' })} <Link href="/ratna-shop/cart">{t({ en: 'View cart →', hi: 'टोकरी देखें →' })}</Link>
            </p>
          )}

          <dl className={styles.breakdown}>
            <div>
              <dt>{t({ en: 'Stone', hi: 'रत्न' })}</dt>
              <dd>{formatINR(price.stone)}</dd>
            </div>
            <div>
              <dt>{t({ en: 'Making', hi: 'बनवाई' })}</dt>
              <dd>{formatINR(price.form)}</dd>
            </div>
            <div>
              <dt>{t({ en: 'Add-ons', hi: 'अतिरिक्त' })}</dt>
              <dd>{formatINR(price.addons)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <section className={styles.wear}>
        <h2>{t({ en: 'How to wear (Dharan Vidhi)', hi: 'धारण विधि' })}</h2>
        <div className={styles.wearGrid}>
          <div>
            <small>{t({ en: 'Day', hi: 'दिन' })}</small>
            <strong>{t(planet.day)}</strong>
          </div>
          <div>
            <small>{t({ en: 'Finger', hi: 'उँगली' })}</small>
            <strong>{t(planet.finger)}</strong>
          </div>
          <div>
            <small>{t({ en: 'Metal', hi: 'धातु' })}</small>
            <strong>{t(planet.metal)}</strong>
          </div>
          <div>
            <small>{t({ en: 'Time', hi: 'समय' })}</small>
            <strong>{t(planet.time)}</strong>
          </div>
        </div>
        <p className={styles.mantra}>
          <small>{t({ en: 'Beej mantra — chant 108 times', hi: 'बीज मंत्र — 108 बार जाप करें' })}</small>
          <span lang="sa">{planet.mantra}</span>
        </p>
        <ol className={styles.steps}>
          <li>{t({ en: 'The night before, keep the ring in raw cow milk mixed with Ganga jal.', hi: 'धारण से एक रात पहले अंगूठी को कच्चे गाय के दूध और गंगाजल में रखें।' })}</li>
          <li>{t({ en: 'In the morning, bathe, sit facing east and rinse the ring with clean water.', hi: 'प्रातः स्नान कर पूर्व दिशा की ओर मुख करके बैठें और अंगूठी को शुद्ध जल से धोएँ।' })}</li>
          <li>{t({ en: 'Offer flowers, incense and a lamp; chant the beej mantra 108 times.', hi: 'पुष्प, धूप और दीप अर्पित करें; बीज मंत्र का 108 बार जाप करें।' })}</li>
          <li>{t({ en: `Wear it on the ${planet.finger.en.toLowerCase()} of your right hand (left for women, if your family follows that custom).`, hi: `दाएँ हाथ की ${planet.finger.hi} में धारण करें (परंपरा अनुसार महिलाएँ बाएँ हाथ में)।` })}</li>
          <li>{t({ en: 'The stone should touch the skin. Remove it if you feel unwell, and consult your astrologer.', hi: 'रत्न त्वचा को स्पर्श करे। कोई अशुभ अनुभव हो तो उतारें और ज्योतिषी से परामर्श करें।' })}</li>
        </ol>
        <p className={styles.small}>
          {t({ en: 'Planet gives', hi: 'ग्रह से प्राप्त' })}: {t(planet.gives)}.{' '}
          <Link href="/karmkand/pooja-paddhati">{t({ en: 'Learn pooja vidhi →', hi: 'पूजा विधि सीखें →' })}</Link>
        </p>
        {STRONG.includes(product.slug) && (
          <p className={styles.caution}>
            <AlertTriangle size={16} aria-hidden="true" />
            <span>
              {t({
                en: 'This is a strong ratna. Wear it only after a kundli check — try it for 3 days first (under your pillow or tied to the arm) and watch for any adverse signs.',
                hi: 'यह तीव्र प्रभाव वाला रत्न है। कुंडली जाँच के बाद ही धारण करें — पहले 3 दिन परीक्षण करें (तकिये के नीचे या बाँह पर बाँधकर) और कोई अशुभ संकेत देखें।',
              })}{' '}
              <Link href="/astrologers">{t({ en: 'Ask an astrologer →', hi: 'ज्योतिषी से पूछें →' })}</Link>
            </span>
          </p>
        )}
      </section>

      {related.length > 0 && (
        <section className={styles.related}>
          <h2>
            {product.type === 'ratna'
              ? t({ en: 'Affordable upratna alternatives', hi: 'किफायती उपरत्न विकल्प' })
              : t({ en: 'Main ratna & other upratnas', hi: 'मुख्य रत्न एवं अन्य उपरत्न' })}
          </h2>
          <div className={styles.grid}>
            {related.slice(0, 4).map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
