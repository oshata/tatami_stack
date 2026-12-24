export type SentenceCategory = 'daily' | 'travel' | 'time' | 'descriptions';

export type TileRole =
  | 'topic'
  | 'particle'
  | 'object'
  | 'place'
  | 'time'
  | 'verb'
  | 'adj';

export interface SentenceTile {
  id: string;
  jp: string;
  kana: string;
  romaji: string;
  role: TileRole;
}

export interface SentencePuzzle {
  id: string;
  category: SentenceCategory;
  english: string;
  patternHint: string;
  naturalJp: string;
  tiles: SentenceTile[];
  distractors: SentenceTile[];
}

export const SENTENCE_CATEGORY_META: Record<
  SentenceCategory,
  { label: string; description: string }
> = {
  daily: { label: 'Daily Life', description: 'Basic Topic は + Object を + Verb order' },
  travel: { label: 'Travel & Food', description: 'Ordering, destinations (へ/に), and transport (で)' },
  time: { label: 'Time & Plans', description: 'Placing time words naturally at the start' },
  descriptions: { label: 'Descriptions', description: 'Linking adjectives, locations, and preferences' },
};

export const SENTENCE_PUZZLES: SentencePuzzle[] = [
  {
    id: 'sb-1',
    category: 'daily',
    english: 'I drink coffee.',
    patternHint: '[Topic] は [Object] を [Verb]',
    naturalJp: 'わたしはコーヒーを飲みます。',
    tiles: [
      { id: 't1', jp: 'わたし', kana: 'わたし', romaji: 'watashi', role: 'topic' },
      { id: 't2', jp: 'は', kana: 'は', romaji: 'wa', role: 'particle' },
      { id: 't3', jp: 'コーヒー', kana: 'コーヒー', romaji: 'kōhī', role: 'object' },
      { id: 't4', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
      { id: 't5', jp: '飲みます', kana: 'のみます', romaji: 'nomimasu', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'で', kana: 'で', romaji: 'de', role: 'particle' },
    ],
  },
  {
    id: 'sb-2',
    category: 'daily',
    english: 'I study Japanese every day.',
    patternHint: '[Time] [Object] を [Verb]',
    naturalJp: '毎日日本語を勉強します。',
    tiles: [
      { id: 't1', jp: '毎日', kana: 'まいにち', romaji: 'mainichi', role: 'time' },
      { id: 't2', jp: '日本語', kana: 'にほんご', romaji: 'nihongo', role: 'object' },
      { id: 't3', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
      { id: 't4', jp: '勉強します', kana: 'べんきょうします', romaji: 'benkyō shimasu', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'に', kana: 'に', romaji: 'ni', role: 'particle' },
    ],
  },
  {
    id: 'sb-3',
    category: 'daily',
    english: 'I read a book at the library.',
    patternHint: '[Place] で [Object] を [Verb]',
    naturalJp: '図書館で本を読みます。',
    tiles: [
      { id: 't1', jp: '図書館', kana: 'としょかん', romaji: 'toshokan', role: 'place' },
      { id: 't2', jp: 'で', kana: 'で', romaji: 'de', role: 'particle' },
      { id: 't3', jp: '本', kana: 'ほん', romaji: 'hon', role: 'object' },
      { id: 't4', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
      { id: 't5', jp: '読みます', kana: 'よみます', romaji: 'yomimasu', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'へ', kana: 'へ', romaji: 'e', role: 'particle' },
    ],
  },
  {
    id: 'sb-4',
    category: 'daily',
    english: 'I listen to music.',
    patternHint: '[Object] を [Verb]',
    naturalJp: '音楽を聞きます。',
    tiles: [
      { id: 't1', jp: '音楽', kana: 'おんがく', romaji: 'ongaku', role: 'object' },
      { id: 't2', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
      { id: 't3', jp: '聞きます', kana: 'ききます', romaji: 'kikimasu', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'が', kana: 'が', romaji: 'ga', role: 'particle' },
    ],
  },
  {
    id: 'sb-5',
    category: 'daily',
    english: 'I watch a movie with a friend.',
    patternHint: '[Person] と [Object] を [Verb]',
    naturalJp: '友だちと映画を見ます。',
    tiles: [
      { id: 't1', jp: '友だち', kana: 'ともだち', romaji: 'tomodachi', role: 'topic' },
      { id: 't2', jp: 'と', kana: 'と', romaji: 'to', role: 'particle' },
      { id: 't3', jp: '映画', kana: 'えいが', romaji: 'eiga', role: 'object' },
      { id: 't4', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
      { id: 't5', jp: '見ます', kana: 'みます', romaji: 'mimasu', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'に', kana: 'に', romaji: 'ni', role: 'particle' },
    ],
  },
  {
    id: 'sb-6',
    category: 'travel',
    english: 'I go to Tokyo by train.',
    patternHint: '[Transport] で [Destination] へ [Verb]',
    naturalJp: '電車で東京へ行きます。',
    tiles: [
      { id: 't1', jp: '電車', kana: 'でんしゃ', romaji: 'densha', role: 'object' },
      { id: 't2', jp: 'で', kana: 'で', romaji: 'de', role: 'particle' },
      { id: 't3', jp: '東京', kana: 'とうきょう', romaji: 'Tōkyō', role: 'place' },
      { id: 't4', jp: 'へ', kana: 'へ', romaji: 'e', role: 'particle' },
      { id: 't5', jp: '行きます', kana: 'いきます', romaji: 'ikimasu', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
    ],
  },
  {
    id: 'sb-7',
    category: 'travel',
    english: 'Please give me two ramens.',
    patternHint: '[Item] を [Counter] [ください]',
    naturalJp: 'ラーメンを二つください。',
    tiles: [
      { id: 't1', jp: 'ラーメン', kana: 'ラーメン', romaji: 'rāmen', role: 'object' },
      { id: 't2', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
      { id: 't3', jp: '二つ', kana: 'ふたつ', romaji: 'futatsu', role: 'adj' },
      { id: 't4', jp: 'ください', kana: 'ください', romaji: 'kudasai', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'は', kana: 'は', romaji: 'wa', role: 'particle' },
    ],
  },
  {
    id: 'sb-8',
    category: 'travel',
    english: 'Where is the station?',
    patternHint: '[Place] は [Question] です か',
    naturalJp: '駅はどこですか？',
    tiles: [
      { id: 't1', jp: '駅', kana: 'えき', romaji: 'eki', role: 'place' },
      { id: 't2', jp: 'は', kana: 'は', romaji: 'wa', role: 'particle' },
      { id: 't3', jp: 'どこ', kana: 'どこ', romaji: 'doko', role: 'adj' },
      { id: 't4', jp: 'ですか', kana: 'ですか', romaji: 'desu ka', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
    ],
  },
  {
    id: 'sb-9',
    category: 'travel',
    english: 'I buy souvenirs in Kyoto.',
    patternHint: '[Place] で [Object] を [Verb]',
    naturalJp: '京都でお土産を買います。',
    tiles: [
      { id: 't1', jp: '京都', kana: 'きょうと', romaji: 'Kyōto', role: 'place' },
      { id: 't2', jp: 'で', kana: 'で', romaji: 'de', role: 'particle' },
      { id: 't3', jp: 'お土産', kana: 'おみやげ', romaji: 'omiyage', role: 'object' },
      { id: 't4', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
      { id: 't5', jp: '買います', kana: 'かいます', romaji: 'kaimasu', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'へ', kana: 'へ', romaji: 'e', role: 'particle' },
    ],
  },
  {
    id: 'sb-10',
    category: 'travel',
    english: 'I eat sushi at a restaurant.',
    patternHint: '[Place] で [Food] を [Verb]',
    naturalJp: 'レストランでお寿司を食べます。',
    tiles: [
      { id: 't1', jp: 'レストラン', kana: 'レストラン', romaji: 'resutoran', role: 'place' },
      { id: 't2', jp: 'で', kana: 'で', romaji: 'de', role: 'particle' },
      { id: 't3', jp: 'お寿司', kana: 'おすし', romaji: 'osushi', role: 'object' },
      { id: 't4', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
      { id: 't5', jp: '食べます', kana: 'たべます', romaji: 'tabemasu', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'に', kana: 'に', romaji: 'ni', role: 'particle' },
    ],
  },
  {
    id: 'sb-11',
    category: 'time',
    english: 'I wake up at 7 o’clock.',
    patternHint: '[Clock Time] に [Verb]',
    naturalJp: '七時に起きます。',
    tiles: [
      { id: 't1', jp: '七時', kana: 'しちじ', romaji: 'shichiji', role: 'time' },
      { id: 't2', jp: 'に', kana: 'に', romaji: 'ni', role: 'particle' },
      { id: 't3', jp: '起きます', kana: 'おきます', romaji: 'okimasu', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'で', kana: 'で', romaji: 'de', role: 'particle' },
    ],
  },
  {
    id: 'sb-12',
    category: 'time',
    english: 'Tomorrow I will go to school.',
    patternHint: '[Relative Time] [Destination] に [Verb]',
    naturalJp: 'あした学校に行きます。',
    tiles: [
      { id: 't1', jp: 'あした', kana: 'あした', romaji: 'ashita', role: 'time' },
      { id: 't2', jp: '学校', kana: 'がっこう', romaji: 'gakkō', role: 'place' },
      { id: 't3', jp: 'に', kana: 'に', romaji: 'ni', role: 'particle' },
      { id: 't4', jp: '行きます', kana: 'いきます', romaji: 'ikimasu', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
    ],
  },
  {
    id: 'sb-13',
    category: 'time',
    english: 'I return home at 6 o’clock.',
    patternHint: '[Time] に [Place] へ [Verb]',
    naturalJp: '六時に家へ帰ります。',
    tiles: [
      { id: 't1', jp: '六時', kana: 'ろくじ', romaji: 'rokuji', role: 'time' },
      { id: 't2', jp: 'に', kana: 'に', romaji: 'ni', role: 'particle' },
      { id: 't3', jp: '家', kana: 'いえ', romaji: 'ie', role: 'place' },
      { id: 't4', jp: 'へ', kana: 'へ', romaji: 'e', role: 'particle' },
      { id: 't5', jp: '帰ります', kana: 'かえります', romaji: 'kaerimasu', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'で', kana: 'で', romaji: 'de', role: 'particle' },
    ],
  },
  {
    id: 'sb-14',
    category: 'time',
    english: 'I worked yesterday.',
    patternHint: '[Time] [Verb (Past)]',
    naturalJp: 'きのう働きました。',
    tiles: [
      { id: 't1', jp: 'きのう', kana: 'きのう', romaji: 'kinō', role: 'time' },
      { id: 't2', jp: '働きました', kana: 'はたらきました', romaji: 'hatarakimashita', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'に', kana: 'に', romaji: 'ni', role: 'particle' },
      { id: 'd2', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
    ],
  },
  {
    id: 'sb-15',
    category: 'time',
    english: 'On Sunday I rest at home.',
    patternHint: '[Day] に [Place] で [Verb]',
    naturalJp: '日曜日に家で休みます。',
    tiles: [
      { id: 't1', jp: '日曜日', kana: 'にちようび', romaji: 'nichiyōbi', role: 'time' },
      { id: 't2', jp: 'に', kana: 'に', romaji: 'ni', role: 'particle' },
      { id: 't3', jp: '家', kana: 'いえ', romaji: 'ie', role: 'place' },
      { id: 't4', jp: 'で', kana: 'で', romaji: 'de', role: 'particle' },
      { id: 't5', jp: '休みます', kana: 'やすみます', romaji: 'yasumimasu', role: 'verb' },
    ],
    distractors: [
      { id: 'd1', jp: 'へ', kana: 'へ', romaji: 'e', role: 'particle' },
    ],
  },
  {
    id: 'sb-16',
    category: 'descriptions',
    english: 'Japanese food is delicious.',
    patternHint: '[Topic] は [い-Adj] です',
    naturalJp: '日本の料理はおいしいです。',
    tiles: [
      { id: 't1', jp: '日本', kana: 'にほん', romaji: 'Nihon', role: 'topic' },
      { id: 't2', jp: 'の', kana: 'の', romaji: 'no', role: 'particle' },
      { id: 't3', jp: '料理', kana: 'りょうり', romaji: 'ryōri', role: 'topic' },
      { id: 't4', jp: 'は', kana: 'は', romaji: 'wa', role: 'particle' },
      { id: 't5', jp: 'おいしいです', kana: 'おいしいです', romaji: 'oishii desu', role: 'adj' },
    ],
    distractors: [
      { id: 'd1', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
    ],
  },
  {
    id: 'sb-17',
    category: 'descriptions',
    english: 'I like cats.',
    patternHint: '[Topic] は [Target] が [好きです]',
    naturalJp: 'わたしは猫が好きです。',
    tiles: [
      { id: 't1', jp: 'わたし', kana: 'わたし', romaji: 'watashi', role: 'topic' },
      { id: 't2', jp: 'は', kana: 'は', romaji: 'wa', role: 'particle' },
      { id: 't3', jp: '猫', kana: 'ねこ', romaji: 'neko', role: 'object' },
      { id: 't4', jp: 'が', kana: 'が', romaji: 'ga', role: 'particle' },
      { id: 't5', jp: '好きです', kana: 'すきです', romaji: 'suki desu', role: 'adj' },
    ],
    distractors: [
      { id: 'd1', jp: 'を', kana: 'を', romaji: 'wo', role: 'particle' },
    ],
  },
  {
    id: 'sb-18',
    category: 'descriptions',
    english: 'This park is quiet.',
    patternHint: '[Topic] は [な-Adj] です',
    naturalJp: 'この公園は静かです。',
    tiles: [
      { id: 't1', jp: 'この', kana: 'この', romaji: 'kono', role: 'adj' },
      { id: 't2', jp: '公園', kana: 'こうえん', romaji: 'kōen', role: 'place' },
      { id: 't3', jp: 'は', kana: 'は', romaji: 'wa', role: 'particle' },
      { id: 't4', jp: '静かです', kana: 'しずかです', romaji: 'shizuka desu', role: 'adj' },
    ],
    distractors: [
      { id: 'd1', jp: 'に', kana: 'に', romaji: 'ni', role: 'particle' },
    ],
  },
  {
    id: 'sb-19',
    category: 'descriptions',
    english: 'Today’s weather is good.',
    patternHint: '[Time] の [Subject] は [Adj] です',
    naturalJp: '今日の天気はいいです。',
    tiles: [
      { id: 't1', jp: '今日', kana: 'きょう', romaji: 'kyō', role: 'time' },
      { id: 't2', jp: 'の', kana: 'の', romaji: 'no', role: 'particle' },
      { id: 't3', jp: '天気', kana: 'てんき', romaji: 'tenki', role: 'topic' },
      { id: 't4', jp: 'は', kana: 'は', romaji: 'wa', role: 'particle' },
      { id: 't5', jp: 'いいです', kana: 'いいです', romaji: 'ii desu', role: 'adj' },
    ],
    distractors: [
      { id: 'd1', jp: 'で', kana: 'で', romaji: 'de', role: 'particle' },
    ],
  },
  {
    id: 'sb-20',
    category: 'descriptions',
    english: 'This book is interesting.',
    patternHint: '[Demo] [Noun] は [い-Adj] です',
    naturalJp: 'この本はおもしろいです。',
    tiles: [
      { id: 't1', jp: 'この', kana: 'この', romaji: 'kono', role: 'adj' },
      { id: 't2', jp: '本', kana: 'ほん', romaji: 'hon', role: 'object' },
      { id: 't3', jp: 'は', kana: 'は', romaji: 'wa', role: 'particle' },
      { id: 't4', jp: 'おもしろいです', kana: 'おもしろいです', romaji: 'omoshiroi desu', role: 'adj' },
    ],
    distractors: [
      { id: 'd1', jp: 'が', kana: 'が', romaji: 'ga', role: 'particle' },
    ],
  },
];

export function shuffleSentenceTiles(
  puzzle: SentencePuzzle,
  includeDistractors: boolean,
  rng: () => number = Math.random
): SentenceTile[] {
  const pool = includeDistractors
    ? [...puzzle.tiles, ...puzzle.distractors]
    : [...puzzle.tiles];

  const result = [...pool];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  // Ensure tiles are not already in exact solved order when length >= 2
  const isSolvedOrder =
    !includeDistractors &&
    result.length >= 2 &&
    result.every((tile, idx) => tile.id === puzzle.tiles[idx].id);

  if (isSolvedOrder) {
    [result[0], result[1]] = [result[1], result[0]];
  }

  return result;
}

export function checkSentenceAnswer(
  puzzle: SentencePuzzle,
  placedIds: string[]
): { isCorrect: boolean; mismatchedIndices: number[] } {
  const mismatchedIndices: number[] = [];
  const maxLen = Math.max(puzzle.tiles.length, placedIds.length);
  for (let i = 0; i < maxLen; i++) {
    if (placedIds[i] !== puzzle.tiles[i]?.id) {
      mismatchedIndices.push(i);
    }
  }
  return {
    isCorrect:
      placedIds.length === puzzle.tiles.length && mismatchedIndices.length === 0,
    mismatchedIndices,
  };
}
