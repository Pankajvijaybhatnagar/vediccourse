import { SIGNS } from './zodiac';
import { manglikDosha } from './manglik';
import { gandmool, paya } from './janmaVivran';
import { grahaLongitudes, ascendant, moonPhase } from './astro';
import { sidereal, nakshatraOf, ayanamsa } from './panchang';

const p = (en, hi) => ({ en, hi });

export const GRAHAS = [
  { key: 'sun', name: p('Sun', 'सूर्य'), abbr: p('Su', 'सू') },
  { key: 'moon', name: p('Moon', 'चंद्र'), abbr: p('Mo', 'चं') },
  { key: 'mars', name: p('Mars', 'मंगल'), abbr: p('Ma', 'मं') },
  { key: 'mercury', name: p('Mercury', 'बुध'), abbr: p('Me', 'बु') },
  { key: 'jupiter', name: p('Jupiter', 'गुरु'), abbr: p('Ju', 'गु') },
  { key: 'venus', name: p('Venus', 'शुक्र'), abbr: p('Ve', 'शु') },
  { key: 'saturn', name: p('Saturn', 'शनि'), abbr: p('Sa', 'श') },
  { key: 'rahu', name: p('Rahu', 'राहु'), abbr: p('Ra', 'रा') },
  { key: 'ketu', name: p('Ketu', 'केतु'), abbr: p('Ke', 'के') },
];

// Vimshottari order, starting from Ketu (lord of Ashwini), with period in years.
const DASHA = [
  ['ketu', 7], ['venus', 20], ['sun', 6], ['moon', 10], ['mars', 7], ['rahu', 18], ['jupiter', 16], ['saturn', 19], ['mercury', 17],
];

const YEAR_MS = 365.25 * 86400000;

// Asta (combustion) orbs: a graha within this many degrees of the Sun is combust.
// Classical values (Surya Siddhanta / Phaladeepika); Mercury and Venus have a smaller orb when retrograde.
export const COMBUST_ORB = { moon: 12, mars: 17, mercury: 14, jupiter: 11, venus: 10, saturn: 15 };
const COMBUST_ORB_RETRO = { mercury: 12, venus: 8 };

/** Angular distance between two longitudes, 0–180°. */
export const lonGap = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

/** Is graha `key` at `lon` combust by the Sun at `sunLon`? The Sun, Rahu and Ketu are never combust. */
export function isCombust(key, lon, sunLon, retro) {
  if (!(key in COMBUST_ORB)) return false;
  const orb = retro && key in COMBUST_ORB_RETRO ? COMBUST_ORB_RETRO[key] : COMBUST_ORB[key];
  return lonGap(lon, sunLon) < orb;
}

function vimshottari(moonSid, birthUtc) {
  const span = 360 / 27;
  const nak = Math.floor(moonSid / span);
  const traversed = (moonSid % span) / span;
  const startIdx = nak % 9;
  const periods = [];
  let cursor = birthUtc.getTime() - traversed * DASHA[startIdx][1] * YEAR_MS; // back-date to the dasha's true start
  for (let i = 0; i < 9; i++) {
    const [lord, years] = DASHA[(startIdx + i) % 9];
    const end = cursor + years * YEAR_MS;
    periods.push({ lord, years, start: new Date(Math.max(cursor, birthUtc.getTime())), end: new Date(end) });
    cursor = end;
  }
  return periods;
}

/**
 * Builds a sidereal (Lahiri) Vedic birth chart with whole-sign houses.
 * @param {{date: string, time: string, lat: number, lon: number, tz: number}} input
 */
export function buildKundli({ date, time, lat, lon, tz }) {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = (time || '12:00').split(':').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d, hh, mm) - tz * 3600000);

  const tropical = grahaLongitudes(utc);
  const lagnaLon = sidereal(ascendant(utc, lat, lon), utc);
  const lagnaSign = Math.floor(lagnaLon / 30);

  const planets = GRAHAS.map((g) => {
    const lon = sidereal(tropical[g.key].lon, utc);
    const signIdx = Math.floor(lon / 30);
    return {
      ...g,
      lon,
      sign: SIGNS[signIdx],
      degree: lon % 30,
      nakshatra: nakshatraOf(lon),
      house: ((signIdx - lagnaSign + 12) % 12) + 1,
      retro: tropical[g.key].retro && !['rahu', 'ketu'].includes(g.key),
    };
  });
  const sunLon = planets[0].lon;
  for (const pl of planets) {
    pl.sunGap = lonGap(pl.lon, sunLon);
    pl.combust = isCombust(pl.key, pl.lon, sunLon, pl.retro);
  }

  const moon = planets.find((pl) => pl.key === 'moon');
  const mars = planets.find((pl) => pl.key === 'mars');
  const dashas = vimshottari(moon.lon, utc);
  const manglikInfo = manglikDosha({ lagna: { lon: lagnaLon }, planets });
  const now = Date.now();

  return {
    utc,
    ayanamsa: ayanamsa(utc),
    lagna: { lon: lagnaLon, sign: SIGNS[lagnaSign], degree: lagnaLon % 30, nakshatra: nakshatraOf(lagnaLon) },
    planets,
    rashi: moon.sign,
    nakshatra: moon.nakshatra,
    westernSun: SIGNS[Math.floor(tropical.sun.lon / 30)],
    phase: moonPhase(tropical.sun.lon, tropical.moon.lon),
    // Lagna 40% → Moon +30% → Venus +30% (see lib/manglik.js).
    manglik: manglikInfo.present,
    manglikInfo,
    marsHouse: mars.house,
    gandmool: gandmool(moon.nakshatra),
    paya: paya(moon.house),
    dashas,
    currentDasha: dashas.find((ds) => ds.start.getTime() <= now && ds.end.getTime() > now),
  };
}
