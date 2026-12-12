// Ratna Bhandar (gemstone shop) catalogue.
// Source: the two Word files in the repo root —
//   Navagraha_Mukhya_Ratna_aur_Upratna.docx          (which ratna / upratna belongs to which graha)
//   Navagraha_Mukhya_aur_Upratna_Chitra_Price-v2.docx (market price per ratti / carat)
// Where the price sheet gives one range for two upratnas (e.g. "चंद्रकांत मणि व स्फटिक") the range is
// shared. Upratnas missing from the price sheet carry an estimate and `estimated: true`.
// All prices are in rupees. `low`/`high` are per ratti (per carat for diamond).

export const PLANETS = {
  sun: {
    name: { en: 'Sun', hi: 'सूर्य' },
    color: '#e0413a',
    day: { en: 'Sunday', hi: 'रविवार' },
    finger: { en: 'Ring finger', hi: 'अनामिका' },
    metal: { en: 'Gold or copper', hi: 'सोना या ताँबा' },
    time: { en: 'Within one hour after sunrise', hi: 'सूर्योदय से एक घंटे के भीतर' },
    mantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः',
    gives: { en: 'confidence, leadership, government favour, father’s blessings and good health', hi: 'आत्मविश्वास, नेतृत्व, राजकीय कृपा, पिता का आशीर्वाद और अच्छा स्वास्थ्य' },
  },
  moon: {
    name: { en: 'Moon', hi: 'चंद्रमा' },
    color: '#8fa3b8',
    day: { en: 'Monday', hi: 'सोमवार' },
    finger: { en: 'Little finger', hi: 'कनिष्ठिका' },
    metal: { en: 'Silver', hi: 'चाँदी' },
    time: { en: 'Morning, during Shukla Paksha', hi: 'शुक्ल पक्ष में प्रातःकाल' },
    mantra: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः',
    gives: { en: 'calm mind, emotional balance, good sleep and mother’s blessings', hi: 'शांत मन, भावनात्मक संतुलन, अच्छी नींद और माता का आशीर्वाद' },
  },
  mars: {
    name: { en: 'Mars', hi: 'मंगल' },
    color: '#c8341f',
    day: { en: 'Tuesday', hi: 'मंगलवार' },
    finger: { en: 'Ring finger', hi: 'अनामिका' },
    metal: { en: 'Gold or copper', hi: 'सोना या ताँबा' },
    time: { en: 'Morning, within two hours of sunrise', hi: 'सूर्योदय के दो घंटे के भीतर' },
    mantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः',
    gives: { en: 'courage, energy, property gains and relief from Manglik dosha', hi: 'साहस, ऊर्जा, भूमि-संपत्ति लाभ और मांगलिक दोष में राहत' },
  },
  mercury: {
    name: { en: 'Mercury', hi: 'बुध' },
    color: '#1f9d55',
    day: { en: 'Wednesday', hi: 'बुधवार' },
    finger: { en: 'Little finger', hi: 'कनिष्ठिका' },
    metal: { en: 'Gold or silver', hi: 'सोना या चाँदी' },
    time: { en: 'Morning, within two hours of sunrise', hi: 'सूर्योदय के दो घंटे के भीतर' },
    mantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः',
    gives: { en: 'intellect, speech, business sense and success in studies', hi: 'बुद्धि, वाणी, व्यापार कौशल और पढ़ाई में सफलता' },
  },
  jupiter: {
    name: { en: 'Jupiter', hi: 'बृहस्पति' },
    color: '#e3a300',
    day: { en: 'Thursday', hi: 'गुरुवार' },
    finger: { en: 'Index finger', hi: 'तर्जनी' },
    metal: { en: 'Gold', hi: 'सोना' },
    time: { en: 'Morning, during Shukla Paksha', hi: 'शुक्ल पक्ष में प्रातःकाल' },
    mantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः',
    gives: { en: 'wisdom, wealth, children, marriage and respect', hi: 'ज्ञान, धन, संतान सुख, विवाह और मान-सम्मान' },
  },
  venus: {
    name: { en: 'Venus', hi: 'शुक्र' },
    color: '#c2185b',
    day: { en: 'Friday', hi: 'शुक्रवार' },
    finger: { en: 'Middle or ring finger', hi: 'मध्यमा या अनामिका' },
    metal: { en: 'Silver, platinum or white gold', hi: 'चाँदी, प्लैटिनम या सफ़ेद सोना' },
    time: { en: 'Morning, during Shukla Paksha', hi: 'शुक्ल पक्ष में प्रातःकाल' },
    mantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः',
    gives: { en: 'love, marital happiness, luxury, art and beauty', hi: 'प्रेम, दांपत्य सुख, वैभव, कला और सौंदर्य' },
  },
  saturn: {
    name: { en: 'Saturn', hi: 'शनि' },
    color: '#2a4db0',
    day: { en: 'Saturday', hi: 'शनिवार' },
    finger: { en: 'Middle finger', hi: 'मध्यमा' },
    metal: { en: 'Silver or panchdhatu', hi: 'चाँदी या पंचधातु' },
    time: { en: 'Evening, after sunset', hi: 'सूर्यास्त के बाद संध्या समय' },
    mantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः',
    gives: { en: 'discipline, career stability and relief during Sade Sati', hi: 'अनुशासन, करियर में स्थिरता और साढ़ेसाती में राहत' },
  },
  rahu: {
    name: { en: 'Rahu', hi: 'राहु' },
    color: '#a0522d',
    day: { en: 'Saturday', hi: 'शनिवार' },
    finger: { en: 'Middle finger', hi: 'मध्यमा' },
    metal: { en: 'Silver or ashtadhatu', hi: 'चाँदी या अष्टधातु' },
    time: { en: 'Evening, after sunset', hi: 'सूर्यास्त के बाद संध्या समय' },
    mantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः',
    gives: { en: 'clarity, protection from sudden troubles and success in politics or foreign work', hi: 'स्पष्टता, आकस्मिक संकटों से रक्षा और राजनीति या विदेश कार्य में सफलता' },
  },
  ketu: {
    name: { en: 'Ketu', hi: 'केतु' },
    color: '#7a6a3a',
    day: { en: 'Thursday', hi: 'गुरुवार' },
    finger: { en: 'Middle or little finger', hi: 'मध्यमा या कनिष्ठिका' },
    metal: { en: 'Silver or panchdhatu', hi: 'चाँदी या पंचधातु' },
    time: { en: 'Morning, before noon', hi: 'प्रातःकाल, दोपहर से पहले' },
    mantra: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः',
    gives: { en: 'intuition, spiritual growth and protection from hidden enemies', hi: 'अंतर्ज्ञान, आध्यात्मिक उन्नति और गुप्त शत्रुओं से रक्षा' },
  },
};

export const PLANET_ORDER = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'];

// Quality grades. Price per ratti = low + (high − low) × position, rounded to ₹50.
export const GRADES = [
  { id: 'standard', pos: 0, label: { en: 'Standard', hi: 'साधारण' }, note: { en: 'Good colour, minor natural inclusions', hi: 'अच्छा रंग, हल्के प्राकृतिक दाग' } },
  { id: 'premium', pos: 0.3, label: { en: 'Premium', hi: 'प्रीमियम' }, note: { en: 'Rich colour, eye-clean, fine cut', hi: 'गहरा रंग, आँख से साफ़, उत्तम कट' } },
  { id: 'super', pos: 0.7, label: { en: 'Super Premium', hi: 'सुपर प्रीमियम' }, note: { en: 'Top colour and clarity, collector quality', hi: 'सर्वोत्तम रंग व पारदर्शिता, संग्रह योग्य' } },
];

export const RATTI_OPTIONS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const CARAT_OPTIONS = [0.1, 0.25, 0.5, 0.75, 1];

// How the stone is delivered. Metal prices are approximate; the team confirms the final quote on call.
export const FORMS = [
  { id: 'loose', price: 0, label: { en: 'Loose stone', hi: 'केवल रत्न' } },
  { id: 'panchdhatu', price: 900, label: { en: 'Panchdhatu ring', hi: 'पंचधातु अंगूठी' } },
  { id: 'silver', price: 1800, label: { en: 'Silver ring (92.5)', hi: 'चाँदी की अंगूठी (92.5)' } },
  { id: 'pendant', price: 1500, label: { en: 'Silver pendant', hi: 'चाँदी का लॉकेट' } },
  { id: 'gold', price: 22000, label: { en: 'Gold ring (18K, approx.)', hi: 'सोने की अंगूठी (18K, अनुमानित)' } },
];

export const ADDONS = [
  { id: 'certificate', price: 500, freeAbove: 10000, label: { en: 'Lab certificate', hi: 'लैब प्रमाणपत्र' }, note: { en: 'Free on stones above ₹10,000', hi: '₹10,000 से अधिक के रत्न पर निःशुल्क' } },
  { id: 'abhimantrit', price: 1100, label: { en: 'Abhimantrit (energised) by our pandits', hi: 'पंडितों द्वारा अभिमंत्रित (प्राण-प्रतिष्ठा)' }, note: { en: 'Beej mantra jaap in your name and gotra before dispatch', hi: 'भेजने से पहले आपके नाम-गोत्र से बीज मंत्र जाप' } },
];

const p = (o) => ({ unit: 'ratti', estimated: false, ...o });

export const PRODUCTS = [
  // ———————————————————————— मुख्य रत्न (Mahratna) ————————————————————————
  p({
    slug: 'manikya-ruby',
    type: 'ratna',
    planets: ['sun'],
    name: { en: 'Ruby', hi: 'माणिक्य' },
    image: '/shop/gems/ruby.jpg',
    low: 2000,
    high: 50000,
    origin: { en: 'Burma, Mozambique, Thailand', hi: 'बर्मा, मोज़ाम्बिक, थाईलैंड' },
    about: {
      en: 'Manikya is the gem of Surya, the king of the grahas. A deep pigeon-blood red ruby is worn to strengthen a weak Sun and bring authority, recognition and vitality.',
      hi: 'माणिक्य ग्रहों के राजा सूर्य का रत्न है। गहरे कबूतर-रक्त लाल रंग का माणिक्य निर्बल सूर्य को बल देकर अधिकार, यश और ऊर्जा प्रदान करता है।',
    },
    highlight: { en: 'Gem of the Sun — authority and fame', hi: 'सूर्य का रत्न — अधिकार और यश' },
  }),
  p({
    slug: 'moti-pearl',
    type: 'ratna',
    planets: ['moon'],
    name: { en: 'Pearl', hi: 'मोती' },
    image: '/shop/gems/pearl.jpg',
    low: 500,
    high: 5000,
    origin: { en: 'Basra (natural), South Sea, Japan', hi: 'बसरा (प्राकृतिक), साउथ सी, जापान' },
    about: {
      en: 'Moti belongs to Chandra and cools the mind. A round, lustrous pearl is worn for emotional calm, better sleep and harmony at home.',
      hi: 'मोती चंद्रमा का रत्न है और मन को शीतलता देता है। गोल, चमकदार मोती भावनात्मक शांति, अच्छी नींद और घर में सामंजस्य के लिए धारण किया जाता है।',
    },
    highlight: { en: 'Gem of the Moon — peace of mind', hi: 'चंद्रमा का रत्न — मन की शांति' },
  }),
  p({
    slug: 'moonga-red-coral',
    type: 'ratna',
    planets: ['mars'],
    name: { en: 'Red Coral', hi: 'मूंगा' },
    image: '/shop/gems/red-coral.jpg',
    low: 800,
    high: 5000,
    origin: { en: 'Italy, Japan, Algeria', hi: 'इटली, जापान, अल्जीरिया' },
    about: {
      en: 'Moonga is the gem of Mangal. Oxblood-red Italian coral is worn for courage, physical strength, property matters and to soften Manglik dosha.',
      hi: 'मूंगा मंगल ग्रह का रत्न है। गहरा लाल इटालियन मूंगा साहस, शारीरिक बल, भूमि-संपत्ति और मांगलिक दोष की शांति के लिए धारण किया जाता है।',
    },
    highlight: { en: 'Gem of Mars — courage and energy', hi: 'मंगल का रत्न — साहस और ऊर्जा' },
  }),
  p({
    slug: 'panna-emerald',
    type: 'ratna',
    planets: ['mercury'],
    name: { en: 'Emerald', hi: 'पन्ना' },
    image: '/shop/gems/emerald.jpg',
    low: 3000,
    high: 25000,
    origin: { en: 'Colombia, Zambia, Brazil', hi: 'कोलंबिया, ज़ाम्बिया, ब्राज़ील' },
    about: {
      en: 'Panna is the gem of Budh. A bright green emerald sharpens intellect, memory and communication and is popular with students, writers and traders.',
      hi: 'पन्ना बुध ग्रह का रत्न है। चमकीला हरा पन्ना बुद्धि, स्मरण शक्ति और वाणी को प्रखर करता है — विद्यार्थियों, लेखकों और व्यापारियों में लोकप्रिय।',
    },
    highlight: { en: 'Gem of Mercury — intellect and business', hi: 'बुध का रत्न — बुद्धि और व्यापार' },
  }),
  p({
    slug: 'pukhraj-yellow-sapphire',
    type: 'ratna',
    planets: ['jupiter'],
    name: { en: 'Yellow Sapphire', hi: 'पुखराज' },
    image: '/shop/gems/yellow-sapphire.jpg',
    low: 3500,
    high: 70000,
    origin: { en: 'Ceylon (Sri Lanka), Bangkok', hi: 'सीलोन (श्रीलंका), बैंकॉक' },
    about: {
      en: 'Pukhraj is the gem of Guru Brihaspati. A clear, canary-yellow sapphire is worn for wisdom, prosperity, marriage and children.',
      hi: 'पुखराज देवगुरु बृहस्पति का रत्न है। साफ़, कनक-पीला पुखराज ज्ञान, समृद्धि, विवाह और संतान सुख के लिए धारण किया जाता है।',
    },
    highlight: { en: 'Gem of Jupiter — wisdom and prosperity', hi: 'बृहस्पति का रत्न — ज्ञान और समृद्धि' },
  }),
  p({
    slug: 'heera-diamond',
    type: 'ratna',
    planets: ['venus'],
    name: { en: 'Diamond', hi: 'हीरा' },
    image: '/shop/gems/diamond.jpg',
    unit: 'carat',
    low: 30000,
    high: 300000,
    origin: { en: 'IGI/GIA certified, natural', hi: 'IGI/GIA प्रमाणित, प्राकृतिक' },
    about: {
      en: 'Heera is the gem of Shukra. A natural diamond is worn for love, marital harmony, luxury and success in creative fields.',
      hi: 'हीरा शुक्र ग्रह का रत्न है। प्राकृतिक हीरा प्रेम, दांपत्य सुख, वैभव और कला क्षेत्र में सफलता के लिए धारण किया जाता है।',
    },
    highlight: { en: 'Gem of Venus — love and luxury', hi: 'शुक्र का रत्न — प्रेम और वैभव' },
  }),
  p({
    slug: 'neelam-blue-sapphire',
    type: 'ratna',
    planets: ['saturn'],
    name: { en: 'Blue Sapphire', hi: 'नीलम' },
    image: '/shop/gems/blue-sapphire.jpg',
    low: 10000,
    high: 60000,
    origin: { en: 'Ceylon (Sri Lanka), Kashmir type', hi: 'सीलोन (श्रीलंका), कश्मीरी प्रकार' },
    about: {
      en: 'Neelam is the fastest-acting gem, ruled by Shani. It can bring sudden rise in career, but must be worn only after a trial and an astrologer’s advice.',
      hi: 'नीलम शनि का रत्न है और सबसे शीघ्र फल देने वाला माना जाता है। यह करियर में अचानक उन्नति दे सकता है, परंतु परीक्षण और ज्योतिषी की सलाह के बाद ही धारण करें।',
    },
    highlight: { en: 'Gem of Saturn — fast results, wear with care', hi: 'शनि का रत्न — शीघ्र फल, सावधानी से धारण करें' },
  }),
  p({
    slug: 'gomed-hessonite',
    type: 'ratna',
    planets: ['rahu'],
    name: { en: 'Hessonite', hi: 'गोमेद' },
    image: '/shop/gems/hessonite.jpg',
    low: 500,
    high: 4500,
    origin: { en: 'Ceylon (Sri Lanka), Africa', hi: 'सीलोन (श्रीलंका), अफ्रीका' },
    about: {
      en: 'Gomed is worn for Rahu. Its honey-brown colour like cow’s urine gives it its name; it clears confusion and protects against sudden setbacks.',
      hi: 'गोमेद राहु के लिए धारण किया जाता है। गोमूत्र जैसे शहद-भूरे रंग से इसका नाम पड़ा; यह भ्रम दूर करता है और आकस्मिक बाधाओं से रक्षा करता है।',
    },
    highlight: { en: 'Gem of Rahu — clarity and protection', hi: 'राहु का रत्न — स्पष्टता और रक्षा' },
  }),
  p({
    slug: 'lahsuniya-cats-eye',
    type: 'ratna',
    planets: ['ketu'],
    name: { en: "Cat's Eye", hi: 'लहसुनिया' },
    image: '/shop/gems/cats-eye.jpg',
    low: 400,
    high: 8000,
    origin: { en: 'Ceylon (Sri Lanka), Odisha', hi: 'सीलोन (श्रीलंका), ओडिशा' },
    about: {
      en: 'Lahsuniya (chrysoberyl cat’s eye) is the gem of Ketu. Its moving band of light is said to bring intuition and protect from hidden enemies.',
      hi: 'लहसुनिया (वैदूर्य) केतु का रत्न है। इसकी चलती प्रकाश रेखा अंतर्ज्ञान देती है और गुप्त शत्रुओं से रक्षा करती है।',
    },
    highlight: { en: 'Gem of Ketu — intuition and protection', hi: 'केतु का रत्न — अंतर्ज्ञान और रक्षा' },
  }),

  // ———————————————————————— उपरत्न (Upratna) ————————————————————————
  // Sun
  p({ slug: 'lalri-spinel', type: 'upratna', planets: ['sun'], name: { en: 'Red Spinel', hi: 'लालड़ी' }, image: '/shop/gems/spinel.jpg', low: 500, high: 3500, substitute: 'manikya-ruby',
    highlight: { en: 'Best and closest substitute for Ruby', hi: 'माणिक्य का सर्वश्रेष्ठ एवं निकटतम विकल्प' } }),
  p({ slug: 'tamda-garnet', type: 'upratna', planets: ['sun', 'mars'], name: { en: 'Garnet', hi: 'तामड़ा' }, image: '/shop/gems/garnet.jpg', low: 250, high: 1800, substitute: 'manikya-ruby',
    highlight: { en: 'Affordable, energising upratna', hi: 'सुलभ, किफायती एवं ऊर्जावान उपरत्न' } }),
  p({ slug: 'suryakant-mani-sunstone', type: 'upratna', planets: ['sun'], name: { en: 'Sunstone', hi: 'सूर्यकांत मणि' }, image: '/shop/gems/sunstone.jpg', low: 250, high: 1800, substitute: 'manikya-ruby',
    highlight: { en: 'Golden-orange glow for the Sun', hi: 'सूर्य के लिए सुनहरी-नारंगी आभा' } }),
  p({ slug: 'lal-hakik-red-agate', type: 'upratna', planets: ['sun'], name: { en: 'Red Agate', hi: 'लाल हकीक' }, image: '/shop/gems/red-agate.jpg', low: 150, high: 1000, estimated: true, substitute: 'manikya-ruby',
    highlight: { en: 'Budget stone for vitality', hi: 'ऊर्जा के लिए किफायती पत्थर' } }),
  p({ slug: 'lal-turmali-rubellite', type: 'upratna', planets: ['sun'], name: { en: 'Rubellite', hi: 'लाल तुरमली' }, image: '/shop/gems/rubellite.jpg', low: 600, high: 4000, estimated: true, substitute: 'manikya-ruby',
    highlight: { en: 'Pink-red tourmaline, clear and bright', hi: 'गुलाबी-लाल तुरमली, साफ़ और चमकदार' } }),
  // Moon
  p({ slug: 'chandrakant-mani-moonstone', type: 'upratna', planets: ['moon'], name: { en: 'Moonstone', hi: 'चंद्रकांत मणि' }, image: '/shop/gems/moonstone.jpg', low: 300, high: 2500, substitute: 'moti-pearl',
    highlight: { en: 'Milky-white, cooling upratna', hi: 'दूधिया सफेद आभा युक्त शीतल उपरत्न' } }),
  p({ slug: 'sphatik-quartz', type: 'upratna', planets: ['moon', 'venus'], name: { en: 'Crystal Quartz (Sphatik)', hi: 'स्फटिक' }, image: '/shop/gems/quartz.jpg', low: 150, high: 1000, estimated: true, substitute: 'moti-pearl',
    highlight: { en: 'Pure, clear crystal for Moon and Venus', hi: 'चंद्रमा व शुक्र के लिए शुद्ध पारदर्शी स्फटिक' } }),
  p({ slug: 'safed-moonga-white-coral', type: 'upratna', planets: ['moon'], name: { en: 'White Coral', hi: 'सफेद मूंगा' }, image: null, tint: '#f4efe6', low: 300, high: 2000, estimated: true, substitute: 'moti-pearl',
    highlight: { en: 'Gentle substitute for Pearl', hi: 'मोती का सौम्य विकल्प' } }),
  // Mars
  p({ slug: 'lal-hakik-carnelian', type: 'upratna', planets: ['mars'], name: { en: 'Carnelian', hi: 'लाल हकीक (कार्नेलियन)' }, image: '/shop/gems/carnelian.jpg', low: 150, high: 1000, substitute: 'moonga-red-coral',
    highlight: { en: 'Courage, stability and circulation', hi: 'साहस, स्थिरता और रक्त संचार के लिए' } }),
  p({ slug: 'raktmani-bloodstone', type: 'upratna', planets: ['mars'], name: { en: 'Bloodstone', hi: 'रक्तमणि' }, image: '/shop/gems/bloodstone.jpg', low: 150, high: 1000, substitute: 'moonga-red-coral',
    highlight: { en: 'Green stone with red flecks for Mars', hi: 'लाल धब्बों वाला हरा पत्थर, मंगल हेतु' } }),
  // Mercury
  p({ slug: 'peridot-ghritpanna', type: 'upratna', planets: ['mercury'], name: { en: 'Peridot', hi: 'पेरिडॉट (घृतपन्ना)' }, image: '/shop/gems/peridot.jpg', low: 400, high: 3000, substitute: 'panna-emerald',
    highlight: { en: 'Bright lime-green upratna', hi: 'चमकीला धानी-हरा उपरत्न' } }),
  p({ slug: 'hara-turmali-green-tourmaline', type: 'upratna', planets: ['mercury'], name: { en: 'Green Tourmaline', hi: 'हरा तुरमली' }, image: '/shop/gems/green-tourmaline.jpg', low: 400, high: 3000, substitute: 'panna-emerald',
    highlight: { en: 'Bottle-green upratna for Mercury', hi: 'बुध के लिए बोतल-हरा उपरत्न' } }),
  p({ slug: 'margaj-jade', type: 'upratna', planets: ['mercury'], name: { en: 'Jade', hi: 'मरगज' }, image: '/shop/gems/jade.jpg', low: 200, high: 1500, estimated: true, substitute: 'panna-emerald',
    highlight: { en: 'Smooth green stone for calm thinking', hi: 'शांत विचार के लिए चिकना हरा पत्थर' } }),
  p({ slug: 'green-onyx', type: 'upratna', planets: ['mercury'], name: { en: 'Green Onyx', hi: 'हरा ओनिक्स' }, image: '/shop/gems/green-onyx.jpg', low: 100, high: 700, estimated: true, substitute: 'panna-emerald',
    highlight: { en: 'Most affordable Mercury stone', hi: 'बुध का सबसे किफायती पत्थर' } }),
  // Jupiter
  p({ slug: 'sunehla-citrine', type: 'upratna', planets: ['jupiter'], name: { en: 'Citrine', hi: 'सुनहला' }, image: '/shop/gems/citrine.jpg', low: 250, high: 1800, substitute: 'pukhraj-yellow-sapphire',
    highlight: { en: 'Popular, affordable Pukhraj substitute', hi: 'पुखराज का लोकप्रिय व किफायती विकल्प' } }),
  p({ slug: 'peela-hakik-yellow-agate', type: 'upratna', planets: ['jupiter'], name: { en: 'Yellow Agate', hi: 'पीला हकीक' }, image: null, tint: '#e9b949', low: 150, high: 900, estimated: true, substitute: 'pukhraj-yellow-sapphire',
    highlight: { en: 'Budget stone for Guru', hi: 'गुरु के लिए किफायती पत्थर' } }),
  p({ slug: 'peela-turmali-yellow-tourmaline', type: 'upratna', planets: ['jupiter'], name: { en: 'Yellow Tourmaline', hi: 'पीला तुरमली' }, image: '/shop/gems/yellow-tourmaline.jpg', low: 400, high: 3000, estimated: true, substitute: 'pukhraj-yellow-sapphire',
    highlight: { en: 'Golden-yellow, bright lustre', hi: 'सुनहरा-पीला, तेज़ चमक' } }),
  // Venus
  p({ slug: 'opal', type: 'upratna', planets: ['venus'], name: { en: 'Opal', hi: 'ओपल' }, image: '/shop/gems/opal.jpg', low: 700, high: 6000, substitute: 'heera-diamond',
    highlight: { en: 'Rainbow play of colour', hi: 'सतरंगी झलक वाला आकर्षक उपरत्न' } }),
  p({ slug: 'jarkan-zircon', type: 'upratna', planets: ['venus'], name: { en: 'White Zircon', hi: 'जरकन' }, image: '/shop/gems/zircon.jpg', low: 700, high: 4000, substitute: 'heera-diamond',
    highlight: { en: 'Diamond-like sparkle at a fraction of the price', hi: 'कम कीमत में हीरे जैसी चमक' } }),
  p({ slug: 'safed-pukhraj-white-sapphire', type: 'upratna', planets: ['venus'], name: { en: 'White Sapphire', hi: 'सफेद पुखराज' }, image: '/shop/gems/white-sapphire.jpg', low: 1500, high: 8000, estimated: true, substitute: 'heera-diamond',
    highlight: { en: 'Hard, clear and long-lasting', hi: 'कठोर, पारदर्शी और टिकाऊ' } }),
  // Saturn
  p({ slug: 'jamuniya-amethyst', type: 'upratna', planets: ['saturn'], name: { en: 'Amethyst', hi: 'जमुनिया (कटैला)' }, image: '/shop/gems/amethyst.jpg', low: 250, high: 2500, substitute: 'neelam-blue-sapphire',
    highlight: { en: 'Purple stone — safe Saturn upratna', hi: 'बैंगनी रत्न — शनि का सुरक्षित उपरत्न' } }),
  p({ slug: 'lajwart-lapis-lazuli', type: 'upratna', planets: ['saturn'], name: { en: 'Lapis Lazuli', hi: 'लाजवर्त' }, image: '/shop/gems/lapis.jpg', low: 250, high: 2500, substitute: 'neelam-blue-sapphire',
    highlight: { en: 'Deep blue with golden flecks', hi: 'सुनहरे कणों वाला गहरा नीला' } }),
  p({ slug: 'neeli-iolite', type: 'upratna', planets: ['saturn'], name: { en: 'Iolite', hi: 'नीली' }, image: '/shop/gems/iolite.jpg', low: 400, high: 3000, estimated: true, substitute: 'neelam-blue-sapphire',
    highlight: { en: 'Violet-blue, closest look to Neelam', hi: 'बैंगनी-नीला, नीलम जैसा रूप' } }),
  p({ slug: 'kala-hakik-black-agate', type: 'upratna', planets: ['saturn'], name: { en: 'Black Agate', hi: 'काला हकीक' }, image: '/shop/gems/black-agate.jpg', low: 100, high: 700, estimated: true, substitute: 'neelam-blue-sapphire',
    highlight: { en: 'Protective stone against negativity', hi: 'नकारात्मकता से रक्षा करने वाला पत्थर' } }),
  // Rahu
  p({ slug: 'tursava-orange-zircon', type: 'upratna', planets: ['rahu'], name: { en: 'Orange Zircon', hi: 'तुरसावा' }, image: '/shop/gems/orange-zircon.jpg', low: 300, high: 2500, substitute: 'gomed-hessonite',
    highlight: { en: 'Honey-orange glow, effective for Rahu', hi: 'शहद व नारंगी आभा वाला प्रभावी उपरत्न' } }),
  p({ slug: 'spessartite-garnet', type: 'upratna', planets: ['rahu'], name: { en: 'Spessartite Garnet', hi: 'स्पेसार्टाइट तामड़ा' }, image: '/shop/gems/spessartite.jpg', low: 300, high: 2500, substitute: 'gomed-hessonite',
    highlight: { en: 'Bright mandarin-orange garnet', hi: 'चमकीला नारंगी तामड़ा' } }),
  p({ slug: 'akik-agate', type: 'upratna', planets: ['rahu'], name: { en: 'Agate (Akik)', hi: 'अकीक' }, image: '/shop/gems/agate.jpg', low: 100, high: 800, estimated: true, substitute: 'gomed-hessonite',
    highlight: { en: 'Grounding, everyday protective stone', hi: 'स्थिरता देने वाला दैनिक रक्षा पत्थर' } }),
  // Ketu
  p({ slug: 'tiger-eye', type: 'upratna', planets: ['ketu'], name: { en: "Tiger's Eye", hi: 'टाइगर आई' }, image: '/shop/gems/tiger-eye.jpg', low: 150, high: 1200, substitute: 'lahsuniya-cats-eye',
    highlight: { en: 'Golden-brown bands that build self-confidence', hi: 'सुनहरी-भूरी धारियों वाला आत्मबल वर्धक पत्थर' } }),
  p({ slug: 'vaidurya-quartz-cats-eye', type: 'upratna', planets: ['ketu'], name: { en: "Quartz Cat's Eye", hi: 'वैदूर्य उपरत्न' }, image: '/shop/gems/quartz-cats-eye.jpg', low: 200, high: 1500, estimated: true, substitute: 'lahsuniya-cats-eye',
    highlight: { en: 'Affordable Lahsuniya substitute', hi: 'लहसुनिया का किफायती विकल्प' } }),
  p({ slug: 'sange-sulemani-banded-agate', type: 'upratna', planets: ['ketu'], name: { en: 'Banded Agate (Sulemani)', hi: 'संगे-सुलेमानी' }, image: '/shop/gems/banded-agate.jpg', low: 100, high: 800, estimated: true, substitute: 'lahsuniya-cats-eye',
    highlight: { en: 'Black-and-white banded stone of protection', hi: 'काली-सफेद धारियों वाला रक्षा पत्थर' } }),
];

export const getProduct = (slug) => PRODUCTS.find((x) => x.slug === slug);

/** Products that are visible in the shop (the server can switch one off with active = false). */
export const visibleProducts = () => PRODUCTS.filter((x) => !x.hidden);

const round50 = (n) => Math.max(50, Math.round(n / 50) * 50);

/** Price of one unit (ratti / carat) at a grade. */
export function unitPrice(product, gradeId = 'standard') {
  const g = GRADES.find((x) => x.id === gradeId) || GRADES[0];
  return round50(product.low + (product.high - product.low) * g.pos);
}

/** Full price for a configured item (before quantity). */
export function itemPrice(product, { grade, weight, form, addons = [] }) {
  const stone = Math.round(unitPrice(product, grade) * weight);
  const formPrice = FORMS.find((f) => f.id === form)?.price || 0;
  const addonPrice = addons.reduce((sum, id) => {
    const a = ADDONS.find((x) => x.id === id);
    if (!a) return sum;
    return sum + (a.freeAbove && stone >= a.freeAbove ? 0 : a.price);
  }, 0);
  return { stone, form: formPrice, addons: addonPrice, total: stone + formPrice + addonPrice };
}

/** Lowest advertised price (smallest weight, standard grade, loose). */
export const startingPrice = (product) =>
  Math.round(unitPrice(product, 'standard') * (product.unit === 'carat' ? CARAT_OPTIONS[0] : RATTI_OPTIONS[0]));

export const defaultWeight = (product) => (product.unit === 'carat' ? 0.25 : 5);

/** Auto-generated bilingual description for an upratna (main ratnas carry their own `about`). */
export function describe(product) {
  if (product.about) return product.about;
  const main = getProduct(product.substitute) || { name: { en: 'the main ratna', hi: 'मुख्य रत्न' } };
  const planets = product.planets.map((k) => PLANETS[k].name);
  const pl = { en: planets.map((x) => x.en).join(' and '), hi: planets.map((x) => x.hi).join(' एवं ') };
  const gives = PLANETS[product.planets[0]].gives;
  return {
    en: `${product.name.en} is an upratna (semi-precious substitute) for ${pl.en}, used in place of ${main.name.en} (${main.name.hi}). It is gentler and more affordable than the main ratna and is worn for ${gives.en}.`,
    hi: `${product.name.hi} ${pl.hi} का उपरत्न है, जो ${main.name.hi} (${main.name.en}) के स्थान पर धारण किया जाता है। यह मुख्य रत्न से सौम्य व किफायती है और ${gives.hi} के लिए पहना जाता है।`,
  };
}

export const formatINR = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

// Lagna → recommended stones (lagna lord first). Simple traditional guide; we always suggest a
// kundli check by an astrologer before wearing.
export const LAGNA_GEMS = {
  aries: ['moonga-red-coral', 'manikya-ruby', 'pukhraj-yellow-sapphire'],
  taurus: ['heera-diamond', 'panna-emerald', 'neelam-blue-sapphire'],
  gemini: ['panna-emerald', 'heera-diamond', 'neelam-blue-sapphire'],
  cancer: ['moti-pearl', 'moonga-red-coral', 'pukhraj-yellow-sapphire'],
  leo: ['manikya-ruby', 'moonga-red-coral', 'pukhraj-yellow-sapphire'],
  virgo: ['panna-emerald', 'heera-diamond', 'neelam-blue-sapphire'],
  libra: ['heera-diamond', 'neelam-blue-sapphire', 'panna-emerald'],
  scorpio: ['moonga-red-coral', 'pukhraj-yellow-sapphire', 'moti-pearl'],
  sagittarius: ['pukhraj-yellow-sapphire', 'manikya-ruby', 'moonga-red-coral'],
  capricorn: ['neelam-blue-sapphire', 'panna-emerald', 'heera-diamond'],
  aquarius: ['neelam-blue-sapphire', 'heera-diamond', 'panna-emerald'],
  pisces: ['pukhraj-yellow-sapphire', 'moti-pearl', 'moonga-red-coral'],
};

// `let` so the values from GET /shop/config can replace them (ES module bindings are live).
export let SHIPPING_FREE_ABOVE = 2000;
export let SHIPPING_FEE = 99;

/* ---------------- server catalogue (GET /shop/products, GET /shop/config) ----------------
   The local list above is the fallback. Server rows are merged into it in place, so every
   helper (getProduct, itemPrice, …) uses the server's prices as soon as they arrive. */

const bi = (obj, en, hi) => {
  if (obj && typeof obj === 'object' && ('en' in obj || 'hi' in obj)) return { en: obj.en || obj.hi || '', hi: obj.hi || obj.en || '' };
  if (typeof obj === 'string') return { en: obj, hi: obj };
  if (en || hi) return { en: en || hi || '', hi: hi || en || '' };
  return undefined;
};
const num = (v) => (v === undefined || v === null || v === '' ? undefined : Number(v));
const defined = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

/** Converts one server product (camelCased) to the local shape. */
export function normalizeServerProduct(r) {
  if (!r || !r.slug) return null;
  const planets = (Array.isArray(r.planets) ? r.planets : typeof r.planets === 'string' ? r.planets.split(',') : [])
    .map((x) => (typeof x === 'string' ? x.trim() : x?.planet || x?.key))
    .filter((k) => PLANETS[k]);
  return defined({
    slug: r.slug,
    type: r.type === 'ratna' || r.type === 'upratna' ? r.type : undefined,
    planets: planets.length ? planets : undefined,
    name: bi(r.name, r.nameEn, r.nameHi),
    image: r.image ?? r.imageUrl ?? undefined,
    tint: r.tint ?? undefined,
    unit: r.unit === 'carat' || r.unit === 'ratti' ? r.unit : undefined,
    low: num(r.low ?? r.priceLow),
    high: num(r.high ?? r.priceHigh),
    estimated: r.estimated === undefined ? undefined : Boolean(Number(r.estimated)),
    origin: bi(r.origin, r.originEn, r.originHi),
    about: bi(r.about, r.aboutEn, r.aboutHi),
    highlight: bi(r.highlight, r.highlightEn, r.highlightHi),
    substitute: r.substitute ?? r.substituteSlug ?? undefined,
    inStock: r.inStock === undefined ? undefined : Boolean(Number(r.inStock)),
    hidden: r.active === undefined ? undefined : !Number(r.active),
    sortOrder: num(r.sortOrder),
    serverStartingPrice: num(r.startingPrice),
  });
}

/** Merges server products into PRODUCTS (update in place, append unknown slugs). Returns the count merged. */
export function applyServerProducts(rows) {
  let n = 0;
  for (const raw of rows || []) {
    const r = normalizeServerProduct(raw);
    if (!r) continue;
    const existing = PRODUCTS.find((x) => x.slug === r.slug);
    if (existing) Object.assign(existing, r);
    else if (r.type && r.planets && r.name && r.low !== undefined && r.high !== undefined) PRODUCTS.push(p(r));
    else continue;
    n++;
  }
  return n;
}

const optionList = (cfg, ...keys) => {
  for (const k of keys) if (Array.isArray(cfg?.[k])) return cfg[k];
  return null;
};

/** Applies GET /shop/config: grades, forms, add-ons, weights, shipping, lagna gems. Unknown shapes are ignored. */
export function applyServerConfig(cfg) {
  if (!cfg || typeof cfg !== 'object') return;
  const opts = Array.isArray(cfg.options) ? cfg.options : [];
  const byKind = (kind) => opts.filter((o) => o.kind === kind);
  const merge = (target, rows, apply) => {
    for (const row of rows || []) {
      const id = row.id ?? row.key;
      const item = target.find((x) => x.id === id);
      if (!item) continue;
      if (row.active !== undefined && !Number(row.active)) item.hidden = true;
      apply(item, row);
      const label = bi(row.label, row.labelEn, row.labelHi);
      if (label) item.label = label;
      const note = bi(row.note, row.noteEn, row.noteHi);
      if (note) item.note = note;
    }
  };
  merge(GRADES, optionList(cfg, 'GRADES', 'grades') || byKind('grade'), (g, r) => r.pos !== undefined && (g.pos = Number(r.pos)));
  merge(FORMS, optionList(cfg, 'FORMS', 'forms') || byKind('form'), (f, r) => r.price !== undefined && (f.price = Number(r.price)));
  merge(ADDONS, optionList(cfg, 'ADDONS', 'addons') || byKind('addon'), (a, r) => {
    if (r.price !== undefined) a.price = Number(r.price);
    if (r.freeAbove !== undefined) a.freeAbove = Number(r.freeAbove) || undefined;
  });
  const ratti = optionList(cfg, 'RATTI_OPTIONS', 'rattiOptions');
  if (ratti?.length) RATTI_OPTIONS.splice(0, RATTI_OPTIONS.length, ...ratti.map(Number));
  const carat = optionList(cfg, 'CARAT_OPTIONS', 'caratOptions');
  if (carat?.length) CARAT_OPTIONS.splice(0, CARAT_OPTIONS.length, ...carat.map(Number));
  const ship = cfg.shipping || cfg;
  const free = num(ship.shippingFreeAbove ?? ship.freeAbove ?? ship.SHIPPING_FREE_ABOVE);
  const fee = num(ship.shippingFee ?? ship.fee ?? ship.SHIPPING_FEE);
  if (free !== undefined && !Number.isNaN(free)) SHIPPING_FREE_ABOVE = free;
  if (fee !== undefined && !Number.isNaN(fee)) SHIPPING_FEE = fee;
  const lagna = cfg.LAGNA_GEMS || cfg.lagnaGems;
  if (lagna && typeof lagna === 'object') for (const [k, v] of Object.entries(lagna)) if (LAGNA_GEMS[k] && Array.isArray(v)) LAGNA_GEMS[k] = v;
}
