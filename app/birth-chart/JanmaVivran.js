'use client';

import { useLang } from '@/lib/i18n';
import { namakshar } from '@/lib/janmaVivran';
import styles from './janmaVivran.module.css';

// Quick check shown at the top of the Kundli: Gandmool, Manglik, Paya and Namakshar.
export default function JanmaVivran({ kundli: k, name }) {
  const { t } = useLang();
  const g = k.gandmool;
  const m = k.manglikInfo;
  const py = k.paya;
  const nm = namakshar(k.nakshatra, name);
  const nakName = `${t(k.nakshatra.name)} · ${t({ en: 'Pada', hi: 'चरण' })} ${k.nakshatra.pada}`;

  const tiles = [
    {
      key: 'gandmool',
      title: { en: 'Gandmool', hi: 'गंडमूल' },
      tone: g.present ? 'bad' : 'good',
      verdict: g.present ? (g.gandanta ? { en: 'Yes · Gandanta', hi: 'हाँ · गंडांत' } : { en: 'Yes', hi: 'हाँ' }) : { en: 'No', hi: 'नहीं' },
      body: g.present ? (
        <>
          <p>{t({ en: `Moon in ${g.nakshatra.name.en}, pada ${g.nakshatra.pada}.`, hi: `चंद्र ${g.nakshatra.name.hi} नक्षत्र के ${g.nakshatra.pada} चरण में।` })}</p>
          <p>
            <b>{t({ en: 'Traditional effect:', hi: 'पारंपरिक फल:' })}</b> {t(g.effect)}
          </p>
          <p className={styles.note}>
            {t({
              en: 'Mool shanti is done on the 27th day after birth, when the Moon returns to the same nakshatra.',
              hi: 'जन्म के 27वें दिन, जब चंद्र उसी नक्षत्र में लौटे, मूल शांति कराई जाती है।',
            })}
          </p>
        </>
      ) : (
        <p>{t({ en: `Moon in ${k.nakshatra.name.en}, which is not a Gandmool nakshatra.`, hi: `चंद्र ${k.nakshatra.name.hi} नक्षत्र में है, जो गंडमूल नक्षत्र नहीं है।` })}</p>
      ),
    },
    {
      key: 'manglik',
      title: { en: 'Manglik', hi: 'मांगलिक' },
      tone: m.level === 'poorna' ? 'bad' : m.level === 'anshik' ? 'mixed' : 'good',
      verdict: m.level === 'poorna' ? { en: 'Yes · Poorna', hi: 'हाँ · पूर्ण' } : m.level === 'anshik' ? { en: `Anshik · ${m.percent}%`, hi: `आंशिक · ${m.percent}%` } : { en: 'No', hi: 'नहीं' },
      body: (
        <p>
          {t({
            en: `Mars is in house ${m.fromLagna} from the Lagna, ${m.fromMoon} from the Moon and ${m.fromVenus} from Venus.`,
            hi: `मंगल लग्न से ${m.fromLagna}वें, चंद्र से ${m.fromMoon}वें और शुक्र से ${m.fromVenus}वें भाव में है।`,
          })}{' '}
          <a href="#manglik">{t({ en: 'Details below ↓', hi: 'विवरण नीचे ↓' })}</a>
        </p>
      ),
    },
    {
      key: 'paya',
      title: { en: 'Paya', hi: 'पाया' },
      tone: py.tone,
      verdict: py.name,
      icon: py.icon,
      body: (
        <>
          <p>{t(py.text)}</p>
          <p className={styles.note}>{t({ en: `Moon is in house ${py.moonHouse} from the Lagna.`, hi: `चंद्र लग्न से ${py.moonHouse}वें भाव में है।` })}</p>
        </>
      ),
    },
    {
      key: 'naam',
      title: { en: 'Name letter (Namakshar)', hi: 'नामाक्षर' },
      tone: 'neutral',
      verdict: { en: `${nm.main.hi} (${nm.main.en})`, hi: `${nm.main.hi} (${nm.main.en})` },
      body: (
        <>
          <p>{t({ en: `A name should begin with this syllable, from ${nakName}.`, hi: `${nakName} के अनुसार नाम इस अक्षर से आरंभ होना चाहिए।` })}</p>
          <div className={styles.syllables}>
            {nm.syllables.map((s) => (
              <span key={s.pada} className={s.pada === nm.main.pada ? styles.sylMain : ''} title={t({ en: `Pada ${s.pada}`, hi: `चरण ${s.pada}` })}>
                {s.hi} <small>{s.en}</small>
              </span>
            ))}
          </div>
          {nm.nameCheck && (
            <p className={styles.note}>
              {nm.nameCheck.matchesPada
                ? t({ en: `“${name}” starts with the right syllable.`, hi: `“${name}” सही अक्षर से आरंभ होता है।` })
                : nm.nameCheck.matchesNakshatra
                  ? t({ en: `“${name}” (${nm.nameCheck.syllable}) is from the same nakshatra, but a different pada.`, hi: `“${name}” (${nm.nameCheck.syllable}) इसी नक्षत्र का है, पर दूसरे चरण का।` })
                  : t({ en: `“${name}” (${nm.nameCheck.syllable}) is not from the birth nakshatra.`, hi: `“${name}” (${nm.nameCheck.syllable}) जन्म नक्षत्र का अक्षर नहीं है।` })}
            </p>
          )}
        </>
      ),
    },
  ];

  return (
    <div className={`card fade-up ${styles.wrap}`}>
      <h3>{t({ en: 'Janm Vivran: Dosha & Namakshar', hi: 'जन्म विवरण: दोष और नामाक्षर' })}</h3>
      <div className={styles.tiles}>
        {tiles.map((tl) => (
          <div key={tl.key} className={`${styles.tile} ${styles[tl.tone]}`}>
            <small>{t(tl.title)}</small>
            <strong>
              {tl.icon && <span aria-hidden="true">{tl.icon} </span>}
              {t(tl.verdict)}
            </strong>
            {tl.body}
          </div>
        ))}
      </div>
    </div>
  );
}
