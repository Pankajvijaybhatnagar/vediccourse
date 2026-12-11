// Vastu self-check questionnaire — the 25 questions of "वास्तु शास्त्र स्व-मूल्यांकन प्रश्नावली (डायग्राम एवं स्टार रेटिंग सहित)".
// `chart` picks the diagram beside each question: c8 / c16 compass, wall (9 padas), pair (slope) or plain. Every question and option is bilingual { en, hi }.
// `stars` is 1–5 (5 = अति उत्तम). The last option of every question is "none of the above / not applicable" (stars: null) and is left out of the score.
// `ideal` is the short note from the questionnaire's diagram column. `tip` is the traditional remedy shown when the chosen option scores 2★ or less.

// `dirs` (space-separated) marks where an option sits on the question's chart:
// compass keys (N, NNE … NNW, C = centre), wall padas (p1–p9), or `high>low` for slope.
const o = (hi, en, stars, dirs = '') => ({ hi, en, stars, dirs: dirs ? dirs.split(' ') : [] });
const na = (hi = 'स्थिति भिन्न है', en = 'situation is different') =>
  o(`उपरोक्त में से कोई नहीं / लागू नहीं (${hi})`, `None of the above / not applicable (${en})`, null);

export const STAR_LEGEND = [
  { stars: 5, label: { en: 'Excellent (auspicious)', hi: 'अति उत्तम (शुभ)' } },
  { stars: 4, label: { en: 'Very good', hi: 'उत्तम' } },
  { stars: 3, label: { en: 'Average', hi: 'सामान्य' } },
  { stars: 2, label: { en: 'Moderate defect', hi: 'मध्यम दोष' } },
  { stars: 1, label: { en: 'Vastu defect (needs correction)', hi: 'वास्तु दोष (सुधार आवश्यक)' } },
];

export const SECTIONS = [
  { key: 'plot', label: { en: 'Plot, Facing & Main Door', hi: 'भूखंड, दिशा एवं मुख्य द्वार' } },
  { key: 'centre', label: { en: 'Brahmasthan & Slope', hi: 'ब्रह्मस्थान एवं ढलान' } },
  { key: 'rooms', label: { en: 'Rooms & Stairs', hi: 'कक्ष व्यवस्था एवं सीढ़ी' } },
  { key: 'corners', label: { en: 'Corners & Weight', hi: 'कोण एवं भार' } },
  { key: 'water', label: { en: 'Water, Drainage & Toilets', hi: 'जल, निकासी एवं शौचालय' } },
  { key: 'building', label: { en: 'Building & Surroundings', hi: 'भवन एवं परिवेश' } },
];

export const QUESTIONS = [
  {
    id: 1, chart: 'plain', section: 'plot', icon: 'LandPlot',
    q: { hi: 'प्लॉट या मकान किस आकार का है (वर्गाकार, आयताकार या कटा-बढ़ा)?', en: 'What shape is the plot or house (square, rectangular, or with cut/extended corners)?' },
    ideal: { hi: 'समान कोण श्रेष्ठ', en: 'Equal corners are best' },
    options: [
      o('वर्गाकार (Square) - चारों भुजाएँ बराबर', 'Square — all four sides equal', 5),
      o('आयताकार (Rectangular) - लंबाई-चौड़ाई 1:2 तक', 'Rectangular — length to width up to 1:2', 5),
      o('ईशान कोण (उत्तर-पूर्व) बढ़ा हुआ', 'North-east (Ishaan) corner extended', 4, 'NE'),
      o('कोई कोना कटा हुआ या अनियमित आकार', 'A corner cut off, or an irregular shape', 1),
      na(),
    ],
    tip: {
      hi: 'कटे हुए कोने की ओर धातु की पट्टी या वास्तु पिरामिड लगाएँ, और भीतर के कमरों को यथासंभव वर्गाकार/आयताकार बनाएँ। ईशान कटा हो तो उस ओर जल-पात्र व हल्के पौधे रखें।',
      en: 'Fix a metal strip or Vastu pyramid along the cut corner and keep the rooms inside as square or rectangular as possible. If the NE is cut, keep a water bowl and light plants there.',
    },
  },
  {
    id: 2, chart: 'c8', section: 'plot', icon: 'Compass',
    q: { hi: 'प्लॉट या मकान किस दिशा का है (मुख्य फेसिंग / दिशा कौन-सी है)?', en: 'Which direction does the plot or house face (its main facing)?' },
    ideal: { hi: 'उत्तर / पूर्व श्रेष्ठ', en: 'North / East is best' },
    options: [
      o('उत्तर (North) या पूर्व (East) दिशा मुखी', 'North- or east-facing', 5, 'N E'),
      o('पश्चिम (West) दिशा मुखी', 'West-facing', 4, 'W'),
      o('दक्षिण (South) दिशा मुखी', 'South-facing', 3, 'S'),
      o('विदिशा (कोने की तरफ झुका हुआ प्लॉट)', 'Vidisha — plot tilted towards a corner', 2, 'NE SE SW NW'),
      na(),
    ],
    tip: {
      hi: 'विदिशा प्लॉट में भीतर का निर्माण मुख्य दिशाओं (उत्तर-दक्षिण, पूर्व-पश्चिम) के समानांतर रखें। मुख्य द्वार पर स्वस्तिक व शुभ-लाभ अंकित करें।',
      en: 'On a tilted (vidisha) plot, keep the construction inside parallel to the cardinal directions. Mark a Swastik and Shubh-Labh at the main door.',
    },
  },
  {
    id: 3, chart: 'c8', section: 'plot', icon: 'DoorOpen',
    q: { hi: 'मुख्य गेट (मुख्य द्वार) किस दिशा में है?', en: 'In which direction is the main gate (main door)?' },
    ideal: { hi: 'शुभ द्वार स्थान — उ.पू. शुभ, द.प. वर्जित', en: 'NE auspicious, SW to be avoided' },
    options: [
      o('ईशान (उत्तर-पूर्व), उत्तर या पूर्व दिशा में', 'North-east (Ishaan), north or east', 5, 'NE N E'),
      o('पश्चिम दिशा के शुभ भाग में', 'In the auspicious part of the west', 4, 'W'),
      o('दक्षिण-पूर्व (आग्नेय) में', 'South-east (Agneya)', 3, 'SE'),
      o('नैऋत्य (दक्षिण-पश्चिम) या दक्षिण के अशुभ भाग में', 'South-west (Nairitya) or the inauspicious part of the south', 1, 'SW S'),
      na(),
    ],
    tip: {
      hi: 'नैऋत्य/दक्षिण के द्वार पर तांबे/पीतल की दहलीज़ लगाएँ, द्वार के ऊपर पंचमुखी हनुमान या गणेश प्रतिमा स्थापित करें और द्वार के दोनों ओर भारी गमले रखें।',
      en: 'For a SW or south door, fit a copper or brass threshold, place a Panchmukhi Hanuman or Ganesh image above it, and keep heavy planters on both sides.',
    },
  },
  {
    id: 4, chart: 'wall', section: 'plot', icon: 'Grid3x3',
    q: { hi: 'फ्रंट (सामने की दीवार / हिस्से) के 9 भाग करने पर मुख्य गेट किस भाग में आता है और क्या वह शुभ स्थान पर है?', en: 'If the front wall is divided into 9 parts, which part is the main gate in — is it an auspicious spot?' },
    hint: { hi: 'सामने की दीवार को 9 बराबर भागों (पदों) में बाँटें', en: 'Divide the front wall into 9 equal parts (padas)' },
    ideal: { hi: '9 भाग — शुभ पद 3-4-5', en: '9 parts — auspicious padas 3-4-5' },
    options: [
      o('हाँ, उच्च (शुभ) पद जैसे भाग 3, 4 या 5 में', 'Yes, in a high (auspicious) pada such as part 3, 4 or 5', 5, 'p3 p4 p5'),
      o('मध्यम पद में स्थित', 'In a middle pada', 3, 'p2 p6 p7 p8'),
      o('बिल्कुल कोने से सटा हुआ (भाग 1 या 9)', 'Right against the corner (part 1 or 9)', 2, 'p1 p9'),
      o('नीच/अशुभ पद में बना हुआ', 'In a low / inauspicious pada', 1),
      na(),
    ],
    tip: {
      hi: 'अशुभ पद के द्वार पर उस ओर धातु की पट्टी या वास्तु हेलिक्स लगाएँ; संभव हो तो द्वार को कोने से हटाकर शुभ पद (3, 4, 5) में लाएँ।',
      en: 'Fix a metal strip or Vastu helix on the defective side of the door; if possible, move the door away from the corner into an auspicious pada (3, 4 or 5).',
    },
  },
  {
    id: 5, chart: 'c8', section: 'centre', icon: 'Scan', zone: 'C',
    q: { hi: 'घर का ब्रह्मस्थान (मध्य भाग) खाली व खुला है या वहाँ भारी सामान/पिलर/सीढ़ी है?', en: 'Is the Brahmasthan (centre of the house) empty and open, or does it have heavy items / a pillar / stairs?' },
    ideal: { hi: 'मध्य भाग खुला', en: 'Keep the centre open' },
    options: [
      o('पूर्णतः खाली, खुला और प्रकाशयुक्त', 'Completely empty, open and well lit', 5),
      o('सामान्य खुला (हल्का फर्नीचर मात्र)', 'Mostly open (only light furniture)', 4),
      o('मध्य में दीवार या पिलर आ रहा है', 'A wall or pillar stands in the middle', 2),
      o('ब्रह्मस्थान में सीढ़ी, शौचालय या भारी सामान', 'Stairs, a toilet or heavy items in the Brahmasthan', 1),
      na(),
    ],
    tip: {
      hi: 'ब्रह्मस्थान से भारी सामान हटाएँ, वहाँ प्रकाश रखें और प्रतिदिन दीपक जलाएँ। पिलर हो तो उस पर हल्के रंग का प्रयोग करें; शौचालय/सीढ़ी के लिए विशेषज्ञ परामर्श लें।',
      en: 'Clear heavy items from the centre, keep it lit and light a lamp there daily. Paint a pillar in a light colour; get expert advice for a toilet or staircase here.',
    },
  },
  {
    id: 6, chart: 'pair', section: 'centre', icon: 'TrendingDown',
    q: { hi: 'मकान का कौन-सा हिस्सा नीचे है और कौन-सा हिस्सा ऊपर है (ढलान / स्तर का अंतर)?', en: 'Which part of the house is lower and which is higher (slope / level difference)?' },
    ideal: { hi: 'ढलान: द.प. → उ.पू.', en: 'Slope: SW → NE' },
    options: [
      o('दक्षिण-पश्चिम ऊँचा और उत्तर-पूर्व (ईशान) नीचा', 'South-west high and north-east (Ishaan) low', 5, 'SW>NE'),
      o('पूरा फर्श समतल (बराबर स्तर)', 'The whole floor is level', 4),
      o('उत्तर-पश्चिम या दक्षिण-पूर्व नीचा', 'North-west or south-east is low', 2),
      o('उत्तर-पूर्व ऊँचा और दक्षिण-पश्चिम नीचा', 'North-east high and south-west low', 1, 'NE>SW'),
      na(),
    ],
    tip: {
      hi: 'नैऋत्य में चबूतरा या ऊँची मुंडेर बनवाकर उसे ऊँचा करें, और फ़र्श व आँगन का ढलान ईशान की ओर दें।',
      en: 'Raise the SW with a platform or a higher parapet, and slope the floor and courtyard towards the NE.',
    },
  },
  {
    id: 7, chart: 'c8', section: 'rooms', icon: 'Flower2',
    q: { hi: 'घर में मंदिर (पूजा स्थान) किस दिशा में बना है?', en: 'In which direction is the mandir (prayer space)?' },
    ideal: { hi: 'ईशान (उ.पू.) श्रेष्ठ', en: 'North-east is best' },
    options: [
      o('ईशान कोण (उत्तर-पूर्व) में', 'North-east (Ishaan) corner', 5, 'NE'),
      o('पूर्व (East) या उत्तर (North) दिशा में', 'East or north', 4, 'E N'),
      o('पश्चिम या ब्रह्मस्थान के पास', 'West, or near the Brahmasthan', 3, 'W C'),
      o('दक्षिण दिशा, बेडरूम या शौचालय के पास', 'South, or next to a bedroom or toilet', 1, 'S'),
      na(),
    ],
    tip: {
      hi: 'घर के ईशान में छोटा-सा पूजा स्थल अवश्य बनाएँ। शौचालय से सटी दीवार पर मंदिर न रखें; शयनकक्ष में हो तो रात में पर्दा डालें।',
      en: 'Set up even a small altar in the home’s NE. Never keep it on a wall shared with a toilet; if it is in a bedroom, curtain it at night.',
    },
  },
  {
    id: 8, chart: 'c8', section: 'rooms', icon: 'CookingPot',
    q: { hi: 'रसोईघर किस दिशा में बना है?', en: 'In which direction is the kitchen?' },
    ideal: { hi: 'आग्नेय (द.पू.) श्रेष्ठ', en: 'South-east is best' },
    options: [
      o('आग्नेय कोण (दक्षिण-पूर्व) में', 'South-east (Agneya) corner', 5, 'SE'),
      o('वायव्य कोण (उत्तर-पश्चिम) में', 'North-west (Vayavya) corner', 4, 'NW'),
      o('पूर्व या दक्षिण के मध्य में', 'Middle of the east or south', 3, 'E S'),
      o('ईशान (उत्तर-पूर्व) या नैऋत्य (दक्षिण-पश्चिम) में', 'North-east (Ishaan) or south-west (Nairitya)', 1, 'NE SW'),
      na(),
    ],
    tip: {
      hi: 'रसोई बदलना संभव न हो तो चूल्हा रसोई के आग्नेय भाग में रखें, पीने का पानी उसके ईशान भाग में रखें और रसोई में पीला/नारंगी रंग प्रयोग करें।',
      en: 'If the kitchen cannot move, put the stove in the kitchen’s own SE part, drinking water in its NE part, and use yellow or orange colours.',
    },
  },
  {
    id: 9, chart: 'c8', section: 'rooms', icon: 'ChefHat',
    q: { hi: 'खाना बनाते समय व्यक्ति का मुख किस दिशा में रहता है?', en: 'Which direction does the cook face while cooking?' },
    ideal: { hi: 'पूर्व मुखी चूल्हा', en: 'East-facing stove' },
    options: [
      o('पूर्व (East) दिशा की ओर', 'East', 5, 'E'),
      o('उत्तर (North) दिशा की ओर', 'North', 4, 'N'),
      o('पश्चिम (West) दिशा की ओर', 'West', 3, 'W'),
      o('दक्षिण (South) दिशा की ओर', 'South', 1, 'S'),
      na(),
    ],
    tip: {
      hi: 'चूल्हे की स्थिति ऐसी करें कि भोजन बनाते समय मुख पूर्व की ओर रहे। संभव न हो तो रसोई की पूर्व दीवार पर उगते सूर्य का चित्र लगाएँ।',
      en: 'Reposition the stove so you face east while cooking. If that is not possible, hang a picture of the rising sun on the kitchen’s east wall.',
    },
  },
  {
    id: 10, chart: 'c8', section: 'rooms', icon: 'Footprints',
    q: { hi: 'घर की सीढ़ियाँ किस दिशा में हैं और क्या वे ऊपर चढ़ते समय घड़ी की दिशा (क्लॉकवाइज) में घूमती हैं?', en: 'In which direction are the stairs, and do they turn clockwise as you climb?' },
    ideal: { hi: 'द.प. + क्लॉकवाइज', en: 'SW + clockwise' },
    options: [
      o('दक्षिण, पश्चिम या नैऋत्य में एवं क्लॉकवाइज घुमाव', 'South, west or south-west, turning clockwise', 5, 'S W SW'),
      o('दक्षिण-पश्चिम में परंतु सीधी सीढ़ी', 'South-west, but a straight staircase', 4, 'SW'),
      o('वायव्य (उत्तर-पश्चिम) में क्लॉकवाइज', 'North-west (Vayavya), clockwise', 3, 'NW'),
      o('ईशान (उत्तर-पूर्व) में या एंटी-क्लॉकवाइज घुमाव', 'North-east (Ishaan), or turning anticlockwise', 1, 'NE'),
      na('सीढ़ी नहीं है / भिन्न', 'no staircase / different'),
    ],
    tip: {
      hi: 'ईशान की सीढ़ियों के नीचे कोई भारी या गंदा सामान न रखें, वहाँ प्रकाश रखें; सीढ़ी के आरंभ में तुलसी या मनी प्लांट रखें।',
      en: 'Keep nothing heavy or dirty under NE stairs and keep the area lit; place a tulsi or money plant at the foot of the stairs.',
    },
  },
  {
    id: 11, chart: 'c8', section: 'rooms', icon: 'BedDouble',
    q: { hi: 'मास्टर बेडरूम किस दिशा में बना है?', en: 'In which direction is the master bedroom?' },
    ideal: { hi: 'नैऋत्य (द.प.) श्रेष्ठ', en: 'South-west is best' },
    options: [
      o('नैऋत्य कोण (दक्षिण-पश्चिम) में', 'South-west (Nairitya) corner', 5, 'SW'),
      o('दक्षिण या पश्चिम दिशा में', 'South or west', 4, 'S W'),
      o('उत्तर-पश्चिम (वायव्य) में', 'North-west (Vayavya)', 3, 'NW'),
      o('ईशान (उत्तर-पूर्व) या आग्नेय (दक्षिण-पूर्व) में', 'North-east (Ishaan) or south-east (Agneya)', 1, 'NE SE'),
      na(),
    ],
    tip: {
      hi: 'संभव हो तो घर के मुखिया नैऋत्य कक्ष में सोएँ। पलंग कमरे के नैऋत्य भाग में रखें और कक्ष में हल्के मिट्टी जैसे रंग प्रयोग करें।',
      en: 'If possible, the head of the family should sleep in the SW room. Place the bed in the room’s SW part and use soft earthy colours.',
    },
  },
  {
    id: 12, chart: 'c8', section: 'rooms', icon: 'Bed',
    q: { hi: 'बेडरूम में सोते समय सिर किस दिशा में रहता है?', en: 'Which direction is your head while sleeping?' },
    ideal: { hi: 'सिर दक्षिण/पूर्व में', en: 'Head to the south or east' },
    options: [
      o('दक्षिण (South) दिशा की ओर', 'South', 5, 'S'),
      o('पूर्व (East) दिशा की ओर', 'East', 4, 'E'),
      o('पश्चिम (West) दिशा की ओर', 'West', 3, 'W'),
      o('उत्तर (North) दिशा की ओर', 'North', 1, 'N'),
      na(),
    ],
    tip: {
      hi: 'पलंग की दिशा बदलकर सिर दक्षिण या पूर्व की ओर करें। उत्तर की ओर सिर करके सोना शास्त्रों में वर्जित है।',
      en: 'Turn the bed so your head points south or east. Sleeping with the head to the north is traditionally avoided.',
    },
  },
  {
    id: 13, chart: 'plain', section: 'rooms', icon: 'ScanFace',
    q: { hi: 'बेडरूम में बिस्तर के सामने या सोते हुए व्यक्ति का प्रतिबिंब दिखाने वाला आईना तो नहीं है?', en: 'Is there a mirror facing the bed, or one that reflects you while you sleep?' },
    ideal: { hi: 'सामने आईना वर्जित', en: 'No mirror facing the bed' },
    options: [
      o('बिस्तर के सामने कोई आईना नहीं है', 'No mirror in front of the bed', 5),
      o('आईना है पर सोते समय ढका रहता है / अलमारी के अंदर है', 'There is a mirror, but it is covered at night / inside a wardrobe', 4),
      o('आईना बगल की दीवार पर है (प्रतिबिंब नहीं दिखता)', 'The mirror is on a side wall (no reflection of the bed)', 3),
      o('बिस्तर के ठीक सामने खुला आईना लगा है', 'An uncovered mirror directly faces the bed', 1),
      na(),
    ],
    tip: {
      hi: 'बिस्तर के सामने का आईना हटाएँ या रात में कपड़े से ढक दें; ड्रेसिंग टेबल ऐसी जगह रखें जहाँ से सोता हुआ व्यक्ति न दिखे।',
      en: 'Remove the mirror facing the bed or cover it with cloth at night; place the dressing table where it does not reflect the sleeper.',
    },
  },
  {
    id: 14, chart: 'c8', section: 'corners', icon: 'Sparkles', zone: 'NE',
    q: { hi: 'उत्तर-पूर्व (ईशान कोण) में भारी सामान, स्टोर या शौचालय तो नहीं है?', en: 'Is there anything heavy, a store room or a toilet in the north-east (Ishaan)?' },
    ideal: { hi: 'ईशान दोषमुक्त रखें', en: 'Keep the NE free of defects' },
    options: [
      o('बिल्कुल हल्का, स्वच्छ एवं खाली है', 'Completely light, clean and empty', 5),
      o('केवल पूजा घर या हल्का बैठक स्थान है', 'Only a prayer room or a light sitting area', 4),
      o('सामान्य अलमारी या भारी सामान रखा है', 'An ordinary cupboard or heavy items are kept there', 2),
      o('ईशान कोण में शौचालय, सेप्टिक टैंक या स्टोर है', 'A toilet, septic tank or store room is in the NE', 1),
      na(),
    ],
    tip: {
      hi: 'ईशान को सबसे हल्का, स्वच्छ और खुला रखें — भारी सामान वहाँ से हटाएँ। शौचालय हो तो उसका प्रयोग सीमित करें, समुद्री नमक की कटोरी रखें और द्वार बंद रखें।',
      en: 'Keep the NE the lightest, cleanest and most open zone — move heavy items out. If a toilet is here, limit its use, keep a bowl of sea salt and the door shut.',
    },
  },
  {
    id: 15, chart: 'c8', section: 'corners', icon: 'BrickWall', zone: 'SW',
    q: { hi: 'दक्षिण-पश्चिम (नैऋत्य कोण) अन्य हिस्सों की तुलना में ऊँचा और भारी है या नीचा/खुला?', en: 'Is the south-west (Nairitya) higher and heavier than other parts, or low / open?' },
    ideal: { hi: 'नैऋत्य ऊँचा व भारी', en: 'SW high and heavy' },
    options: [
      o('अन्य सभी हिस्सों से ऊँचा, बंद और भारी है', 'Higher, closed and heavier than every other part', 5),
      o('अन्य हिस्सों के बराबर ऊँचाई व भार है', 'Same height and weight as the other parts', 4),
      o('थोड़ा खुला या हल्का निर्माण है', 'Somewhat open, or a light structure', 2),
      o('नैऋत्य कोण नीचा, कटा हुआ या गहरा गड्ढा है', 'The SW is low, cut off, or has a deep pit', 1),
      na(),
    ],
    tip: {
      hi: 'नैऋत्य को सबसे भारी और ऊँचा रखें — भारी अलमारी या तिजोरी रखें, ऊँची मुंडेर बनवाएँ। गड्ढा हो तो भरवाएँ; खालीपन हो तो पत्थर का भार रखें।',
      en: 'Keep the SW the heaviest and highest zone — a heavy almirah or safe, a higher parapet. Fill any pit; if the area is empty, add stone weights.',
    },
  },
  {
    id: 16, chart: 'c8', section: 'corners', icon: 'Warehouse',
    q: { hi: 'घर के कमरों या स्टोर में भारी सामान किस दिशा में रखा गया है?', en: 'In which direction are heavy items kept in the rooms or store?' },
    ideal: { hi: 'दक्षिण-पश्चिम में रखें', en: 'Keep them in the south-west' },
    options: [
      o('दक्षिण और पश्चिम की दीवारों से सटाकर', 'Against the south and west walls', 5, 'S W'),
      o('दक्षिण-पश्चिम (नैऋत्य) कोने में', 'In the south-west (Nairitya) corner', 5, 'SW'),
      o('उत्तर-पश्चिम या दक्षिण-पूर्व में', 'North-west or south-east', 3, 'NW SE'),
      o('उत्तर या पूर्व (ईशान) की दीवारों पर', 'Against the north or east (Ishaan) walls', 1, 'N E NE'),
      na(),
    ],
    tip: {
      hi: 'भारी अलमारी, तिजोरी व सामान को दक्षिण या पश्चिम की दीवार से सटाकर रखें; तिजोरी ऐसे रखें कि वह उत्तर (कुबेर दिशा) की ओर खुले।',
      en: 'Keep heavy cupboards, the safe and storage against the south or west wall; place the safe so it opens towards the north (Kuber’s direction).',
    },
  },
  {
    id: 17, chart: 'c16', section: 'water', icon: 'Waves',
    q: { hi: 'भूमिगत पानी की टंकी या बोरवेल किस दिशा में है?', en: 'In which direction is the underground water tank or borewell?' },
    ideal: { hi: 'बोरवेल: उ.पू. श्रेष्ठ', en: 'Borewell: NE is best' },
    options: [
      o('ईशान (उत्तर-पूर्व), उत्तर या पूर्व दिशा में', 'North-east (Ishaan), north or east', 5, 'NE N E'),
      o('उत्तर-वायव्य में', 'North-north-west', 4, 'NNW'),
      o('पश्चिम दिशा में', 'West', 3, 'W'),
      o('नैऋत्य (दक्षिण-पश्चिम), आग्नेय या दक्षिण में', 'South-west (Nairitya), south-east (Agneya) or south', 1, 'SW SE S'),
      na('भूमिगत टंकी नहीं है', 'no underground tank'),
    ],
    tip: {
      hi: 'नैऋत्य, आग्नेय या दक्षिण का भूमिगत जल-स्रोत गंभीर दोष है। उसका प्रयोग बंद कर भरवाने पर विचार करें और नया स्रोत ईशान/उत्तर में बनवाएँ।',
      en: 'An underground water source in the SW, SE or south is a serious defect. Consider sealing it and making a new one in the NE or north.',
    },
  },
  {
    id: 18, chart: 'c8', section: 'water', icon: 'Container',
    q: { hi: 'छत की पानी की टंकी किस दिशा में रखी है?', en: 'In which direction is the rooftop water tank?' },
    ideal: { hi: 'छत: प./द.प. श्रेष्ठ', en: 'Roof: W / SW is best' },
    options: [
      o('पश्चिम या दक्षिण-पश्चिम (नैऋत्य) में', 'West or south-west (Nairitya)', 5, 'W SW'),
      o('दक्षिण या उत्तर-पश्चिम में', 'South or north-west', 4, 'S NW'),
      o('दक्षिण-पूर्व (आग्नेय) में', 'South-east (Agneya)', 3, 'SE'),
      o('ईशान (उत्तर-पूर्व) या ब्रह्मस्थान के ऊपर', 'North-east (Ishaan), or above the Brahmasthan', 1, 'NE C'),
      na('छत पर टंकी नहीं है', 'no tank on the roof'),
    ],
    tip: {
      hi: 'ओवरहेड टंकी को पश्चिम या नैऋत्य में ऊँचे प्लेटफ़ॉर्म पर स्थानांतरित करें। ईशान या ब्रह्मस्थान के ऊपर की टंकी शीघ्र हटाना उचित है।',
      en: 'Move the overhead tank to a raised platform in the west or SW. A tank above the NE or the Brahmasthan should be moved as soon as practical.',
    },
  },
  {
    id: 19, chart: 'c8', section: 'water', icon: 'Droplets',
    q: { hi: 'घर या आंगन के पानी की निकासी (ढलान) किस दिशा में है?', en: 'Which way does water drain (slope) from the house or courtyard?' },
    ideal: { hi: 'निकासी: उ.पू. की ओर', en: 'Drainage towards the NE' },
    options: [
      o('उत्तर-पूर्व (ईशान), उत्तर या पूर्व की ओर', 'Towards the north-east (Ishaan), north or east', 5, 'NE N E'),
      o('उत्तर-पश्चिम (वायव्य) की ओर', 'Towards the north-west (Vayavya)', 4, 'NW'),
      o('पश्चिम की ओर', 'Towards the west', 3, 'W'),
      o('दक्षिण या दक्षिण-पश्चिम (नैऋत्य) की ओर', 'Towards the south or south-west (Nairitya)', 1, 'S SW'),
      na(),
    ],
    tip: {
      hi: 'फ़र्श व आँगन का ढलान ठीक कराकर जल-निकासी पाइप उत्तर या ईशान की ओर मोड़ें।',
      en: 'Correct the floor and courtyard slope and reroute the drain pipes towards the north or north-east.',
    },
  },
  {
    id: 20, chart: 'c8', section: 'water', icon: 'Bath',
    q: { hi: 'शौचालय/बाथरूम किस दिशा में बने हैं?', en: 'In which direction are the toilets / bathrooms?' },
    ideal: { hi: 'उ.प. या पश्चिम उचित', en: 'NW or west is right' },
    options: [
      o('वायव्य कोण (उत्तर-पश्चिम) या पश्चिम में', 'North-west (Vayavya) or west', 5, 'NW W'),
      o('दक्षिण दिशा के मध्य भाग में', 'Middle of the south side', 3, 'S'),
      o('दक्षिण-पूर्व (आग्नेय) में', 'South-east (Agneya)', 2, 'SE'),
      o('ईशान (उत्तर-पूर्व), नैऋत्य या ब्रह्मस्थान में', 'North-east (Ishaan), south-west (Nairitya) or the Brahmasthan', 1, 'NE SW C'),
      na(),
    ],
    tip: {
      hi: 'शौचालय का द्वार सदैव बंद रखें, उसमें समुद्री नमक की कटोरी रखें (सप्ताह में बदलें) और एग्ज़ॉस्ट फ़ैन चलाएँ। ईशान या ब्रह्मस्थान का शौचालय विशेषज्ञ परामर्श से हटाएँ।',
      en: 'Always keep the toilet door shut, keep a bowl of sea salt inside (change weekly) and run an exhaust fan. Get expert advice to relocate a toilet in the NE or the Brahmasthan.',
    },
  },
  {
    id: 21, chart: 'plain', section: 'building', icon: 'House',
    q: { hi: 'घर में टपकते नल, बड़ी दरारें, सीलन या बहुत अधिक गहरे रंग तो नहीं हैं?', en: 'Are there dripping taps, large cracks, damp, or very dark colours in the house?' },
    ideal: { hi: 'सीलन व दरार मुक्त — स्वच्छ घर', en: 'Free of damp and cracks — a clean home' },
    options: [
      o('घर पूर्णतः सूखा, मरम्मतयुक्त एवं सौम्य हल्के रंग हैं', 'Fully dry, well repaired, with soft light colours', 5),
      o('हल्के रंग हैं, कहीं कोई रिसाव या दरार नहीं', 'Light colours, no leaks or cracks anywhere', 4),
      o('कुछ दीवारों पर गहरा काला/लाल रंग या मामूली सीलन', 'Dark black/red paint on some walls, or slight damp', 2),
      o('लगातार नल टपकना, सीलन या दीवारों में दरारें हैं', 'Taps keep dripping, damp, or cracks in the walls', 1),
      na(),
    ],
    tip: {
      hi: 'टपकते नल तुरंत ठीक कराएँ (धन-हानि का संकेत), दरारें व सीलन भरवाएँ और दीवारों पर हल्के, सौम्य रंग कराएँ।',
      en: 'Fix dripping taps at once (traditionally a sign of money draining away), repair cracks and damp, and repaint walls in soft light colours.',
    },
  },
  {
    id: 22, chart: 'plain', section: 'building', icon: 'Layers',
    q: { hi: 'ऊपर की छत खाली है या उस पर पेड़-पौधे, गमले या भारी सामान रखे हुए हैं?', en: 'Is the roof clear, or are there plants, pots or heavy items on it?' },
    ideal: { hi: 'उ.पू. खाली — कबाड़ मुक्त छत', en: 'NE clear — a roof free of junk' },
    options: [
      o('छत साफ-सुथरी एवं ईशान हिस्सा बिल्कुल खाली है', 'The roof is clean and the north-east part is completely clear', 5, 'NE'),
      o('छोटे गमले/पौधे केवल दक्षिण या पश्चिम दिशा में हैं', 'Small pots / plants only on the south or west side', 4, 'S W'),
      o('छत पर पुराना कबाड़ या अनुपयोगी सामान जमा है', 'Old junk or unused things are piled on the roof', 2),
      o('छत के उत्तर-पूर्व (ईशान) में भारी गमले / कबाड़ रखा है', 'Heavy pots / junk in the roof’s north-east (Ishaan)', 1, 'NE'),
      na('छत उपलब्ध नहीं / भिन्न', 'no roof access / different'),
    ],
    tip: {
      hi: 'छत से कबाड़ हटाएँ, ईशान हिस्सा खाली रखें और भारी गमले केवल दक्षिण-पश्चिम की ओर रखें।',
      en: 'Clear the junk from the roof, keep its NE part empty, and keep heavy pots only towards the south-west.',
    },
  },
  {
    id: 23, chart: 'c8', section: 'building', icon: 'AppWindow',
    q: { hi: 'घर में खिड़कियाँ किस दिशा में सबसे अधिक हैं?', en: 'In which direction does the house have the most windows?' },
    ideal: { hi: 'उ. व पू. में अधिक — वायु व प्रकाश प्रवाह', en: 'More in the N and E — for air and light' },
    options: [
      o('उत्तर और पूर्व दिशा में अधिक एवं बड़ी खिड़कियाँ', 'More and larger windows in the north and east', 5, 'N E'),
      o('पूर्व या उत्तर में पर्याप्त खिड़कियाँ', 'Enough windows in the east or north', 4, 'E N'),
      o('सभी दिशाओं में समान खिड़कियाँ', 'Windows spread evenly on all sides', 3, 'N E S W'),
      o('केवल दक्षिण या पश्चिम में अधिक खिड़कियाँ (उ./पू. बंद)', 'Mostly south or west windows (north/east closed)', 1, 'S W'),
      na(),
    ],
    tip: {
      hi: 'उत्तर-पूर्व की ओर रोशनदान या खिड़की बढ़ाएँ ताकि प्रातःकालीन सूर्य प्रकाश भीतर आए; दक्षिण-पश्चिम की खिड़कियों पर भारी पर्दे लगाएँ।',
      en: 'Add ventilators or windows on the north-east to let in morning sunlight; use heavy curtains on south-west windows.',
    },
  },
  {
    id: 24, chart: 'plain', section: 'building', icon: 'Columns3',
    q: { hi: 'घर की छत किस प्रकार की है- आरसीसी (लेंटर) वाली है या गाटर-पत्थर वाली? यदि गाटर-पत्थर वाली है, तो कितने गाटर लगे हैं और उनकी स्थिति कैसी है?', en: 'What kind of roof does the house have — RCC (lintel) or girder-and-stone? If girders, how many are there and what state are they in?' },
    ideal: { hi: 'सम गाटर / समतल RCC', en: 'Even girders / flat RCC' },
    options: [
      o('समतल आरसीसी (RCC लेंटर) बिना लटकती बीम के', 'Flat RCC (lintel) roof with no hanging beams', 5),
      o('गाटर-पत्थर छत: सम संख्या (2, 4, 6...) व सीधे-मजबूत', 'Girder-and-stone roof: even number (2, 4, 6…), straight and strong', 4),
      o('गाटर-पत्थर छत: विषम संख्या (3, 5...) या जंग लगे', 'Girder-and-stone roof: odd number (3, 5…) or rusted', 2),
      o('बेडरूम / ब्रह्मस्थान के ठीक ऊपर भारी बीम या झुके गाटर', 'A heavy beam or sagging girders right above a bed or the Brahmasthan', 1),
      na('अन्य प्रकार की छत', 'another kind of roof'),
    ],
    tip: {
      hi: 'बीम के ठीक नीचे पलंग या बैठने का स्थान न रखें; बीम को फॉल्स सीलिंग से ढकें या उस पर दो बाँसुरी लगाएँ। जंग लगे/झुके गाटर इंजीनियर से जँचवाकर बदलवाएँ।',
      en: 'Do not keep a bed or seat directly under a beam; hide it with a false ceiling or hang two flutes on it. Have rusted or sagging girders checked by an engineer and replaced.',
    },
  },
  {
    id: 25, chart: 'plain', section: 'building', icon: 'Car',
    q: { hi: 'घर के सामने से गुजरने वाली सड़क / रास्ते पर वाहन (गाड़ियाँ) मुख्य रूप से किस दिशा में चलते हैं- पूर्व-पश्चिम की ओर या उत्तर-दक्षिण की ओर?', en: 'Which way does traffic mainly flow on the road in front of the house — east–west or north–south?' },
    ideal: { hi: 'सड़क प्रवाह दिशा', en: 'Direction of road flow' },
    options: [
      o('पूर्व से पश्चिम या उत्तर से दक्षिण की ओर प्रवाह', 'Flowing east to west, or north to south', 5),
      o('पश्चिम से पूर्व या दक्षिण से उत्तर की ओर प्रवाह', 'Flowing west to east, or south to north', 4),
      o('दोनों ओर समान आवागमन (सामान्य मार्ग)', 'Equal traffic both ways (an ordinary road)', 3),
      o('सीधे घर पर टकराती हुई सड़क (वीथी शूल)', 'A road that runs straight into the house (veethi shool)', 1),
      na(),
    ],
    tip: {
      hi: 'वीथी शूल हो तो द्वार के सामने ऊँची दीवार, झाड़ीदार पौधों की बाड़ या द्वार के ऊपर बाहर की ओर पाकुआ दर्पण / गणेश प्रतिमा लगाएँ।',
      en: 'For a road hitting the house (veethi shool), build a tall wall or hedge in front of the entrance, or fix a Pa-kua mirror / Ganesh idol facing outwards above the door.',
    },
  },
];

export const SCORED = QUESTIONS.filter((q) => q.scored !== false);

/** The option picked for a question, or null when unanswered. */
export const pickedOption = (q, answers) => (answers[q.id] != null ? q.options[answers[q.id]] ?? null : null);

export const ZONES = [
  { key: 'NW', name: { en: 'North-west', hi: 'वायव्य' }, deity: { en: 'Vayu · Air', hi: 'वायु' } },
  { key: 'N', name: { en: 'North', hi: 'उत्तर' }, deity: { en: 'Kuber · Wealth', hi: 'कुबेर' } },
  { key: 'NE', name: { en: 'North-east', hi: 'ईशान' }, deity: { en: 'Shiva · Water', hi: 'ईश · जल' } },
  { key: 'W', name: { en: 'West', hi: 'पश्चिम' }, deity: { en: 'Varun', hi: 'वरुण' } },
  { key: 'C', name: { en: 'Centre', hi: 'ब्रह्मस्थान' }, deity: { en: 'Brahma · Space', hi: 'ब्रह्मा · आकाश' } },
  { key: 'E', name: { en: 'East', hi: 'पूर्व' }, deity: { en: 'Surya / Indra', hi: 'सूर्य / इंद्र' } },
  { key: 'SW', name: { en: 'South-west', hi: 'नैऋत्य' }, deity: { en: 'Nairiti · Earth', hi: 'नैऋति · पृथ्वी' } },
  { key: 'S', name: { en: 'South', hi: 'दक्षिण' }, deity: { en: 'Yama', hi: 'यम' } },
  { key: 'SE', name: { en: 'South-east', hi: 'आग्नेय' }, deity: { en: 'Agni · Fire', hi: 'अग्नि' } },
];

export const GRADES = [
  { min: 85, tone: 'great', label: { en: 'Excellent Vastu', hi: 'उत्तम वास्तु' }, text: { en: 'Your home is aligned with Vastu principles in nearly every way. Keep the north-east clean and open to preserve this.', hi: 'आपका घर लगभग हर दृष्टि से वास्तु के अनुरूप है। इसे बनाए रखने के लिए ईशान को स्वच्छ और खुला रखें।' } },
  { min: 70, tone: 'good', label: { en: 'Auspicious Vastu', hi: 'शुभ वास्तु' }, text: { en: 'A well-balanced home with a few small defects. The simple remedies below can make it even better.', hi: 'संतुलित घर, कुछ छोटे दोषों के साथ। नीचे दिए सरल उपाय इसे और बेहतर बना सकते हैं।' } },
  { min: 55, tone: 'mid', label: { en: 'Moderate Vastu', hi: 'मध्यम वास्तु' }, text: { en: 'Some important zones need attention. Start with the highlighted defects — most can be corrected without construction.', hi: 'कुछ महत्वपूर्ण दिशाओं पर ध्यान देने की आवश्यकता है। चिह्नित दोषों से आरंभ करें — अधिकांश बिना तोड़-फोड़ के सुधर सकते हैं।' } },
  { min: 40, tone: 'low', label: { en: 'Needs Correction', hi: 'सुधार आवश्यक' }, text: { en: 'Several defects are present. Apply the remedies below and consider an expert review of your floor plan.', hi: 'कई वास्तु दोष उपस्थित हैं। नीचे दिए उपाय अपनाएँ और विशेषज्ञ से घर का नक्शा दिखवाने पर विचार करें।' } },
  { min: 0, tone: 'bad', label: { en: 'Serious Vastu Defects', hi: 'गंभीर वास्तु दोष' }, text: { en: 'Major zones are disturbed. We strongly recommend a personal consultation with a Vastu expert.', hi: 'प्रमुख दिशाएँ प्रभावित हैं। वास्तु विशेषज्ञ से व्यक्तिगत परामर्श की प्रबल अनुशंसा है।' } },
];

export const gradeFor = (pct) => GRADES.find((g) => pct >= g.min);

/** answers: { [questionId]: optionIndex } */
export function scoreAnswers(answers) {
  // "Not applicable" answers (stars: null) are left out of the score.
  const picked = SCORED.map((q) => ({ q, opt: pickedOption(q, answers) })).filter((p) => p.opt && p.opt.stars != null);
  const total = picked.reduce((s, p) => s + p.opt.stars, 0);
  const pct = picked.length ? Math.round((total / (picked.length * 5)) * 100) : 0;
  const bySection = SECTIONS.map((s) => {
    const items = picked.filter((p) => p.q.section === s.key);
    const sum = items.reduce((a, p) => a + p.opt.stars, 0);
    return { ...s, count: items.length, pct: items.length ? Math.round((sum / (items.length * 5)) * 100) : null };
  }).filter((s) => s.count);
  const distribution = [5, 4, 3, 2, 1].map((n) => ({ stars: n, count: picked.filter((p) => p.opt.stars === n).length }));
  return {
    pct,
    total,
    max: picked.length * 5,
    grade: gradeFor(pct),
    bySection,
    distribution,
    defects: picked.filter((p) => p.opt.stars <= 2).sort((a, b) => a.opt.stars - b.opt.stars),
    strengths: picked.filter((p) => p.opt.stars === 5),
  };
}

// The 16 compass directions, clockwise from north, plus the centre (Brahmasthan).
export const COMPASS = [
  { key: 'N', name: { en: 'North', hi: 'उत्तर' } },
  { key: 'NNE', name: { en: 'North-north-east', hi: 'उत्तर-ईशान' } },
  { key: 'NE', name: { en: 'North-east', hi: 'ईशान' } },
  { key: 'ENE', name: { en: 'East-north-east', hi: 'पूर्व-ईशान' } },
  { key: 'E', name: { en: 'East', hi: 'पूर्व' } },
  { key: 'ESE', name: { en: 'East-south-east', hi: 'पूर्व-आग्नेय' } },
  { key: 'SE', name: { en: 'South-east', hi: 'आग्नेय' } },
  { key: 'SSE', name: { en: 'South-south-east', hi: 'दक्षिण-आग्नेय' } },
  { key: 'S', name: { en: 'South', hi: 'दक्षिण' } },
  { key: 'SSW', name: { en: 'South-south-west', hi: 'दक्षिण-नैऋत्य' } },
  { key: 'SW', name: { en: 'South-west', hi: 'नैऋत्य' } },
  { key: 'WSW', name: { en: 'West-south-west', hi: 'पश्चिम-नैऋत्य' } },
  { key: 'W', name: { en: 'West', hi: 'पश्चिम' } },
  { key: 'WNW', name: { en: 'West-north-west', hi: 'पश्चिम-वायव्य' } },
  { key: 'NW', name: { en: 'North-west', hi: 'वायव्य' } },
  { key: 'NNW', name: { en: 'North-north-west', hi: 'उत्तर-वायव्य' } },
];
export const CENTRE = { key: 'C', name: { en: 'Centre (Brahmasthan)', hi: 'ब्रह्मस्थान (मध्य)' } };
