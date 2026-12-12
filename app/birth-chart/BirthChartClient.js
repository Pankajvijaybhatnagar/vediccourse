'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { localizeSign } from '@/lib/zodiac';
import { buildKundli, GRAHAS } from '@/lib/kundli';
import { CITIES } from '@/lib/panchang';
import { lifePath, mulank, MEANINGS } from '@/lib/numerology';
import { useLang } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import BirthPlacePicker from '@/components/BirthPlacePicker';
import Phaladesh from './Phaladesh';
import JanmaVivran from './JanmaVivran';
import NorthIndianChart from '@/components/NorthIndianChart';
import ManglikMeter from '@/components/ManglikMeter';
import { SaveButton, SavedList, useSavedList, fmtWhen, pickText } from '@/components/saved/Saved';
import { createKundli, deleteKundli, getKundli, listKundlis, updateKundli } from '@/lib/services/userData';
import styles from './birthchart.module.css';

// Places outside India (Indian places come from the State → District → Village picker).
const ABROAD = CITIES.filter((c) => c.tz !== 5.5);

const fmtDeg = (d) => `${Math.floor(d)}° ${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`;

export default function BirthChartClient() {
  const { t, lang } = useLang();
  const [form, setForm] = useState({ name: '', date: '', time: '06:00', country: 'india', city: ABROAD[0].id, lat: '', lon: '', tz: '5.5' });
  const [indiaPlace, setIndiaPlace] = useState(null);
  const onIndiaPlace = useCallback((p) => {
    setIndiaPlace(p);
    if (p) setErrors((er) => ({ ...er, place: undefined }));
  }, []);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const resultRef = useRef(null);
  const locale = lang === 'hi' ? 'hi-IN' : 'en-IN';

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = { en: 'Please enter your name.', hi: 'कृपया अपना नाम दर्ज करें।' };
    if (!form.date) next.date = { en: 'Please enter your birth date.', hi: 'कृपया जन्म तिथि दर्ज करें।' };
    else if (new Date(form.date) > new Date()) next.date = { en: 'Birth date cannot be in the future.', hi: 'जन्म तिथि भविष्य की नहीं हो सकती।' };
    else if (+form.date.slice(0, 4) < 1900 || +form.date.slice(0, 4) > 2050) next.date = { en: 'Please enter a year between 1900 and 2050.', hi: 'कृपया 1900 से 2050 के बीच का वर्ष दर्ज करें।' };
    let place;
    if (form.country === 'india') {
      place = indiaPlace;
      if (!place) next.place = { en: 'Please select your birth state and district.', hi: 'कृपया जन्म का राज्य और ज़िला चुनें।' };
    } else if (form.city === 'other') {
      const lat = parseFloat(form.lat);
      const lon = parseFloat(form.lon);
      if (!(Math.abs(lat) <= 66)) next.lat = { en: 'Latitude must be between -66 and 66.', hi: 'अक्षांश -66 से 66 के बीच हो।' };
      if (!(Math.abs(lon) <= 180)) next.lon = { en: 'Longitude must be between -180 and 180.', hi: 'देशांतर -180 से 180 के बीच हो।' };
      place = { lat, lon, tz: parseFloat(form.tz) || 0, name: { en: `${lat}, ${lon}`, hi: `${lat}, ${lon}` } };
    } else {
      place = CITIES.find((c) => c.id === form.city);
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    setResult(null);
    setTimeout(() => show({ name: form.name.trim(), date: form.date, time: form.time, country: form.country, place }), 700);
  };

  /** Builds the chart from birth details (form submit, or a kundli saved in the account). */
  const show = useCallback(({ name, date, time, country, place }) => {
    const kundli = buildKundli({ date, time, lat: Number(place.lat), lon: Number(place.lon), tz: Number(place.tz) });
    setResult({ kundli, name, place: place.name, placeData: place, country, date, time });
    setLoading(false);
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }, []);

  /* ---------- saved kundlis (account) ---------- */
  const { user } = useAuth();
  const saved = useSavedList(listKundlis);
  const openSaved = useCallback(
    (sk) => {
      if (!sk?.place || !sk.date) return;
      const time = String(sk.time || '06:00').slice(0, 5);
      setForm((f) => ({ ...f, name: sk.name || '', date: sk.date, time, country: sk.country || 'india' }));
      show({ name: sk.name || sk.label || '', date: sk.date, time, country: sk.country || 'india', place: sk.place });
    },
    [show]
  );

  // /birth-chart?kundli=<id> opens a saved kundli.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('kundli');
    if (!id || !user) return;
    getKundli(id)
      .then((res) => openSaved(Array.isArray(res.data) ? res.data[0] : res.data?.kundli || res.data))
      .catch(() => {});
  }, [user, openSaved]);

  const saveKundli = (label) => {
    const p = result.placeData || {};
    const kd = result.kundli;
    return createKundli({
      label: label || result.name,
      name: result.name,
      date: result.date,
      time: result.time,
      country: result.country,
      place: { name: p.name, lat: p.lat, lon: p.lon, tz: p.tz, stateId: p.stateId || '', districtId: p.districtId || '', village: p.village || '' },
      summary: { lagna: kd.lagna.sign.slug, rashi: kd.rashi.slug, nakshatra: kd.nakshatra.name?.en || '', manglik: Boolean(kd.manglik) },
      isPrimary: !saved.items.length,
    }).then((res) => {
      saved.reload();
      return res;
    });
  };

  const k = result?.kundli;
  const L = (sign) => localizeSign(sign, lang);
  const grahaName = (key) => t(GRAHAS.find((g) => g.key === key).name);
  const retroList = k ? k.planets.filter((pl) => pl.retro) : [];
  const combustList = k ? k.planets.filter((pl) => pl.combust) : [];

  return (
    <section className={styles.section}>
      <div className="container">
        <form className={`card card-glow ${styles.form}`} onSubmit={submit} noValidate>
          <div className={styles.fields}>
            <div className={`field ${styles.full}`}>
              <label htmlFor="bc-name">{t({ en: 'Full name', hi: 'पूरा नाम' })}</label>
              <input id="bc-name" className={`input ${errors.name ? 'invalid' : ''}`} placeholder={t({ en: 'e.g. Aarav Sharma', hi: 'जैसे: आरव शर्मा' })} value={form.name} onChange={update('name')} />
              {errors.name && <span className="error-text">{t(errors.name)}</span>}
            </div>
            <div className="field">
              <label htmlFor="bc-date">{t({ en: 'Date of birth', hi: 'जन्म तिथि' })}</label>
              <input id="bc-date" type="date" className={`input ${errors.date ? 'invalid' : ''}`} value={form.date} onChange={update('date')} />
              {errors.date && <span className="error-text">{t(errors.date)}</span>}
            </div>
            <div className="field">
              <label htmlFor="bc-time">{t({ en: 'Time of birth', hi: 'जन्म समय' })}</label>
              <input id="bc-time" type="time" className="input" value={form.time} onChange={update('time')} />
            </div>
            <div className={`field ${styles.full}`}>
              <label htmlFor="bc-country">{t({ en: 'Place of birth (Janam Sthan)', hi: 'जन्म स्थान' })}</label>
              <select id="bc-country" className="input" value={form.country} onChange={update('country')}>
                <option value="india">{t({ en: 'India', hi: 'भारत' })}</option>
                <option value="abroad">{t({ en: 'Outside India', hi: 'भारत के बाहर' })}</option>
              </select>
            </div>
            {form.country === 'india' ? (
              <BirthPlacePicker onChange={onIndiaPlace} error={errors.place} />
            ) : (
              <div className={`field ${styles.full}`}>
                <label htmlFor="bc-city">{t({ en: 'City', hi: 'शहर' })}</label>
                <select id="bc-city" className="input" value={form.city} onChange={update('city')}>
                  {ABROAD.map((c) => (
                    <option key={c.id} value={c.id}>
                      {t(c.name)}
                    </option>
                  ))}
                  <option value="other">{t({ en: 'Other (enter coordinates)', hi: 'अन्य (निर्देशांक दर्ज करें)' })}</option>
                </select>
              </div>
            )}
            {form.country === 'abroad' && form.city === 'other' && (
              <>
                <div className="field">
                  <label htmlFor="bc-lat">{t({ en: 'Latitude (N +)', hi: 'अक्षांश (उत्तर +)' })}</label>
                  <input id="bc-lat" inputMode="decimal" className={`input ${errors.lat ? 'invalid' : ''}`} placeholder="26.85" value={form.lat} onChange={update('lat')} />
                  {errors.lat && <span className="error-text">{t(errors.lat)}</span>}
                </div>
                <div className="field">
                  <label htmlFor="bc-lon">{t({ en: 'Longitude (E +)', hi: 'देशांतर (पूर्व +)' })}</label>
                  <input id="bc-lon" inputMode="decimal" className={`input ${errors.lon ? 'invalid' : ''}`} placeholder="80.95" value={form.lon} onChange={update('lon')} />
                  {errors.lon && <span className="error-text">{t(errors.lon)}</span>}
                </div>
                <div className={`field ${styles.full}`}>
                  <label htmlFor="bc-tz">{t({ en: 'UTC offset (hours)', hi: 'UTC अंतर (घंटे)' })}</label>
                  <input id="bc-tz" inputMode="decimal" className="input" placeholder="5.5" value={form.tz} onChange={update('tz')} />
                </div>
              </>
            )}
          </div>
          <p className={styles.hint}>
            {t({
              en: "Don't know your exact birth time? Your Rashi and Nakshatra will still be accurate, but the Lagna needs the correct time.",
              hi: 'सही जन्म समय नहीं पता? राशि और नक्षत्र फिर भी सही रहेंगे, पर लग्न के लिए सही समय आवश्यक है।',
            })}
          </p>
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
            {loading ? (
              <>
                <span className={styles.spinner} aria-hidden="true" /> {t({ en: 'Calculating planetary positions…', hi: 'ग्रह स्थिति की गणना हो रही है…' })}
              </>
            ) : (
              `✦ ${t({ en: 'Generate Free Kundli', hi: 'मुफ़्त कुंडली बनाएँ' })}`
            )}
          </button>
        </form>

        <SavedList
          title={{ en: 'My saved kundlis', hi: 'मेरी सहेजी गई कुंडलियाँ' }}
          list={saved}
          getTitle={(sk) => `${sk.label || sk.name}${sk.isPrimary ? ' ★' : ''}`}
          getSubtitle={(sk) => [sk.name !== sk.label && sk.name, sk.date && fmtWhen(sk.date, lang), String(sk.time || '').slice(0, 5), pickText(sk.place?.name, lang)].filter(Boolean).join(' · ')}
          onOpen={openSaved}
          onRename={(sk, label) => updateKundli(sk.id, { label })}
          onDelete={(sk) => deleteKundli(sk.id)}
        />

        {k && (
          <div ref={resultRef} className={styles.result}>
            <div className={`${styles.summary} fade-up`}>
              <div>
                <span className="eyebrow">{t({ en: 'Janam Kundli', hi: 'जन्म कुंडली' })}</span>
                <h2>{result.name}</h2>
                <p className="muted">
                  {new Date(`${result.date}T00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })} · {result.time} · {t(result.place)}
                </p>
              </div>
              <div className={styles.keyFacts}>
                {[
                  [{ en: 'Lagna (Ascendant)', hi: 'लग्न' }, L(k.lagna.sign).name, k.lagna.sign.glyph],
                  [{ en: 'Rashi (Moon sign)', hi: 'राशि (चंद्र)' }, L(k.rashi).name, k.rashi.glyph],
                  [{ en: 'Nakshatra', hi: 'नक्षत्र' }, `${t(k.nakshatra.name)} (${t({ en: 'Pada', hi: 'चरण' })} ${k.nakshatra.pada})`, '✶'],
                  [{ en: 'Sun sign (Western)', hi: 'सूर्य राशि (पाश्चात्य)' }, L(k.westernSun).name, k.westernSun.glyph],
                ].map(([label, value, glyph]) => (
                  <div key={label.en} className={styles.keyFact}>
                    <span className={`glyph ${styles.keyGlyph}`}>{glyph}</span>
                    <span>
                      <small>{t(label)}</small>
                      <strong>{value}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <SaveButton
              key={`${result.name}|${result.date}|${result.time}`}
              withLabel
              defaultLabel={result.name}
              labelPlaceholder={{ en: 'Label, e.g. Self, Wife', hi: 'नाम, जैसे: स्वयं, पत्नी' }}
              label={{ en: 'Save this kundli', hi: 'यह कुंडली सहेजें' }}
              onSave={saveKundli}
            />

            <JanmaVivran kundli={k} name={result.name} />

            <div className={styles.grid}>
              <div className={`card ${styles.chartCard} fade-up`}>
                <h3>{t({ en: 'Lagna Chart (D1)', hi: 'लग्न कुंडली (D1)' })}</h3>
                <NorthIndianChart kundli={k} />
                <p className={styles.chartNote}>{t({ en: 'North Indian style · Numbers show the rashi in each house · R = retrograde · C = combust', hi: 'उत्तर भारतीय शैली · अंक प्रत्येक भाव की राशि दर्शाते हैं · व = वक्री · अ = अस्त' })}</p>
              </div>

              <div className={`card ${styles.tableCard} fade-up`} style={{ animationDelay: '120ms' }}>
                <h3>{t({ en: 'Planetary Positions', hi: 'ग्रह स्थिति' })}</h3>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>{t({ en: 'Graha', hi: 'ग्रह' })}</th>
                        <th>{t({ en: 'Rashi', hi: 'राशि' })}</th>
                        <th>{t({ en: 'Degree', hi: 'अंश' })}</th>
                        <th>{t({ en: 'Nakshatra', hi: 'नक्षत्र' })}</th>
                        <th>{t({ en: 'House', hi: 'भाव' })}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className={styles.lagnaRow}>
                        <td>{t({ en: 'Lagna', hi: 'लग्न' })}</td>
                        <td>{L(k.lagna.sign).name}</td>
                        <td>{fmtDeg(k.lagna.degree)}</td>
                        <td>{t(k.lagna.nakshatra.name)}</td>
                        <td>1</td>
                      </tr>
                      {k.planets.map((pl) => (
                        <tr key={pl.key}>
                          <td>
                            {t(pl.name)}{' '}
                            {pl.retro && (
                              <span className={styles.retro} title={t({ en: 'Retrograde', hi: 'वक्री' })}>
                                {t({ en: 'R', hi: 'व' })}
                              </span>
                            )}{' '}
                            {pl.combust && (
                              <span className={styles.combust} title={t({ en: `Combust — ${pl.sunGap.toFixed(1)}° from the Sun`, hi: `अस्त — सूर्य से ${pl.sunGap.toFixed(1)}°` })}>
                                {t({ en: 'C', hi: 'अ' })}
                              </span>
                            )}
                          </td>
                          <td>{L(pl.sign).name}</td>
                          <td>{fmtDeg(pl.degree)}</td>
                          <td>
                            {t(pl.nakshatra.name)} <small>({pl.nakshatra.pada})</small>
                          </td>
                          <td>{pl.house}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className={styles.grahaStatus}>
                  <p>
                    <span className={styles.retro}>{t({ en: 'R', hi: 'व' })}</span>
                    <strong>{t({ en: 'Retrograde (Vakri):', hi: 'वक्री ग्रह:' })}</strong>{' '}
                    {retroList.length ? retroList.map((pl) => t(pl.name)).join(', ') : t({ en: 'None', hi: 'कोई नहीं' })}
                  </p>
                  <p>
                    <span className={styles.combust}>{t({ en: 'C', hi: 'अ' })}</span>
                    <strong>{t({ en: 'Combust (Asta):', hi: 'अस्त ग्रह:' })}</strong>{' '}
                    {combustList.length
                      ? combustList.map((pl) => `${t(pl.name)} (${t({ en: 'Sun', hi: 'सूर्य' })} ${t({ en: 'from', hi: 'से' })} ${pl.sunGap.toFixed(1)}°)`).join(', ')
                      : t({ en: 'None', hi: 'कोई नहीं' })}
                  </p>
                </div>
                <p className={styles.chartNote}>
                  {t({ en: 'Sidereal zodiac, Lahiri ayanamsa', hi: 'निरयन राशिचक्र, लाहिड़ी अयनांश' })} {k.ayanamsa.toFixed(2)}° ·{' '}
                  {t({
                    en: 'A planet is combust when too close to the Sun (Moon 12°, Mars 17°, Mercury 14°/12° R, Jupiter 11°, Venus 10°/8° R, Saturn 15°).',
                    hi: 'सूर्य के बहुत निकट होने पर ग्रह अस्त होता है (चंद्र 12°, मंगल 17°, बुध 14°/वक्री 12°, गुरु 11°, शुक्र 10°/वक्री 8°, शनि 15°)।',
                  })}
                </p>
              </div>
            </div>

            <div className={styles.grid3}>
              <div className={`card fade-up ${styles.dasha}`}>
                <h3>{t({ en: 'Vimshottari Mahadasha', hi: 'विंशोत्तरी महादशा' })}</h3>
                <ol>
                  {k.dashas.map((ds) => {
                    const current = ds === k.currentDasha;
                    return (
                      <li key={ds.lord} className={current ? styles.dashaNow : ''}>
                        <strong>{grahaName(ds.lord)}</strong>
                        <span>
                          {ds.start.getFullYear()} – {ds.end.getFullYear()}
                        </span>
                        {current && <em>{t({ en: 'Running', hi: 'वर्तमान' })}</em>}
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div id="manglik" className={`card fade-up ${styles.manglik} ${k.manglik ? styles.isManglik : styles.notManglik}`}>
                <h3>{t({ en: 'Manglik Dosha', hi: 'मांगलिक दोष' })}</h3>
                <ManglikMeter data={k.manglikInfo} />
                {k.manglik && (
                  <p>
                    {t({ en: 'Consult an astrologer for remedies and matching guidance before marriage.', hi: 'विवाह से पहले उपाय और मिलान के लिए ज्योतिषी से परामर्श लें।' })}
                  </p>
                )}
              </div>

              <div className={`card fade-up ${styles.extra}`}>
                <h3>{t({ en: 'Birth Moon & Numbers', hi: 'जन्म चंद्र और अंक' })}</h3>
                <div className={styles.phase}>
                  <span className={styles.phaseIcon}>{k.phase.icon}</span>
                  <span>
                    <strong>{t(k.phase.name)}</strong>
                    <small>{t(k.phase.meaning)}</small>
                  </span>
                </div>
                <div className={styles.nums}>
                  <Link href="/numerology">
                    <b className="gold-text">{mulank(result.date)}</b>
                    <small>{t({ en: 'Mulank', hi: 'मूलांक' })}</small>
                  </Link>
                  <Link href="/numerology">
                    <b className="gold-text">{lifePath(result.date)}</b>
                    <small>{t({ en: 'Bhagyank', hi: 'भाग्यांक' })}</small>
                  </Link>
                </div>
                <p className={styles.small}>{t(MEANINGS[lifePath(result.date)].title)}</p>
              </div>
            </div>

            <Phaladesh kundli={k} />

            <div className={`${styles.cta} fade-up`}>
              <div>
                <strong>{t({ en: 'Get your Kundli read by an expert', hi: 'विशेषज्ञ से अपनी कुंडली का विश्लेषण कराएँ' })}</strong>
                <span>{t({ en: 'Detailed predictions, remedies and dasha analysis. First consultation FREE.', hi: 'विस्तृत भविष्यफल, उपाय और दशा विश्लेषण। पहला परामर्श मुफ़्त।' })}</span>
              </div>
              <Link href="/astrologers" className="btn btn-primary">
                {t({ en: 'Talk to Astrologer', hi: 'ज्योतिषी से बात करें' })}
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
