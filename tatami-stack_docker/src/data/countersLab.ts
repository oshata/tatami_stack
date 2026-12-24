export type SoundChangeType = 'normal' | 'irregular' | 'rendaku' | 'sokuon';

export interface CounterQuantityEntry {
  n: number;
  kanji: string;
  kana: string;
  romaji: string;
  change: SoundChangeType;
  note?: string;
}

export interface CounterGroup {
  id: string;
  suffix: string;
  kanaSuffix: string;
  title: string;
  usedFor: string;
  itemSymbol: string;
  accent: 'pink' | 'blue' | 'green' | 'amber';
  ruleSummary: string;
  exampleSentence: {
    jp: string;
    kana: string;
    romaji: string;
    en: string;
  };
  quantities: CounterQuantityEntry[];
}

export interface CounterDrillQuestion {
  id: string;
  counterId: string;
  quantity: number;
  scene: string;
  prompt: string;
  itemLabel: string;
  options: Array<{ kanji: string; kana: string; romaji: string }>;
  correctIndex: number;
  explanation: string;
}

export const COUNTER_GROUPS: CounterGroup[] = [
  {
    id: 'tsu',
    suffix: '〜つ',
    kanaSuffix: 'つ',
    title: 'General Objects',
    usedFor: 'Everyday items, apples, boxes, orders, abstract things (1–10)',
    itemSymbol: '🍎',
    accent: 'pink',
    ruleSummary:
      'Uses traditional native Japanese numbers (hitotsu, futatsu, mittsu...). From 11 onward, switch to regular Sino-Japanese numbers.',
    exampleSentence: {
      jp: 'りんごを三つください。',
      kana: 'りんごを みっつ ください。',
      romaji: 'Ringo o mittsu kudasai.',
      en: 'Three apples, please.',
    },
    quantities: [
      { n: 1, kanji: '一つ', kana: 'ひとつ', romaji: 'hitotsu', change: 'irregular', note: 'Native Japanese root (hito-)' },
      { n: 2, kanji: '二つ', kana: 'ふたつ', romaji: 'futatsu', change: 'irregular', note: 'Native Japanese root (futa-)' },
      { n: 3, kanji: '三つ', kana: 'みっつ', romaji: 'mittsu', change: 'sokuon', note: 'Small っ pause (mi-ttsu)' },
      { n: 4, kanji: '四つ', kana: 'よっつ', romaji: 'yottsu', change: 'sokuon', note: 'Small っ pause (yo-ttsu)' },
      { n: 5, kanji: '五つ', kana: 'いつつ', romaji: 'itsutsu', change: 'irregular', note: 'Native Japanese root (itsu-)' },
      { n: 6, kanji: '六つ', kana: 'むっつ', romaji: 'muttsu', change: 'sokuon', note: 'Small っ pause (mu-ttsu)' },
      { n: 7, kanji: '七つ', kana: 'ななつ', romaji: 'nanatsu', change: 'irregular', note: 'Native Japanese root (nana-)' },
      { n: 8, kanji: '八つ', kana: 'やっつ', romaji: 'yattsu', change: 'sokuon', note: 'Small っ pause (ya-ttsu)' },
      { n: 9, kanji: '九つ', kana: 'ここのつ', romaji: 'kokonotsu', change: 'irregular', note: 'Native Japanese root (kokono-)' },
      { n: 10, kanji: '十', kana: 'とお', romaji: 'too', change: 'irregular', note: 'Drops つ completely (too)' },
    ],
  },
  {
    id: 'nin',
    suffix: '〜人',
    kanaSuffix: 'にん',
    title: 'People',
    usedFor: 'Restaurant tables, family members, friends, travelers',
    itemSymbol: '🧑',
    accent: 'blue',
    ruleSummary:
      '1 and 2 people are totally irregular (hitori, futari). 4 people shortens yon to yo-nin (never shinin!).',
    exampleSentence: {
      jp: '二人です。窓の席はありますか。',
      kana: 'ふたり です。まどの せきは ありますか。',
      romaji: 'Futari desu. Mado no seki wa arimasu ka.',
      en: 'Table for two. Do you have a window seat?',
    },
    quantities: [
      { n: 1, kanji: '一人', kana: 'ひとり', romaji: 'hitori', change: 'irregular', note: 'Irregular native reading' },
      { n: 2, kanji: '二人', kana: 'ふたり', romaji: 'futari', change: 'irregular', note: 'Irregular native reading' },
      { n: 3, kanji: '三人', kana: 'さんにん', romaji: 'sannin', change: 'normal' },
      { n: 4, kanji: '四人', kana: 'よにん', romaji: 'yonin', change: 'irregular', note: 'Drops "n" from yon → yo-nin' },
      { n: 5, kanji: '五人', kana: 'ごにん', romaji: 'gonin', change: 'normal' },
      { n: 6, kanji: '六人', kana: 'ろくにん', romaji: 'rokunin', change: 'normal' },
      { n: 7, kanji: '七人', kana: 'ななにん', romaji: 'nananin', change: 'normal', note: 'Also shichinin' },
      { n: 8, kanji: '八人', kana: 'はちにん', romaji: 'hachinin', change: 'normal' },
      { n: 9, kanji: '九人', kana: 'きゅうにん', romaji: 'kyuunin', change: 'normal' },
      { n: 10, kanji: '十人', kana: 'じゅうにん', romaji: 'juunin', change: 'normal' },
    ],
  },
  {
    id: 'hon',
    suffix: '〜本',
    kanaSuffix: 'ほん',
    title: 'Long & Cylindrical',
    usedFor: 'Bottles, pens, umbrellas, bananas, trees, trains',
    itemSymbol: '🍾',
    accent: 'green',
    ruleSummary:
      'H-sound counter! 1, 6, 8, 10 clip to っ+p (ippon, roppon, happon, juppon), while 3 voices h→b (sanbon).',
    exampleSentence: {
      jp: 'お茶を三本買いました。',
      kana: 'おちゃを さんぼん かいました。',
      romaji: 'Ocha o sanbon kaimashita.',
      en: 'I bought three bottles of tea.',
    },
    quantities: [
      { n: 1, kanji: '一本', kana: 'いっぽん', romaji: 'ippon', change: 'sokuon', note: 'ichi + hon → ippon' },
      { n: 2, kanji: '二本', kana: 'にほん', romaji: 'nihon', change: 'normal' },
      { n: 3, kanji: '三本', kana: 'さんぼん', romaji: 'sanbon', change: 'rendaku', note: 'h → b after n (sanbon)' },
      { n: 4, kanji: '四本', kana: 'よんほん', romaji: 'yonhon', change: 'normal' },
      { n: 5, kanji: '五本', kana: 'ごほん', romaji: 'gohon', change: 'normal' },
      { n: 6, kanji: '六本', kana: 'ろっぽん', romaji: 'roppon', change: 'sokuon', note: 'roku + hon → roppon' },
      { n: 7, kanji: '七本', kana: 'ななほん', romaji: 'nanahon', change: 'normal' },
      { n: 8, kanji: '八本', kana: 'はっぽん', romaji: 'happon', change: 'sokuon', note: 'hachi + hon → happon' },
      { n: 9, kanji: '九本', kana: 'きゅうほん', romaji: 'kyuuhon', change: 'normal' },
      { n: 10, kanji: '十本', kana: 'じゅっぽん', romaji: 'juppon', change: 'sokuon', note: 'juu + hon → juppon' },
    ],
  },
  {
    id: 'mai',
    suffix: '〜枚',
    kanaSuffix: 'まい',
    title: 'Flat & Thin Things',
    usedFor: 'Tickets, sheets of paper, shirts, plates, photos, pizza slices',
    itemSymbol: '🎫',
    accent: 'amber',
    ruleSummary:
      'One of the easiest counters! Zero sound changes from 1 to 10 — just attach まい directly to the number.',
    exampleSentence: {
      jp: '切符を二枚お願いします。',
      kana: 'きっぷを にまい おねがいします。',
      romaji: 'Kippu o nimai onegaishimasu.',
      en: 'Two tickets, please.',
    },
    quantities: [
      { n: 1, kanji: '一枚', kana: 'いちまい', romaji: 'ichimai', change: 'normal' },
      { n: 2, kanji: '二枚', kana: 'にまい', romaji: 'nimai', change: 'normal' },
      { n: 3, kanji: '三枚', kana: 'さんまい', romaji: 'sanmai', change: 'normal' },
      { n: 4, kanji: '四枚', kana: 'よんまい', romaji: 'yonmai', change: 'normal' },
      { n: 5, kanji: '五枚', kana: 'ごまい', romaji: 'gomai', change: 'normal' },
      { n: 6, kanji: '六枚', kana: 'ろくまい', romaji: 'rokumai', change: 'normal' },
      { n: 7, kanji: '七枚', kana: 'ななまい', romaji: 'nanamai', change: 'normal' },
      { n: 8, kanji: '八枚', kana: 'はちまい', romaji: 'hachimai', change: 'normal' },
      { n: 9, kanji: '九枚', kana: 'きゅうまい', romaji: 'kyuumai', change: 'normal' },
      { n: 10, kanji: '十枚', kana: 'じゅうまい', romaji: 'juumai', change: 'normal' },
    ],
  },
  {
    id: 'hiki',
    suffix: '〜匹',
    kanaSuffix: 'ひき',
    title: 'Small Animals',
    usedFor: 'Cats, dogs, fish, frogs, insects, rabbits',
    itemSymbol: '🐱',
    accent: 'pink',
    ruleSummary:
      'Follows the exact same H-sound shift pattern as 〜本: 1/6/8/10 become っぴき and 3 voices to さんびき!',
    exampleSentence: {
      jp: '家に猫が二匹います。',
      kana: 'いえに ねこが にひき います。',
      romaji: 'Ie ni neko ga nihiki imasu.',
      en: 'There are two cats at home.',
    },
    quantities: [
      { n: 1, kanji: '一匹', kana: 'いっぴき', romaji: 'ippiki', change: 'sokuon', note: 'ichi + hiki → ippiki' },
      { n: 2, kanji: '二匹', kana: 'にひき', romaji: 'nihiki', change: 'normal' },
      { n: 3, kanji: '三匹', kana: 'さんびき', romaji: 'sanbiki', change: 'rendaku', note: 'h → b after n (sanbiki)' },
      { n: 4, kanji: '四匹', kana: 'よんひき', romaji: 'yonhiki', change: 'normal' },
      { n: 5, kanji: '五匹', kana: 'ごひき', romaji: 'gohiki', change: 'normal' },
      { n: 6, kanji: '六匹', kana: 'ろっぴき', romaji: 'roppiki', change: 'sokuon', note: 'roku + hiki → roppiki' },
      { n: 7, kanji: '七匹', kana: 'ななひき', romaji: 'nanahiki', change: 'normal' },
      { n: 8, kanji: '八匹', kana: 'はっぴき', romaji: 'happiki', change: 'sokuon', note: 'hachi + hiki → happiki' },
      { n: 9, kanji: '九匹', kana: 'きゅうひき', romaji: 'kyuuhiki', change: 'normal' },
      { n: 10, kanji: '十匹', kana: 'じゅっぴき', romaji: 'juppiki', change: 'sokuon', note: 'juu + hiki → juppiki' },
    ],
  },
  {
    id: 'hai',
    suffix: '〜杯',
    kanaSuffix: 'はい',
    title: 'Cups, Bowls & Glasses',
    usedFor: 'Coffee, tea, beer, bowls of ramen or rice',
    itemSymbol: '🍜',
    accent: 'amber',
    ruleSummary:
      'Another H-sound counter! 1, 6, 8, 10 clip to っぱい (ippai, roppai, happai, juppai) and 3 becomes さんばい.',
    exampleSentence: {
      jp: 'ホットコーヒーを一杯ください。',
      kana: 'ホットコーヒーを いっぱい ください。',
      romaji: 'Hotto koohii o ippai kudasai.',
      en: 'One cup of hot coffee, please.',
    },
    quantities: [
      { n: 1, kanji: '一杯', kana: 'いっぱい', romaji: 'ippai', change: 'sokuon', note: 'ichi + hai → ippai' },
      { n: 2, kanji: '二杯', kana: 'にはい', romaji: 'nihai', change: 'normal' },
      { n: 3, kanji: '三杯', kana: 'さんばい', romaji: 'sanbai', change: 'rendaku', note: 'h → b after n (sanbai)' },
      { n: 4, kanji: '四杯', kana: 'よんはい', romaji: 'yonhai', change: 'normal' },
      { n: 5, kanji: '五杯', kana: 'ごはい', romaji: 'gohai', change: 'normal' },
      { n: 6, kanji: '六杯', kana: 'ろっぱい', romaji: 'roppai', change: 'sokuon', note: 'roku + hai → roppai' },
      { n: 7, kanji: '七杯', kana: 'ななはい', romaji: 'nanahai', change: 'normal' },
      { n: 8, kanji: '八杯', kana: 'はっぱい', romaji: 'happai', change: 'sokuon', note: 'hachi + hai → happai' },
      { n: 9, kanji: '九杯', kana: 'きゅうはい', romaji: 'kyuuhai', change: 'normal' },
      { n: 10, kanji: '十杯', kana: 'じゅっぱい', romaji: 'juppai', change: 'sokuon', note: 'juu + hai → juppai' },
    ],
  },
  {
    id: 'dai',
    suffix: '〜台',
    kanaSuffix: 'だい',
    title: 'Machines & Vehicles',
    usedFor: 'Cars, bicycles, laptops, phones, TVs, cameras',
    itemSymbol: '🚲',
    accent: 'blue',
    ruleSummary:
      'Completely regular from 1 to 10! Attach だい right after the standard number.',
    exampleSentence: {
      jp: '自転車を一台借りました。',
      kana: 'じてんしゃを いちだい かりました。',
      romaji: 'Jitensha o ichidai karimashita.',
      en: 'I rented one bicycle.',
    },
    quantities: [
      { n: 1, kanji: '一台', kana: 'いちだい', romaji: 'ichidai', change: 'normal' },
      { n: 2, kanji: '二台', kana: 'にだい', romaji: 'nidai', change: 'normal' },
      { n: 3, kanji: '三台', kana: 'さんだい', romaji: 'sandai', change: 'normal' },
      { n: 4, kanji: '四台', kana: 'よんだい', romaji: 'yondai', change: 'normal' },
      { n: 5, kanji: '五台', kana: 'ごだい', romaji: 'godai', change: 'normal' },
      { n: 6, kanji: '六台', kana: 'ろくだい', romaji: 'rokudai', change: 'normal' },
      { n: 7, kanji: '七台', kana: 'ななだい', romaji: 'nanadai', change: 'normal' },
      { n: 8, kanji: '八台', kana: 'はちだい', romaji: 'hachidai', change: 'normal' },
      { n: 9, kanji: '九台', kana: 'きゅうだい', romaji: 'kyuudai', change: 'normal' },
      { n: 10, kanji: '十台', kana: 'じゅうだい', romaji: 'juudai', change: 'normal' },
    ],
  },
  {
    id: 'satsu',
    suffix: '〜冊',
    kanaSuffix: 'さつ',
    title: 'Books & Notebooks',
    usedFor: 'Novels, manga, textbooks, magazines, notebooks',
    itemSymbol: '📚',
    accent: 'green',
    ruleSummary:
      'S-sound counter! Watch out for 1 (issatsu), 8 (hassatsu), and 10 (jussatsu) clipping with small っ.',
    exampleSentence: {
      jp: '本屋で漫画を一冊買いました。',
      kana: 'ほんやで まんがを いっさつ かいました。',
      romaji: 'Honya de manga o issatsu kaimashita.',
      en: 'I bought one manga at the bookstore.',
    },
    quantities: [
      { n: 1, kanji: '一冊', kana: 'いっさつ', romaji: 'issatsu', change: 'sokuon', note: 'ichi + satsu → issatsu' },
      { n: 2, kanji: '二冊', kana: 'にさつ', romaji: 'nisatsu', change: 'normal' },
      { n: 3, kanji: '三冊', kana: 'さんさつ', romaji: 'sansatsu', change: 'normal' },
      { n: 4, kanji: '四冊', kana: 'よんさつ', romaji: 'yonsatsu', change: 'normal' },
      { n: 5, kanji: '五冊', kana: 'ごさつ', romaji: 'gosatsu', change: 'normal' },
      { n: 6, kanji: '六冊', kana: 'ろくさつ', romaji: 'rokusatsu', change: 'normal' },
      { n: 7, kanji: '七冊', kana: 'ななさつ', romaji: 'nanasatsu', change: 'normal' },
      { n: 8, kanji: '八冊', kana: 'はっさつ', romaji: 'hassatsu', change: 'sokuon', note: 'hachi + satsu → hassatsu' },
      { n: 9, kanji: '九冊', kana: 'きゅうさつ', romaji: 'kyuusatsu', change: 'normal' },
      { n: 10, kanji: '十冊', kana: 'じゅっさつ', romaji: 'jussatsu', change: 'sokuon', note: 'juu + satsu → jussatsu' },
    ],
  },
];

export const COUNTER_DRILL_QUESTIONS: CounterDrillQuestion[] = [
  {
    id: 'cd-1',
    counterId: 'nin',
    quantity: 2,
    scene: 'Ramen Shop Entrance',
    prompt: 'The host asks "Nan-mei sama desu ka?" Tell them you are a party of 2 people.',
    itemLabel: '2 people',
    options: [
      { kanji: '二人', kana: 'ふたり', romaji: 'futari' },
      { kanji: '二人', kana: 'ににん', romaji: 'ninin' },
      { kanji: '二つ', kana: 'ふたつ', romaji: 'futatsu' },
      { kanji: '二枚', kana: 'にまい', romaji: 'nimai' },
    ],
    correctIndex: 0,
    explanation: '1 and 2 people use irregular native readings: ひとり (hitori) and ふたり (futari).',
  },
  {
    id: 'cd-2',
    counterId: 'hon',
    quantity: 3,
    scene: 'Convenience Store',
    prompt: 'You are buying 3 bottles of cold green tea. Which counter reading is correct?',
    itemLabel: '3 bottles',
    options: [
      { kanji: '三本', kana: 'さんほん', romaji: 'sanhon' },
      { kanji: '三本', kana: 'さんぼん', romaji: 'sanbon' },
      { kanji: '三本', kana: 'さんぽん', romaji: 'sanpon' },
      { kanji: '三杯', kana: 'さんばい', romaji: 'sanbai' },
    ],
    correctIndex: 1,
    explanation: 'Bottles use 〜本 (long cylindrical objects), and 3 triggers rendaku: さん + ほん → さんぼん (sanbon).',
  },
  {
    id: 'cd-3',
    counterId: 'hai',
    quantity: 1,
    scene: 'Tokyo Café',
    prompt: 'Order 1 cup of iced latte at the counter.',
    itemLabel: '1 cup of coffee',
    options: [
      { kanji: '一杯', kana: 'いちはい', romaji: 'ichihai' },
      { kanji: '一本', kana: 'いっぽん', romaji: 'ippon' },
      { kanji: '一杯', kana: 'いっぱい', romaji: 'ippai' },
      { kanji: '一つ', kana: 'いちつ', romaji: 'ichitsu' },
    ],
    correctIndex: 2,
    explanation: 'Cups and bowls use 〜杯. With 1, ichi + hai compresses to いっぱい (ippai).',
  },
  {
    id: 'cd-4',
    counterId: 'mai',
    quantity: 4,
    scene: 'Museum Ticket Booth',
    prompt: 'Ask for 4 museum admission tickets.',
    itemLabel: '4 flat tickets',
    options: [
      { kanji: '四本', kana: 'よんほん', romaji: 'yonhon' },
      { kanji: '四枚', kana: 'よんまい', romaji: 'yonmai' },
      { kanji: '四冊', kana: 'よんさつ', romaji: 'yonsatsu' },
      { kanji: '四人', kana: 'よにん', romaji: 'yonin' },
    ],
    correctIndex: 1,
    explanation: 'Tickets are flat thin items, so they take 〜枚 (よんまい, yonmai) with no sound change.',
  },
  {
    id: 'cd-5',
    counterId: 'hiki',
    quantity: 6,
    scene: 'Cat Café',
    prompt: 'You spot 6 cats napping near the window!',
    itemLabel: '6 cats',
    options: [
      { kanji: '六匹', kana: 'ろくひき', romaji: 'rokuhiki' },
      { kanji: '六匹', kana: 'ろっぴき', romaji: 'roppiki' },
      { kanji: '六匹', kana: 'ろくびき', romaji: 'rokubiki' },
      { kanji: '六つ', kana: 'むっつ', romaji: 'muttsu' },
    ],
    correctIndex: 1,
    explanation: 'Small animals take 〜匹, and 6 clips into sokuon + p: ろく + ひき → ろっぴき (roppiki).',
  },
  {
    id: 'cd-6',
    counterId: 'tsu',
    quantity: 3,
    scene: 'Bakery Counter',
    prompt: 'Point at the melonpan tray and order 3 pieces using the general counter.',
    itemLabel: '3 pastries',
    options: [
      { kanji: '三つ', kana: 'さんつ', romaji: 'santsu' },
      { kanji: '三つ', kana: 'みつ', romaji: 'mitsu' },
      { kanji: '三つ', kana: 'みっつ', romaji: 'mittsu' },
      { kanji: '三枚', kana: 'さんまい', romaji: 'sanmai' },
    ],
    correctIndex: 2,
    explanation: 'General objects use native 〜つ readings: 3 is みっつ (mittsu) with a small っ.',
  },
  {
    id: 'cd-7',
    counterId: 'satsu',
    quantity: 1,
    scene: 'Bookstore in Jimbocho',
    prompt: 'Tell your friend you bought 1 manga volume.',
    itemLabel: '1 book',
    options: [
      { kanji: '一冊', kana: 'いちさつ', romaji: 'ichisatsu' },
      { kanji: '一冊', kana: 'いっさつ', romaji: 'issatsu' },
      { kanji: '一枚', kana: 'いちまい', romaji: 'ichimai' },
      { kanji: '一台', kana: 'いちだい', romaji: 'ichidai' },
    ],
    correctIndex: 1,
    explanation: 'Books use 〜冊, and 1 contracts with small っ: いち + さつ → いっさつ (issatsu).',
  },
  {
    id: 'cd-8',
    counterId: 'nin',
    quantity: 4,
    scene: 'Izakaya Reservation',
    prompt: 'Book a table for 4 people tonight.',
    itemLabel: '4 people',
    options: [
      { kanji: '四人', kana: 'よんにん', romaji: 'yonnin' },
      { kanji: '四人', kana: 'しにん', romaji: 'shinin' },
      { kanji: '四人', kana: 'よにん', romaji: 'yonin' },
      { kanji: '四つ', kana: 'よっつ', romaji: 'yottsu' },
    ],
    correctIndex: 2,
    explanation: '4 people drops the "n" in yon to become よにん (yonin). Avoid "shinin" (sounds like a morbid word).',
  },
  {
    id: 'cd-9',
    counterId: 'hon',
    quantity: 1,
    scene: 'Rainy Day in Kyoto',
    prompt: 'Buy 1 clear umbrella at the station kiosk.',
    itemLabel: '1 umbrella',
    options: [
      { kanji: '一本', kana: 'いっぽん', romaji: 'ippon' },
      { kanji: '一本', kana: 'いちほん', romaji: 'ichihon' },
      { kanji: '一杯', kana: 'いっぱい', romaji: 'ippai' },
      { kanji: '一台', kana: 'いちだい', romaji: 'ichidai' },
    ],
    correctIndex: 0,
    explanation: 'Umbrellas are long cylindrical items (〜本): 1 umbrella is いっぽん (ippon).',
  },
  {
    id: 'cd-10',
    counterId: 'dai',
    quantity: 2,
    scene: 'Bike Rental Shop',
    prompt: 'Rent 2 bicycles for an afternoon ride around the park.',
    itemLabel: '2 bicycles',
    options: [
      { kanji: '二本', kana: 'にほん', romaji: 'nihon' },
      { kanji: '二枚', kana: 'にまい', romaji: 'nimai' },
      { kanji: '二台', kana: 'にだい', romaji: 'nidai' },
      { kanji: '二匹', kana: 'にひき', romaji: 'nihiki' },
    ],
    correctIndex: 2,
    explanation: 'Vehicles and machines always take 〜台: 2 bicycles is にだい (nidai).',
  },
];

export function getCounterGroupById(id: string): CounterGroup | undefined {
  return COUNTER_GROUPS.find((c) => c.id === id);
}

export function getCounterReading(counterId: string, quantity: number): CounterQuantityEntry | undefined {
  const group = getCounterGroupById(counterId);
  return group?.quantities.find((q) => q.n === quantity);
}
