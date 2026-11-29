// Birth details shown on the Kundli: Gandmool, Paya (पाया) and Namakshar (नामाक्षर).
// Manglik dosha lives in ./manglik.js.

import { AVAKAHADA, nakshatraForName, isDevanagari } from './prashna/nakshatra';

const p = (en, hi) => ({ en, hi });

// ─── Gandmool ────────────────────────────────────────────────────────────────
// The Moon in Ashwini, Ashlesha, Magha, Jyeshtha, Mula or Revati at birth. These six sit where a
// water sign ends and a fire sign begins. Ashlesha 4 / Magha 1, Jyeshtha 4 / Mula 1 and
// Revati 4 / Ashwini 1 are the Gandanta junctions and count as the strongest.

// Traditional pada-wise effects, per nakshatra index.
const GANDMOOL = {
  0: [p('Hardship for the father', 'पिता को कष्ट'), p('Comfort and happiness', 'सुख-सुविधा'), p('High position', 'उच्च पद'), p('Honour from authority', 'राजसम्मान')],
  8: [p('Generally auspicious', 'सामान्यतः शुभ'), p('Loss of wealth', 'धन हानि'), p('Hardship for the mother', 'माता को कष्ट'), p('Hardship for the father', 'पिता को कष्ट')],
  9: [p('Hardship for the mother', 'माता को कष्ट'), p('Hardship for the father', 'पिता को कष्ट'), p('Comfort and happiness', 'सुख-सुविधा'), p('Gain of wealth', 'धन लाभ')],
  17: [p('Hardship for an elder sibling', 'बड़े भाई-बहन को कष्ट'), p('Hardship for a younger sibling', 'छोटे भाई-बहन को कष्ट'), p('Hardship for the mother', 'माता को कष्ट'), p('Hardship for oneself', 'स्वयं को कष्ट')],
  18: [p('Hardship for the father', 'पिता को कष्ट'), p('Hardship for the mother', 'माता को कष्ट'), p('Loss of wealth', 'धन हानि'), p('Auspicious', 'शुभ')],
  26: [p('Honour from authority', 'राजसम्मान'), p('High position', 'उच्च पद'), p('Wealth and comfort', 'धन-सुख'), p('Hardship for oneself', 'स्वयं को कष्ट')],
};

const GANDANTA = { 8: 4, 17: 4, 26: 4, 0: 1, 9: 1, 18: 1 };

/** @param {{ index: number, pada: number, name: {en,hi} }} nak  Moon's nakshatra */
export function gandmool(nak) {
  const effects = GANDMOOL[nak.index];
  if (!effects) return { present: false, nakshatra: nak };
  const gandanta = GANDANTA[nak.index] === nak.pada;
  return {
    present: true,
    nakshatra: nak,
    gandanta,
    effect: effects[nak.pada - 1],
    label: gandanta ? p('Gandmool (Gandanta)', 'गंडमूल (गंडांत)') : p('Gandmool', 'गंडमूल'),
  };
}

// ─── Paya (पाया) ──────────────────────────────────────────────────────────────
// From the Moon's house counted from the Lagna at birth.
const PAYAS = {
  swarna: { name: p('Swarna (Gold)', 'स्वर्ण (सोना)'), icon: '🥇', tone: 'mixed', text: p('Comfort and wealth, but can bring worries and strain to the family.', 'सुख-संपत्ति देता है, पर परिवार को चिंता व परेशानी भी दे सकता है।') },
  rajat: { name: p('Rajat (Silver)', 'रजत (चाँदी)'), icon: '🥈', tone: 'good', text: p('Very auspicious: prosperity, fame and happiness for the family.', 'अत्यंत शुभ: परिवार के लिए समृद्धि, यश और सुख।') },
  tamra: { name: p('Tamra (Copper)', 'ताम्र (ताँबा)'), icon: '🟠', tone: 'good', text: p('Auspicious: steady progress, hard work rewarded and good fortune.', 'शुभ: स्थिर उन्नति, परिश्रम का फल और सौभाग्य।') },
  loha: { name: p('Loha (Iron)', 'लौह (लोहा)'), icon: '⚙️', tone: 'bad', text: p('Inauspicious: struggle and money troubles; Shani shanti is advised.', 'अशुभ: संघर्ष और धन संबंधी कठिनाई; शनि शांति की सलाह दी जाती है।') },
};

const PAYA_OF_HOUSE = { 1: 'swarna', 6: 'swarna', 11: 'swarna', 2: 'rajat', 5: 'rajat', 9: 'rajat', 3: 'tamra', 7: 'tamra', 10: 'tamra', 4: 'loha', 8: 'loha', 12: 'loha' };

/** @param {number} moonHouse  Moon's house from Lagna (1-12) */
export function paya(moonHouse) {
  const key = PAYA_OF_HOUSE[moonHouse];
  return { key, moonHouse, ...PAYAS[key] };
}

// ─── Namakshar (नामाक्षर) ─────────────────────────────────────────────────────
// The name's first syllable, from the Moon's nakshatra pada (avakahada chakra).
const ROMAN = [
  ['Chu', 'Che', 'Cho', 'La'], ['Li', 'Lu', 'Le', 'Lo'], ['A', 'I', 'U', 'E'], ['O', 'Va', 'Vi', 'Vu'],
  ['Ve', 'Vo', 'Ka', 'Ki'], ['Ku', 'Gha', 'Ng', 'Chha'], ['Ke', 'Ko', 'Ha', 'Hi'], ['Hu', 'He', 'Ho', 'Da'],
  ['Di', 'Du', 'De', 'Do'], ['Ma', 'Mi', 'Mu', 'Me'], ['Mo', 'Ta', 'Ti', 'Tu'], ['Te', 'To', 'Pa', 'Pi'],
  ['Pu', 'Sha', 'Na', 'Tha'], ['Pe', 'Po', 'Ra', 'Ri'], ['Ru', 'Re', 'Ro', 'Ta'], ['Ti', 'Tu', 'Te', 'To'],
  ['Na', 'Ni', 'Nu', 'Ne'], ['No', 'Ya', 'Yi', 'Yu'], ['Ye', 'Yo', 'Bha', 'Bhi'], ['Bhu', 'Dha', 'Pha', 'Dha'],
  ['Bhe', 'Bho', 'Ja', 'Ji'], ['Khi', 'Khu', 'Khe', 'Kho'], ['Ga', 'Gi', 'Gu', 'Ge'], ['Go', 'Sa', 'Si', 'Su'],
  ['Se', 'So', 'Da', 'Di'], ['Du', 'Tha', 'Jha', 'Na'], ['De', 'Do', 'Cha', 'Chi'],
];

/**
 * @param {{ index: number, pada: number }} nak  Moon's nakshatra
 * @param {string} [name]  person's name, checked only when written in Devanagari
 */
export function namakshar(nak, name) {
  const syllables = AVAKAHADA[nak.index].map((hi, i) => ({ hi, en: ROMAN[nak.index][i], pada: i + 1 }));
  const main = syllables[nak.pada - 1];
  let nameCheck = null;
  const first = String(name || '').trim().split(/\s+/)[0];
  if (first && isDevanagari(first)) {
    const hit = nakshatraForName(first);
    nameCheck = hit ? { matchesPada: hit.nak === nak.index && hit.pada === nak.pada, matchesNakshatra: hit.nak === nak.index, syllable: hit.syllable } : null;
  }
  return { main, syllables, nameCheck };
}
