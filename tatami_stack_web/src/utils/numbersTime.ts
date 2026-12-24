export interface JapaneseNumberReading {
  value: number;
  kanji: string;
  kana: string;
  romaji: string;
  soundNotes: string[];
}

export interface JapaneseTimeReading {
  hour: number;
  minute: number;
  display: string;
  kanji: string;
  kana: string;
  romaji: string;
  altHalfKana?: string;
  altHalfRomaji?: string;
  soundNotes: string[];
}

export interface CounterEntry {
  count: number;
  kanji: string;
  kana: string;
  romaji: string;
  irregular?: boolean;
}

export interface CounterCategory {
  id: 'tsu' | 'nin' | 'hon' | 'mai' | 'hiki' | 'en';
  label: string;
  suffix: string;
  usage: string;
  tip: string;
  entries: CounterEntry[];
}

export interface DayEntry {
  kanji: string;
  kana: string;
  romaji: string;
  english: string;
  element: string;
}

export interface NumbersQuizQuestion {
  id: string;
  category: 'numbers' | 'time' | 'counters' | 'days';
  prompt: string;
  subPrompt: string;
  speakText: string;
  correctKana: string;
  correctRomaji: string;
  correctKanji: string;
  options: { kana: string; romaji: string; kanji: string }[];
  explanation: string;
}

const ONES_KANJI = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const ONES_KANA = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
const ONES_ROMAJI = ['', 'ichi', 'ni', 'san', 'yon', 'go', 'roku', 'nana', 'hachi', 'kyuu'];

export function numberToJapanese(n: number): JapaneseNumberReading {
  const value = Math.max(0, Math.min(99999, Math.floor(n)));
  if (value === 0) {
    return {
      value: 0,
      kanji: 'ゼロ / 零',
      kana: 'ぜろ',
      romaji: 'zero (or rei)',
      soundNotes: ['ゼロ (zero) is used in everyday speech; 零 (rei) is formal or used in math.'],
    };
  }

  const kanjiParts: string[] = [];
  const kanaParts: string[] = [];
  const romajiParts: string[] = [];
  const soundNotes: string[] = [];

  const man = Math.floor(value / 10000);
  const sen = Math.floor((value % 10000) / 1000);
  const hyaku = Math.floor((value % 1000) / 100);
  const juu = Math.floor((value % 100) / 10);
  const ones = value % 10;

  if (man > 0) {
    kanjiParts.push(`${ONES_KANJI[man]}万`);
    kanaParts.push(`${ONES_KANA[man]}まん`);
    romajiParts.push(`${ONES_ROMAJI[man]}man`);
    if (man === 1) {
      soundNotes.push('Unlike 100 and 1,000, 10,000 always says いちまん (ichiman).');
    }
  }

  if (sen > 0) {
    if (sen === 1) {
      kanjiParts.push('千');
      kanaParts.push('せん');
      romajiParts.push('sen');
    } else if (sen === 3) {
      kanjiParts.push('三千');
      kanaParts.push('さんぜん');
      romajiParts.push('sanzen');
      soundNotes.push('3,000 voices せん → ぜん (sanzen).');
    } else if (sen === 8) {
      kanjiParts.push('八千');
      kanaParts.push('はっせん');
      romajiParts.push('hassen');
      soundNotes.push('8,000 contracts はち + せん → はっせん (hassen).');
    } else {
      kanjiParts.push(`${ONES_KANJI[sen]}千`);
      kanaParts.push(`${ONES_KANA[sen]}せん`);
      romajiParts.push(`${ONES_ROMAJI[sen]}sen`);
    }
  }

  if (hyaku > 0) {
    if (hyaku === 1) {
      kanjiParts.push('百');
      kanaParts.push('ひゃく');
      romajiParts.push('hyaku');
    } else if (hyaku === 3) {
      kanjiParts.push('三百');
      kanaParts.push('さんびゃく');
      romajiParts.push('sanbyaku');
      soundNotes.push('300 voices ひゃく → びゃく (sanbyaku).');
    } else if (hyaku === 6) {
      kanjiParts.push('六百');
      kanaParts.push('ろっぴゃく');
      romajiParts.push('roppyaku');
      soundNotes.push('600 shifts to ろっぴゃく (roppyaku) with small っ + ぴ.');
    } else if (hyaku === 8) {
      kanjiParts.push('八百');
      kanaParts.push('はっぴゃく');
      romajiParts.push('happyaku');
      soundNotes.push('800 shifts to はっぴゃく (happyaku) with small っ + ぴ.');
    } else {
      kanjiParts.push(`${ONES_KANJI[hyaku]}百`);
      kanaParts.push(`${ONES_KANA[hyaku]}ひゃく`);
      romajiParts.push(`${ONES_ROMAJI[hyaku]}hyaku`);
    }
  }

  if (juu > 0) {
    if (juu === 1) {
      kanjiParts.push('十');
      kanaParts.push('じゅう');
      romajiParts.push('juu');
    } else {
      kanjiParts.push(`${ONES_KANJI[juu]}十`);
      kanaParts.push(`${ONES_KANA[juu]}じゅう`);
      romajiParts.push(`${ONES_ROMAJI[juu]}juu`);
    }
  }

  if (ones > 0) {
    kanjiParts.push(ONES_KANJI[ones]);
    kanaParts.push(ONES_KANA[ones]);
    romajiParts.push(ONES_ROMAJI[ones]);
  }

  return {
    value,
    kanji: kanjiParts.join(''),
    kana: kanaParts.join(''),
    romaji: romajiParts.join(' '),
    soundNotes,
  };
}

const HOUR_MAP: Record<number, { kanji: string; kana: string; romaji: string; note?: string }> = {
  1: { kanji: '一時', kana: 'いちじ', romaji: 'ichiji' },
  2: { kanji: '二時', kana: 'にじ', romaji: 'niji' },
  3: { kanji: '三時', kana: 'さんじ', romaji: 'sanji' },
  4: { kanji: '四時', kana: 'よじ', romaji: 'yoji', note: '4 o’clock drops the ん: よじ (yoji), never yonji.' },
  5: { kanji: '五時', kana: 'ごじ', romaji: 'goji' },
  6: { kanji: '六時', kana: 'ろくじ', romaji: 'rokuji' },
  7: { kanji: '七時', kana: 'しちじ', romaji: 'shichiji', note: '7 o’clock uses しちじ (shichiji) rather than nanaji.' },
  8: { kanji: '八時', kana: 'はちじ', romaji: 'hachiji' },
  9: { kanji: '九時', kana: 'くじ', romaji: 'kuji', note: '9 o’clock uses くじ (kuji) rather than kyuuji.' },
  10: { kanji: '十時', kana: 'じゅうじ', romaji: 'juuji' },
  11: { kanji: '十一時', kana: 'じゅういちじ', romaji: 'juuichiji' },
  12: { kanji: '十二時', kana: 'じゅうにじ', romaji: 'juuniji' },
};

const MINUTE_UNITS: Record<number, { kana: string; romaji: string; note?: string }> = {
  1: { kana: 'いっぷん', romaji: 'ippun', note: '1 minute contracts to いっぷん (ippun).' },
  2: { kana: 'にふん', romaji: 'nifun' },
  3: { kana: 'さんぷん', romaji: 'sanpun', note: '3 minutes uses ぷん (sanpun).' },
  4: { kana: 'よんぷん', romaji: 'yonpun', note: '4 minutes uses ぷん (yonpun).' },
  5: { kana: 'ごふん', romaji: 'gofun' },
  6: { kana: 'ろっぷん', romaji: 'roppun', note: '6 minutes contracts to ろっぷん (roppun).' },
  7: { kana: 'ななふん', romaji: 'nanafun' },
  8: { kana: 'はっぷん', romaji: 'happun', note: '8 minutes contracts to はっぷん (happun).' },
  9: { kana: 'きゅうふん', romaji: 'kyuufun' },
};

export function timeToJapanese(hourRaw: number, minuteRaw: number): JapaneseTimeReading {
  const hour = Math.max(1, Math.min(12, Math.floor(hourRaw)));
  const minute = Math.max(0, Math.min(59, Math.floor(minuteRaw)));
  const h = HOUR_MAP[hour];
  const soundNotes: string[] = [];
  if (h.note) soundNotes.push(h.note);

  const display = `${hour}:${String(minute).padStart(2, '0')}`;

  if (minute === 0) {
    return {
      hour,
      minute,
      display,
      kanji: h.kanji,
      kana: h.kana,
      romaji: h.romaji,
      soundNotes,
    };
  }

  const tens = Math.floor(minute / 10);
  const ones = minute % 10;

  let minKanji = '';
  let minKana = '';
  let minRomaji = '';

  if (ones === 0) {
    const tensKanji = tens === 1 ? '十分' : `${ONES_KANJI[tens]}十分`;
    const tensPrefixKana = tens === 1 ? '' : ONES_KANA[tens];
    const tensPrefixRomaji = tens === 1 ? '' : ONES_ROMAJI[tens];
    minKanji = tensKanji;
    minKana = `${tensPrefixKana}じゅっぷん`;
    minRomaji = `${tensPrefixRomaji}juppun`;
    soundNotes.push('Multiples of 10 minutes use じゅっぷん (juppun).');
  } else {
    const tensKanji = tens === 0 ? '' : tens === 1 ? '十' : `${ONES_KANJI[tens]}十`;
    const tensKana = tens === 0 ? '' : tens === 1 ? 'じゅう' : `${ONES_KANA[tens]}じゅう`;
    const tensRomaji = tens === 0 ? '' : tens === 1 ? 'juu' : `${ONES_ROMAJI[tens]}juu`;
    const u = MINUTE_UNITS[ones];
    minKanji = `${tensKanji}${ONES_KANJI[ones]}分`;
    minKana = `${tensKana}${u.kana}`;
    minRomaji = `${tensRomaji}${u.romaji}`;
    if (u.note) soundNotes.push(u.note);
  }

  const isHalf = minute === 30;
  if (isHalf) {
    soundNotes.push('Half past (:30) is most commonly said with 半 (はん / han).');
  }

  return {
    hour,
    minute,
    display,
    kanji: `${h.kanji}${minKanji}`,
    kana: `${h.kana}${minKana}`,
    romaji: `${h.romaji} ${minRomaji}`,
    altHalfKana: isHalf ? `${h.kana}はん` : undefined,
    altHalfRomaji: isHalf ? `${h.romaji} han` : undefined,
    soundNotes,
  };
}

export const DAYS_OF_WEEK: DayEntry[] = [
  { kanji: '月曜日', kana: 'げつようび', romaji: 'getsuyoubi', english: 'Monday', element: 'Moon (月)' },
  { kanji: '火曜日', kana: 'かようび', romaji: 'kayoubi', english: 'Tuesday', element: 'Fire (火)' },
  { kanji: '水曜日', kana: 'すいようび', romaji: 'suiyoubi', english: 'Wednesday', element: 'Water (水)' },
  { kanji: '木曜日', kana: 'もくようび', romaji: 'mokuyoubi', english: 'Thursday', element: 'Tree (木)' },
  { kanji: '金曜日', kana: 'きんようび', romaji: 'kinyoubi', english: 'Friday', element: 'Gold (金)' },
  { kanji: '土曜日', kana: 'どようび', romaji: 'doyoubi', english: 'Saturday', element: 'Earth (土)' },
  { kanji: '日曜日', kana: 'にちようび', romaji: 'nichiyoubi', english: 'Sunday', element: 'Sun (日)' },
];

export const COUNTER_CATEGORIES: CounterCategory[] = [
  {
    id: 'tsu',
    label: 'General Objects',
    suffix: '〜つ',
    usage: 'All-purpose native Japanese counter (1–10) for everyday things, fruit, or abstract items.',
    tip: 'Only goes up to 10 (とお); after 10, switch to standard numbers.',
    entries: [
      { count: 1, kanji: '一つ', kana: 'ひとつ', romaji: 'hitotsu', irregular: true },
      { count: 2, kanji: '二つ', kana: 'ふたつ', romaji: 'futatsu', irregular: true },
      { count: 3, kanji: '三つ', kana: 'みっつ', romaji: 'mittsu', irregular: true },
      { count: 4, kanji: '四つ', kana: 'よっつ', romaji: 'yottsu', irregular: true },
      { count: 5, kanji: '五つ', kana: 'いつつ', romaji: 'itsutsu', irregular: true },
      { count: 6, kanji: '六つ', kana: 'むっつ', romaji: 'muttsu', irregular: true },
      { count: 7, kanji: '七つ', kana: 'ななつ', romaji: 'nanatsu', irregular: true },
      { count: 8, kanji: '八つ', kana: 'やっつ', romaji: 'yattsu', irregular: true },
      { count: 9, kanji: '九つ', kana: 'ここのつ', romaji: 'kokonotsu', irregular: true },
      { count: 10, kanji: '十', kana: 'とお', romaji: 'too', irregular: true },
    ],
  },
  {
    id: 'nin',
    label: 'People',
    suffix: '〜人',
    usage: 'Counting people (friends, family members, restaurant guests).',
    tip: '1 person (ひとり) and 2 people (ふたり) are completely irregular; 4 people is よにん.',
    entries: [
      { count: 1, kanji: '一人', kana: 'ひとり', romaji: 'hitori', irregular: true },
      { count: 2, kanji: '二人', kana: 'ふたり', romaji: 'futari', irregular: true },
      { count: 3, kanji: '三人', kana: 'さんにん', romaji: 'sannin' },
      { count: 4, kanji: '四人', kana: 'よにん', romaji: 'yonin', irregular: true },
      { count: 5, kanji: '五人', kana: 'ごにん', romaji: 'gonin' },
      { count: 6, kanji: '六人', kana: 'ろくにん', romaji: 'rokunin' },
      { count: 7, kanji: '七人', kana: 'ななにん', romaji: 'nananin' },
      { count: 8, kanji: '八人', kana: 'はちにん', romaji: 'hachinin' },
      { count: 9, kanji: '九人', kana: 'きゅうにん', romaji: 'kyuunin' },
      { count: 10, kanji: '十人', kana: 'じゅうにん', romaji: 'juunin' },
    ],
  },
  {
    id: 'hon',
    label: 'Long Objects',
    suffix: '〜本',
    usage: 'Bottles, pens, umbrellas, trees, bananas, trains, and phone calls.',
    tip: 'Watch the h → p / b shifts: 1 いっぽん, 3 さんぼん, 6 ろっぽん, 8 はっぽん, 10 じゅっぽん.',
    entries: [
      { count: 1, kanji: '一本', kana: 'いっぽん', romaji: 'ippon', irregular: true },
      { count: 2, kanji: '二本', kana: 'にほん', romaji: 'nihon' },
      { count: 3, kanji: '三本', kana: 'さんぼん', romaji: 'sanbon', irregular: true },
      { count: 4, kanji: '四本', kana: 'よんほん', romaji: 'yonhon' },
      { count: 5, kanji: '五本', kana: 'ごほん', romaji: 'gohon' },
      { count: 6, kanji: '六本', kana: 'ろっぽん', romaji: 'roppon', irregular: true },
      { count: 7, kanji: '七本', kana: 'ななほん', romaji: 'nanahon' },
      { count: 8, kanji: '八本', kana: 'はっぽん', romaji: 'happon', irregular: true },
      { count: 9, kanji: '九本', kana: 'きゅうほん', romaji: 'kyuuhon' },
      { count: 10, kanji: '十本', kana: 'じゅっぽん', romaji: 'juppon', irregular: true },
    ],
  },
  {
    id: 'mai',
    label: 'Flat Objects',
    suffix: '〜枚',
    usage: 'Paper, tickets, shirts, plates, photos, and slices of pizza.',
    tip: 'Completely regular! Just add まい (mai) to standard numbers.',
    entries: [
      { count: 1, kanji: '一枚', kana: 'いちまい', romaji: 'ichimai' },
      { count: 2, kanji: '二枚', kana: 'にまい', romaji: 'nimai' },
      { count: 3, kanji: '三枚', kana: 'さんまい', romaji: 'sanmai' },
      { count: 4, kanji: '四枚', kana: 'よんまい', romaji: 'yonmai' },
      { count: 5, kanji: '五枚', kana: 'ごまい', romaji: 'gomai' },
      { count: 6, kanji: '六枚', kana: 'ろくまい', romaji: 'rokumai' },
      { count: 7, kanji: '七枚', kana: 'ななまい', romaji: 'nanamai' },
      { count: 8, kanji: '八枚', kana: 'はちまい', romaji: 'hachimai' },
      { count: 9, kanji: '九枚', kana: 'きゅうまい', romaji: 'kyuumai' },
      { count: 10, kanji: '十枚', kana: 'じゅうまい', romaji: 'juumai' },
    ],
  },
  {
    id: 'hiki',
    label: 'Small Animals',
    suffix: '〜匹',
    usage: 'Cats, dogs, fish, frogs, and insects.',
    tip: 'Follows the same h → p / b pattern as 本: 1 いっぴき, 3 さんびき, 6 ろっぴき, 8 はっぴき.',
    entries: [
      { count: 1, kanji: '一匹', kana: 'いっぴき', romaji: 'ippiki', irregular: true },
      { count: 2, kanji: '二匹', kana: 'にひき', romaji: 'nihiki' },
      { count: 3, kanji: '三匹', kana: 'さんびき', romaji: 'sanbiki', irregular: true },
      { count: 4, kanji: '四匹', kana: 'よんひき', romaji: 'yonhiki' },
      { count: 5, kanji: '五匹', kana: 'ごひき', romaji: 'gohiki' },
      { count: 6, kanji: '六匹', kana: 'ろっぴき', romaji: 'roppiki', irregular: true },
      { count: 7, kanji: '七匹', kana: 'ななひき', romaji: 'nanahiki' },
      { count: 8, kanji: '八匹', kana: 'はっぴき', romaji: 'happiki', irregular: true },
      { count: 9, kanji: '九匹', kana: 'きゅうひき', romaji: 'kyuuhiki' },
      { count: 10, kanji: '十匹', kana: 'じゅっぴき', romaji: 'juppiki', irregular: true },
    ],
  },
  {
    id: 'en',
    label: 'Yen (Prices)',
    suffix: '〜円',
    usage: 'Shopping prices in Japanese yen (always pronounced えん, never "yen").',
    tip: '400 yen is よんひゃくえん; 300 yen is さんびゃくえん; 1,000 yen is せんえん.',
    entries: [
      { count: 100, kanji: '百円', kana: 'ひゃくえん', romaji: 'hyakuen' },
      { count: 200, kanji: '二百円', kana: 'にひゃくえん', romaji: 'nihyakuen' },
      { count: 300, kanji: '三百円', kana: 'さんびゃくえん', romaji: 'sanbyakuen', irregular: true },
      { count: 500, kanji: '五百円', kana: 'ごひゃくえん', romaji: 'gohyakuen' },
      { count: 600, kanji: '六百円', kana: 'ろっぴゃくえん', romaji: 'roppyakuen', irregular: true },
      { count: 800, kanji: '八百円', kana: 'はっぴゃくえん', romaji: 'happyakuen', irregular: true },
      { count: 1000, kanji: '千円', kana: 'せんえん', romaji: 'senen' },
      { count: 3000, kanji: '三千円', kana: 'さんぜんえん', romaji: 'sanzenen', irregular: true },
    ],
  },
];

export const NUMBERS_QUIZ_BANK: NumbersQuizQuestion[] = [
  {
    id: 'nq-1',
    category: 'numbers',
    prompt: '300',
    subPrompt: 'Watch the sound shift for 300',
    speakText: 'さんびゃく',
    correctKana: 'さんびゃく',
    correctRomaji: 'sanbyaku',
    correctKanji: '三百',
    options: [
      { kana: 'さんびゃく', romaji: 'sanbyaku', kanji: '三百' },
      { kana: 'さんひゃく', romaji: 'sanhyaku', kanji: '三百' },
      { kana: 'さんぴゃく', romaji: 'sanpyaku', kanji: '三百' },
      { kana: 'さっぴゃく', romaji: 'sappyaku', kanji: '三百' },
    ],
    explanation: '300 voices ひゃく → びゃく: さんびゃく (sanbyaku).',
  },
  {
    id: 'nq-2',
    category: 'numbers',
    prompt: '600',
    subPrompt: 'How do you pronounce 600?',
    speakText: 'ろっぴゃく',
    correctKana: 'ろっぴゃく',
    correctRomaji: 'roppyaku',
    correctKanji: '六百',
    options: [
      { kana: 'ろっぴゃく', romaji: 'roppyaku', kanji: '六百' },
      { kana: 'ろくひゃく', romaji: 'rokuhyaku', kanji: '六百' },
      { kana: 'ろくびゃく', romaji: 'rokubyaku', kanji: '六百' },
      { kana: 'ろっびゃく', romaji: 'robbyaku', kanji: '六百' },
    ],
    explanation: '600 contracts ろく + ひゃく into ろっぴゃく (roppyaku).',
  },
  {
    id: 'nq-3',
    category: 'numbers',
    prompt: '3,000',
    subPrompt: 'Watch the sound change for thousands',
    speakText: 'さんぜん',
    correctKana: 'さんぜん',
    correctRomaji: 'sanzen',
    correctKanji: '三千',
    options: [
      { kana: 'さんぜん', romaji: 'sanzen', kanji: '三千' },
      { kana: 'さんせん', romaji: 'sansen', kanji: '三千' },
      { kana: 'さっせん', romaji: 'sassen', kanji: '三千' },
      { kana: 'さんまん', romaji: 'sanman', kanji: '三万' },
    ],
    explanation: '3,000 voices せん → ぜん: さんぜん (sanzen).',
  },
  {
    id: 'nq-4',
    category: 'time',
    prompt: '4:00',
    subPrompt: 'How do you say 4 o’clock?',
    speakText: 'よじ',
    correctKana: 'よじ',
    correctRomaji: 'yoji',
    correctKanji: '四時',
    options: [
      { kana: 'よじ', romaji: 'yoji', kanji: '四時' },
      { kana: 'よんじ', romaji: 'yonji', kanji: '四時' },
      { kana: 'しじ', romaji: 'shiji', kanji: '四時' },
      { kana: 'よっじ', romaji: 'yojji', kanji: '四時' },
    ],
    explanation: '4 o’clock drops the ん and is always よじ (yoji).',
  },
  {
    id: 'nq-5',
    category: 'time',
    prompt: '9:30',
    subPrompt: 'Natural half-past time expression',
    speakText: 'くじはん',
    correctKana: 'くじはん',
    correctRomaji: 'kuji han',
    correctKanji: '九時半',
    options: [
      { kana: 'くじはん', romaji: 'kuji han', kanji: '九時半' },
      { kana: 'きゅうじはん', romaji: 'kyuuji han', kanji: '九時半' },
      { kana: 'くじさんふん', romaji: 'kuji sanfun', kanji: '九時三分' },
      { kana: 'くふんはん', romaji: 'kufun han', kanji: '九分半' },
    ],
    explanation: '9 o’clock is くじ (kuji) and :30 is 半 (はん / han).',
  },
  {
    id: 'nq-6',
    category: 'time',
    prompt: '1:06',
    subPrompt: 'Watch the irregular 6-minute reading',
    speakText: 'いちじろっぷん',
    correctKana: 'いちじろっぷん',
    correctRomaji: 'ichiji roppun',
    correctKanji: '一時六分',
    options: [
      { kana: 'いちじろっぷん', romaji: 'ichiji roppun', kanji: '一時六分' },
      { kana: 'いちじろくふん', romaji: 'ichiji rokufun', kanji: '一時六分' },
      { kana: 'いっじろっぷん', romaji: 'ijji roppun', kanji: '一時六分' },
      { kana: 'いちじろぷん', romaji: 'ichiji ropun', kanji: '一時六分' },
    ],
    explanation: '6 minutes contracts to ろっぷん (roppun) with a small っ.',
  },
  {
    id: 'nq-7',
    category: 'counters',
    prompt: '2 people',
    subPrompt: 'Counter for people (〜人)',
    speakText: 'ふたり',
    correctKana: 'ふたり',
    correctRomaji: 'futari',
    correctKanji: '二人',
    options: [
      { kana: 'ふたり', romaji: 'futari', kanji: '二人' },
      { kana: 'ににん', romaji: 'ninin', kanji: '二人' },
      { kana: 'ひとり', romaji: 'hitori', kanji: '一人' },
      { kana: 'ふたつ', romaji: 'futatsu', kanji: '二つ' },
    ],
    explanation: '1 person is ひとり (hitori) and 2 people is ふたり (futari).',
  },
  {
    id: 'nq-8',
    category: 'counters',
    prompt: '3 bottles / pens',
    subPrompt: 'Counter for long cylindrical objects (〜本)',
    speakText: 'さんぼん',
    correctKana: 'さんぼん',
    correctRomaji: 'sanbon',
    correctKanji: '三本',
    options: [
      { kana: 'さんぼん', romaji: 'sanbon', kanji: '三本' },
      { kana: 'さんほん', romaji: 'sanhon', kanji: '三本' },
      { kana: 'さんぽん', romaji: 'sanpon', kanji: '三本' },
      { kana: 'みっつ', romaji: 'mittsu', kanji: '三つ' },
    ],
    explanation: 'With 本 (long objects), 3 voices to さんぼん (sanbon).',
  },
  {
    id: 'nq-9',
    category: 'counters',
    prompt: '1 cat',
    subPrompt: 'Counter for small animals (〜匹)',
    speakText: 'いっぴき',
    correctKana: 'いっぴき',
    correctRomaji: 'ippiki',
    correctKanji: '一匹',
    options: [
      { kana: 'いっぴき', romaji: 'ippiki', kanji: '一匹' },
      { kana: 'いちひき', romaji: 'ichihiki', kanji: '一匹' },
      { kana: 'いちびき', romaji: 'ichibiki', kanji: '一匹' },
      { kana: 'いっぽん', romaji: 'ippon', kanji: '一本' },
    ],
    explanation: '1 small animal contracts いち + ひき → いっぴき (ippiki).',
  },
  {
    id: 'nq-10',
    category: 'counters',
    prompt: '4 tickets',
    subPrompt: 'Counter for flat objects (〜枚)',
    speakText: 'よんまい',
    correctKana: 'よんまい',
    correctRomaji: 'yonmai',
    correctKanji: '四枚',
    options: [
      { kana: 'よんまい', romaji: 'yonmai', kanji: '四枚' },
      { kana: 'よっつ', romaji: 'yottsu', kanji: '四つ' },
      { kana: 'よんほん', romaji: 'yonhon', kanji: '四本' },
      { kana: 'よにん', romaji: 'yonin', kanji: '四人' },
    ],
    explanation: 'Flat objects like tickets and paper use 枚 (まい), which is completely regular.',
  },
  {
    id: 'nq-11',
    category: 'days',
    prompt: 'Wednesday',
    subPrompt: 'Day of the week (Water day)',
    speakText: 'すいようび',
    correctKana: 'すいようび',
    correctRomaji: 'suiyoubi',
    correctKanji: '水曜日',
    options: [
      { kana: 'すいようび', romaji: 'suiyoubi', kanji: '水曜日' },
      { kana: 'かようび', romaji: 'kayoubi', kanji: '火曜日' },
      { kana: 'もくようび', romaji: 'mokuyoubi', kanji: '木曜日' },
      { kana: 'きんようび', romaji: 'kinyoubi', kanji: '金曜日' },
    ],
    explanation: 'Wednesday is 水曜日 (すいようび), built from 水 (water).',
  },
  {
    id: 'nq-12',
    category: 'days',
    prompt: 'Friday',
    subPrompt: 'Day of the week (Gold day)',
    speakText: 'きんようび',
    correctKana: 'きんようび',
    correctRomaji: 'kinyoubi',
    correctKanji: '金曜日',
    options: [
      { kana: 'きんようび', romaji: 'kinyoubi', kanji: '金曜日' },
      { kana: 'どようび', romaji: 'doyoubi', kanji: '土曜日' },
      { kana: 'げつようび', romaji: 'getsuyoubi', kanji: '月曜日' },
      { kana: 'にちようび', romaji: 'nichiyoubi', kanji: '日曜日' },
    ],
    explanation: 'Friday is 金曜日 (きんようび), built from 金 (gold/money).',
  },
];
