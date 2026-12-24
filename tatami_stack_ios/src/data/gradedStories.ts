export interface StoryToken {
  text: string;
  reading?: string;
  romaji?: string;
  meaning?: string;
  role?: string;
}

export interface StorySentence {
  id: string;
  tokens: StoryToken[];
  fullJapanese: string;
  fullKana: string;
  english: string;
}

export interface StoryQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GradedStory {
  id: string;
  title: string;
  jpTitle: string;
  level: 'Level 0 · Kana' | 'Level 1 · Starter N5' | 'Level 2 · Everyday N5';
  symbol: string;
  accentHex: string;
  summary: string;
  sentences: StorySentence[];
  questions: StoryQuestion[];
}

export const GRADED_STORIES: GradedStory[] = [
  {
    id: 'morning-bakery',
    title: 'A Morning at the Bakery',
    jpTitle: 'あさの パンやさん',
    level: 'Level 0 · Kana',
    symbol: '朝',
    accentHex: '#FF3366',
    summary: 'Yuki visits her neighborhood bakery before school and buys warm melonpan.',
    sentences: [
      {
        id: 'mb-1',
        fullJapanese: 'あさ 七じ に おきました。',
        fullKana: 'あさ しちじ に おきました。',
        english: 'I woke up at seven in the morning.',
        tokens: [
          { text: 'あさ', romaji: 'asa', meaning: 'morning', role: 'Noun' },
          { text: '七じ', reading: 'しちじ', romaji: 'shichiji', meaning: "7 o'clock", role: 'Time' },
          { text: 'に', romaji: 'ni', meaning: 'at (time marker)', role: 'Particle' },
          { text: 'おきました', romaji: 'okimashita', meaning: 'woke up', role: 'Verb (past)' },
          { text: '。' },
        ],
      },
      {
        id: 'mb-2',
        fullJapanese: 'きょう は とても いい てんき です。',
        fullKana: 'きょう は とても いい てんき です。',
        english: 'Today the weather is very nice.',
        tokens: [
          { text: 'きょう', romaji: 'kyou', meaning: 'today', role: 'Noun' },
          { text: 'は', romaji: 'wa', meaning: 'topic marker', role: 'Particle' },
          { text: 'とても', romaji: 'totemo', meaning: 'very', role: 'Adverb' },
          { text: 'いい', romaji: 'ii', meaning: 'good / nice', role: 'い-Adj' },
          { text: 'てんき', romaji: 'tenki', meaning: 'weather', role: 'Noun' },
          { text: 'です', romaji: 'desu', meaning: 'is (polite)', role: 'Copula' },
          { text: '。' },
        ],
      },
      {
        id: 'mb-3',
        fullJapanese: 'えき の まえ の パンや に いきました。',
        fullKana: 'えき の まえ の パンや に いきました。',
        english: 'I went to the bakery in front of the station.',
        tokens: [
          { text: 'えき', romaji: 'eki', meaning: 'train station', role: 'Noun' },
          { text: 'の', romaji: 'no', meaning: 'of / connecting', role: 'Particle' },
          { text: 'まえ', romaji: 'mae', meaning: 'in front', role: 'Position' },
          { text: 'の', romaji: 'no', meaning: 'connecting', role: 'Particle' },
          { text: 'パンや', romaji: 'panya', meaning: 'bakery', role: 'Noun' },
          { text: 'に', romaji: 'ni', meaning: 'to (destination)', role: 'Particle' },
          { text: 'いきました', romaji: 'ikimashita', meaning: 'went', role: 'Verb (past)' },
          { text: '。' },
        ],
      },
      {
        id: 'mb-4',
        fullJapanese: 'あたたかい メロンパン を ふたつ かいました。',
        fullKana: 'あたたかい メロンパン を ふたつ かいました。',
        english: 'I bought two warm melonpan buns.',
        tokens: [
          { text: 'あたたかい', romaji: 'atatakai', meaning: 'warm', role: 'い-Adj' },
          { text: 'メロンパン', romaji: 'meronpan', meaning: 'melonpan sweet bun', role: 'Loanword' },
          { text: 'を', romaji: 'wo', meaning: 'object marker', role: 'Particle' },
          { text: 'ふたつ', romaji: 'futatsu', meaning: 'two (items)', role: 'Counter' },
          { text: 'かいました', romaji: 'kaimashita', meaning: 'bought', role: 'Verb (past)' },
          { text: '。' },
        ],
      },
      {
        id: 'mb-5',
        fullJapanese: 'おいしかった です！',
        fullKana: 'おいしかった です！',
        english: 'They were delicious!',
        tokens: [
          { text: 'おいしかった', romaji: 'oishikatta', meaning: 'was delicious', role: 'い-Adj (past)' },
          { text: 'です', romaji: 'desu', meaning: 'polite ending', role: 'Copula' },
          { text: '！' },
        ],
      },
    ],
    questions: [
      {
        id: 'mb-q1',
        prompt: 'Where was the bakery located?',
        options: ['Inside the park', 'In front of the station', 'Next to the school'],
        correctIndex: 1,
        explanation: 'えき の まえ の パンや means "the bakery in front of the station."',
      },
      {
        id: 'mb-q2',
        prompt: 'How many melonpan did she buy?',
        options: ['One (ひとつ)', 'Two (ふたつ)', 'Three (みっつ)'],
        correctIndex: 1,
        explanation: 'ふたつ means two general objects.',
      },
    ],
  },
  {
    id: 'cat-mochi',
    title: 'My Cat Mochi',
    jpTitle: 'わたしの ねこ モチ',
    level: 'Level 0 · Kana',
    symbol: '猫',
    accentHex: '#2CE09B',
    summary: 'Meet Mochi, a sleepy white cat who loves sunny windows and fish.',
    sentences: [
      {
        id: 'cm-1',
        fullJapanese: 'わたしの いえ に しろい ねこ が います。',
        fullKana: 'わたしの いえ に しろい ねこ が います。',
        english: 'There is a white cat at my house.',
        tokens: [
          { text: 'わたし', romaji: 'watashi', meaning: 'I / me', role: 'Pronoun' },
          { text: 'の', romaji: 'no', meaning: 'my (possessive)', role: 'Particle' },
          { text: 'いえ', romaji: 'ie', meaning: 'house / home', role: 'Noun' },
          { text: 'に', romaji: 'ni', meaning: 'at (location)', role: 'Particle' },
          { text: 'しろい', romaji: 'shiroi', meaning: 'white', role: 'い-Adj' },
          { text: 'ねこ', romaji: 'neko', meaning: 'cat', role: 'Noun' },
          { text: 'が', romaji: 'ga', meaning: 'subject marker', role: 'Particle' },
          { text: 'います', romaji: 'imasu', meaning: 'exists (living)', role: 'Verb' },
          { text: '。' },
        ],
      },
      {
        id: 'cm-2',
        fullJapanese: 'なまえ は モチ です。',
        fullKana: 'なまえ は モチ です。',
        english: 'Its name is Mochi.',
        tokens: [
          { text: 'なまえ', romaji: 'namae', meaning: 'name', role: 'Noun' },
          { text: 'は', romaji: 'wa', meaning: 'topic marker', role: 'Particle' },
          { text: 'モチ', romaji: 'mochi', meaning: 'Mochi (rice cake)', role: 'Name' },
          { text: 'です', romaji: 'desu', meaning: 'is', role: 'Copula' },
          { text: '。' },
        ],
      },
      {
        id: 'cm-3',
        fullJapanese: 'モチ は さかな が だいすき です。',
        fullKana: 'モチ は さかな が だいすき です。',
        english: 'Mochi loves fish.',
        tokens: [
          { text: 'モチ', romaji: 'mochi', meaning: 'Mochi', role: 'Name' },
          { text: 'は', romaji: 'wa', meaning: 'topic marker', role: 'Particle' },
          { text: 'さかな', romaji: 'sakana', meaning: 'fish', role: 'Noun' },
          { text: 'が', romaji: 'ga', meaning: 'object of liking', role: 'Particle' },
          { text: 'だいすき', romaji: 'daisuki', meaning: 'really love', role: 'な-Adj' },
          { text: 'です', romaji: 'desu', meaning: 'is', role: 'Copula' },
          { text: '。' },
        ],
      },
      {
        id: 'cm-4',
        fullJapanese: 'いつも まど の そば で ねて います。',
        fullKana: 'いつも まど の そば で ねて います。',
        english: 'It is always sleeping next to the window.',
        tokens: [
          { text: 'いつも', romaji: 'itsumo', meaning: 'always', role: 'Adverb' },
          { text: 'まど', romaji: 'mado', meaning: 'window', role: 'Noun' },
          { text: 'の', romaji: 'no', meaning: 'of', role: 'Particle' },
          { text: 'そば', romaji: 'soba', meaning: 'beside / near', role: 'Position' },
          { text: 'で', romaji: 'de', meaning: 'at (action place)', role: 'Particle' },
          { text: 'ねて います', romaji: 'nete imasu', meaning: 'is sleeping', role: '〜ている' },
          { text: '。' },
        ],
      },
    ],
    questions: [
      {
        id: 'cm-q1',
        prompt: 'What color is Mochi?',
        options: ['Black (くろい)', 'White (しろい)', 'Red (あかい)'],
        correctIndex: 1,
        explanation: 'しろい ねこ means "white cat."',
      },
      {
        id: 'cm-q2',
        prompt: 'Where does Mochi always sleep?',
        options: ['Next to the window', 'Under the table', 'In the kitchen'],
        correctIndex: 0,
        explanation: 'まど の そば で means "next to the window."',
      },
    ],
  },
  {
    id: 'shibuya-station',
    title: 'Meeting at Shibuya Station',
    jpTitle: '渋谷駅で 待ち合わせ',
    level: 'Level 1 · Starter N5',
    symbol: '駅',
    accentHex: '#6482FF',
    summary: 'Kenji takes the Yamanote train to meet his friend by the Hachiko exit.',
    sentences: [
      {
        id: 'ss-1',
        fullJapanese: '今日 友だち と 渋谷 へ 行きます。',
        fullKana: 'きょう ともだち と しぶや へ いきます。',
        english: 'Today I am going to Shibuya with my friend.',
        tokens: [
          { text: '今日', reading: 'きょう', romaji: 'kyou', meaning: 'today', role: 'Noun' },
          { text: '友だち', reading: 'ともだち', romaji: 'tomodachi', meaning: 'friend', role: 'Noun' },
          { text: 'と', romaji: 'to', meaning: 'with', role: 'Particle' },
          { text: '渋谷', reading: 'しぶや', romaji: 'shibuya', meaning: 'Shibuya (Tokyo)', role: 'Place' },
          { text: 'へ', romaji: 'e', meaning: 'toward / to', role: 'Particle' },
          { text: '行きます', reading: 'いきます', romaji: 'ikimasu', meaning: 'will go', role: 'Verb' },
          { text: '。' },
        ],
      },
      {
        id: 'ss-2',
        fullJapanese: '電車 で 二十分 かかります。',
        fullKana: 'でんしゃ で にじゅっぷん かかります。',
        english: 'It takes twenty minutes by train.',
        tokens: [
          { text: '電車', reading: 'でんしゃ', romaji: 'densha', meaning: 'train', role: 'Noun' },
          { text: 'で', romaji: 'de', meaning: 'by (transport)', role: 'Particle' },
          { text: '二十分', reading: 'にじゅっぷん', romaji: 'nijuppun', meaning: '20 minutes', role: 'Duration' },
          { text: 'かかります', romaji: 'kakarimasu', meaning: 'takes (time/money)', role: 'Verb' },
          { text: '。' },
        ],
      },
      {
        id: 'ss-3',
        fullJapanese: '駅 は 人 が とても おおい です。',
        fullKana: 'えき は ひと が とても おおい です。',
        english: 'There are a lot of people at the station.',
        tokens: [
          { text: '駅', reading: 'えき', romaji: 'eki', meaning: 'station', role: 'Noun' },
          { text: 'は', romaji: 'wa', meaning: 'topic marker', role: 'Particle' },
          { text: '人', reading: 'ひと', romaji: 'hito', meaning: 'people / person', role: 'Noun' },
          { text: 'が', romaji: 'ga', meaning: 'subject marker', role: 'Particle' },
          { text: 'とても', romaji: 'totemo', meaning: 'very', role: 'Adverb' },
          { text: 'おおい', romaji: 'ooi', meaning: 'many / crowded', role: 'い-Adj' },
          { text: 'です', romaji: 'desu', meaning: 'is', role: 'Copula' },
          { text: '。' },
        ],
      },
      {
        id: 'ss-4',
        fullJapanese: 'ハチ公口 の まえ で 会いました。',
        fullKana: 'ハチこうぐち の まえ で あいました。',
        english: 'We met in front of the Hachiko Exit.',
        tokens: [
          { text: 'ハチ公口', reading: 'ハチこうぐち', romaji: 'hachikouguchi', meaning: 'Hachiko Exit', role: 'Place' },
          { text: 'の', romaji: 'no', meaning: 'of', role: 'Particle' },
          { text: 'まえ', romaji: 'mae', meaning: 'in front', role: 'Position' },
          { text: 'で', romaji: 'de', meaning: 'at (action place)', role: 'Particle' },
          { text: '会いました', reading: 'あいました', romaji: 'aimashita', meaning: 'met', role: 'Verb (past)' },
          { text: '。' },
        ],
      },
    ],
    questions: [
      {
        id: 'ss-q1',
        prompt: 'How long did the train ride take?',
        options: ['10 minutes', '20 minutes', '30 minutes'],
        correctIndex: 1,
        explanation: '二十分 (にじゅっぷん) means 20 minutes.',
      },
      {
        id: 'ss-q2',
        prompt: 'How was Shibuya Station described?',
        options: ['Quiet and empty', 'Very crowded with people', 'Closed for rain'],
        correctIndex: 1,
        explanation: '人 が とても おおい means "there are very many people."',
      },
    ],
  },
  {
    id: 'ramen-night',
    title: 'Ramen Night',
    jpTitle: 'よるの ラーメン',
    level: 'Level 1 · Starter N5',
    symbol: '食',
    accentHex: '#E6B84C',
    summary: 'After a chilly evening walk, Haru orders soy-sauce ramen and gyoza.',
    sentences: [
      {
        id: 'rn-1',
        fullJapanese: '夜 少し さむく なりました。',
        fullKana: 'よる すこし さむく なりました。',
        english: 'At night, it became a little cold.',
        tokens: [
          { text: '夜', reading: 'よる', romaji: 'yoru', meaning: 'night / evening', role: 'Noun' },
          { text: '少し', reading: 'すこし', romaji: 'sukoshi', meaning: 'a little', role: 'Adverb' },
          { text: 'さむく', romaji: 'samuku', meaning: 'cold (adverbial)', role: 'い-Adj' },
          { text: 'なりました', romaji: 'narimashita', meaning: 'became', role: 'Verb (past)' },
          { text: '。' },
        ],
      },
      {
        id: 'rn-2',
        fullJapanese: 'あつい ラーメン が 食べたい です。',
        fullKana: 'あつい ラーメン が たべたい です。',
        english: 'I want to eat hot ramen.',
        tokens: [
          { text: 'あつい', romaji: 'atsui', meaning: 'hot', role: 'い-Adj' },
          { text: 'ラーメン', romaji: 'raamen', meaning: 'ramen noodles', role: 'Noun' },
          { text: 'が', romaji: 'ga', meaning: 'object of 〜たい', role: 'Particle' },
          { text: '食べたい', reading: 'たべたい', romaji: 'tabetai', meaning: 'want to eat', role: '〜たい' },
          { text: 'です', romaji: 'desu', meaning: 'polite ending', role: 'Copula' },
          { text: '。' },
        ],
      },
      {
        id: 'rn-3',
        fullJapanese: '小さい おみせ に 入りました。',
        fullKana: 'ちいさい おみせ に はいりました。',
        english: 'I entered a small shop.',
        tokens: [
          { text: '小さい', reading: 'ちいさい', romaji: 'chiisai', meaning: 'small', role: 'い-Adj' },
          { text: 'おみせ', romaji: 'omise', meaning: 'shop / restaurant', role: 'Noun' },
          { text: 'に', romaji: 'ni', meaning: 'into', role: 'Particle' },
          { text: '入りました', reading: 'はいりました', romaji: 'hairimashita', meaning: 'entered', role: 'Verb (past)' },
          { text: '。' },
        ],
      },
      {
        id: 'rn-4',
        fullJapanese: 'ラーメン と ぎょうざ を 食べました。九百円 でした。',
        fullKana: 'ラーメン と ぎょうざ を たべました。きゅうひゃくえん でした。',
        english: 'I ate ramen and gyoza. It was 900 yen.',
        tokens: [
          { text: 'ラーメン', romaji: 'raamen', meaning: 'ramen', role: 'Noun' },
          { text: 'と', romaji: 'to', meaning: 'and', role: 'Particle' },
          { text: 'ぎょうざ', romaji: 'gyouza', meaning: 'pan-fried dumplings', role: 'Noun' },
          { text: 'を', romaji: 'wo', meaning: 'object marker', role: 'Particle' },
          { text: '食べました', reading: 'たべました', romaji: 'tabemashita', meaning: 'ate', role: 'Verb (past)' },
          { text: '。' },
          { text: '九百円', reading: 'きゅうひゃくえん', romaji: 'kyuuhyakuen', meaning: '900 yen', role: 'Price' },
          { text: 'でした', romaji: 'deshita', meaning: 'was (polite)', role: 'Copula' },
          { text: '。' },
        ],
      },
    ],
    questions: [
      {
        id: 'rn-q1',
        prompt: 'Why did Haru want hot ramen?',
        options: ['It became a little cold at night', 'It was his birthday', 'The bakery was closed'],
        correctIndex: 0,
        explanation: '夜 少し さむく なりました means "it got a little cold at night."',
      },
      {
        id: 'rn-q2',
        prompt: 'How much was the meal?',
        options: ['500 yen', '900 yen', '1,200 yen'],
        correctIndex: 1,
        explanation: '九百円 (きゅうひゃくえん) is 900 yen.',
      },
    ],
  },
  {
    id: 'rainy-cafe',
    title: 'Rainy Sunday at the Café',
    jpTitle: '雨の日 の カフェ',
    level: 'Level 2 · Everyday N5',
    symbol: '雨',
    accentHex: '#0088B3',
    summary: 'When Sunday rain cancels park plans, Hana reads a Japanese book over green tea.',
    sentences: [
      {
        id: 'rc-1',
        fullJapanese: '日曜日 は 雨 でした から、こうえん に 行きません でした。',
        fullKana: 'にちようび は あめ でした から、こうえん に いきません でした。',
        english: 'Because it rained on Sunday, I did not go to the park.',
        tokens: [
          { text: '日曜日', reading: 'にちようび', romaji: 'nichiyoubi', meaning: 'Sunday', role: 'Day' },
          { text: 'は', romaji: 'wa', meaning: 'topic marker', role: 'Particle' },
          { text: '雨', reading: 'あめ', romaji: 'ame', meaning: 'rain', role: 'Noun' },
          { text: 'でした', romaji: 'deshita', meaning: 'was', role: 'Copula' },
          { text: 'から', romaji: 'kara', meaning: 'because', role: 'Conjunction' },
          { text: '、' },
          { text: 'こうえん', romaji: 'kouen', meaning: 'park', role: 'Noun' },
          { text: 'に', romaji: 'ni', meaning: 'to', role: 'Particle' },
          { text: '行きません でした', reading: 'いきません でした', romaji: 'ikimasen deshita', meaning: 'did not go', role: 'Verb (neg past)' },
          { text: '。' },
        ],
      },
      {
        id: 'rc-2',
        fullJapanese: 'しずかな カフェ で おちゃ を 飲みました。',
        fullKana: 'しずかな カフェ で おちゃ を のみました。',
        english: 'I drank green tea at a quiet café.',
        tokens: [
          { text: 'しずかな', romaji: 'shizukana', meaning: 'quiet', role: 'な-Adj' },
          { text: 'カフェ', romaji: 'kafe', meaning: 'café', role: 'Loanword' },
          { text: 'で', romaji: 'de', meaning: 'at (action place)', role: 'Particle' },
          { text: 'おちゃ', romaji: 'ocha', meaning: 'green tea', role: 'Noun' },
          { text: 'を', romaji: 'wo', meaning: 'object marker', role: 'Particle' },
          { text: '飲みました', reading: 'のみました', romaji: 'nomimashita', meaning: 'drank', role: 'Verb (past)' },
          { text: '。' },
        ],
      },
      {
        id: 'rc-3',
        fullJapanese: '日本語 の 本 を 一時間 ぐらい 読みました。',
        fullKana: 'にほんご の ほん を いちじかん ぐらい よみました。',
        english: 'I read a Japanese book for about one hour.',
        tokens: [
          { text: '日本語', reading: 'にほんご', romaji: 'nihongo', meaning: 'Japanese language', role: 'Noun' },
          { text: 'の', romaji: 'no', meaning: 'of / in', role: 'Particle' },
          { text: '本', reading: 'ほん', romaji: 'hon', meaning: 'book', role: 'Noun' },
          { text: 'を', romaji: 'wo', meaning: 'object marker', role: 'Particle' },
          { text: '一時間', reading: 'いちじかん', romaji: 'ichijikan', meaning: 'one hour', role: 'Duration' },
          { text: 'ぐらい', romaji: 'gurai', meaning: 'about / approximately', role: 'Suffix' },
          { text: '読みました', reading: 'よみました', romaji: 'yomimashita', meaning: 'read (past)', role: 'Verb (past)' },
          { text: '。' },
        ],
      },
      {
        id: 'rc-4',
        fullJapanese: 'とても たのしい 休み でした。',
        fullKana: 'とても たのしい やすみ でした。',
        english: 'It was a very enjoyable day off.',
        tokens: [
          { text: 'とても', romaji: 'totemo', meaning: 'very', role: 'Adverb' },
          { text: 'たのしい', romaji: 'tanoshii', meaning: 'fun / enjoyable', role: 'い-Adj' },
          { text: '休み', reading: 'やすみ', romaji: 'yasumi', meaning: 'day off / holiday', role: 'Noun' },
          { text: 'でした', romaji: 'deshita', meaning: 'was', role: 'Copula' },
          { text: '。' },
        ],
      },
    ],
    questions: [
      {
        id: 'rc-q1',
        prompt: 'Why did Hana skip the park?',
        options: ['She was tired', 'It rained on Sunday', 'The park was far'],
        correctIndex: 1,
        explanation: '雨 でした から means "because it was raining."',
      },
      {
        id: 'rc-q2',
        prompt: 'How long did she read at the café?',
        options: ['About 1 hour', 'About 3 hours', 'About 15 minutes'],
        correctIndex: 0,
        explanation: '一時間 ぐらい means "about one hour."',
      },
    ],
  },
  {
    id: 'kyoto-souvenirs',
    title: 'Souvenirs in Kyoto',
    jpTitle: '京都 の おみやげ',
    level: 'Level 2 · Everyday N5',
    symbol: '旅',
    accentHex: '#9C6BFF',
    summary: 'On a trip to Kyoto, Ren visits an old temple and picks matcha sweets for his family.',
    sentences: [
      {
        id: 'ks-1',
        fullJapanese: '先月 はじめて 京都 に 行きました。',
        fullKana: 'せんげつ はじめて きょうと に いきました。',
        english: 'Last month I went to Kyoto for the first time.',
        tokens: [
          { text: '先月', reading: 'せんげつ', romaji: 'sengetsu', meaning: 'last month', role: 'Time' },
          { text: 'はじめて', romaji: 'hajimete', meaning: 'for the first time', role: 'Adverb' },
          { text: '京都', reading: 'きょうと', romaji: 'kyouto', meaning: 'Kyoto', role: 'Place' },
          { text: 'に', romaji: 'ni', meaning: 'to', role: 'Particle' },
          { text: '行きました', reading: 'いきました', romaji: 'ikimashita', meaning: 'went', role: 'Verb (past)' },
          { text: '。' },
        ],
      },
      {
        id: 'ks-2',
        fullJapanese: '古い おてら を 見て、しゃしん を とりました。',
        fullKana: 'ふるい おてら を みて、しゃしん を とりました。',
        english: 'I saw an old temple and took photos.',
        tokens: [
          { text: '古い', reading: 'ふるい', romaji: 'furui', meaning: 'old (things)', role: 'い-Adj' },
          { text: 'おてら', romaji: 'otera', meaning: 'Buddhist temple', role: 'Noun' },
          { text: 'を', romaji: 'wo', meaning: 'object marker', role: 'Particle' },
          { text: '見て', reading: 'みて', romaji: 'mite', meaning: 'saw and...', role: 'て-form' },
          { text: '、' },
          { text: 'しゃしん', romaji: 'shashin', meaning: 'photo', role: 'Noun' },
          { text: 'を', romaji: 'wo', meaning: 'object marker', role: 'Particle' },
          { text: 'とりました', romaji: 'torimashita', meaning: 'took (a photo)', role: 'Verb (past)' },
          { text: '。' },
        ],
      },
      {
        id: 'ks-3',
        fullJapanese: 'かぞく に まっちゃ の おかし を 買いました。',
        fullKana: 'かぞく に まっちゃ の おかし を かいました。',
        english: 'I bought matcha sweets for my family.',
        tokens: [
          { text: 'かぞく', romaji: 'kazoku', meaning: 'family', role: 'Noun' },
          { text: 'に', romaji: 'ni', meaning: 'for / to', role: 'Particle' },
          { text: 'まっちゃ', romaji: 'maccha', meaning: 'matcha green tea', role: 'Noun' },
          { text: 'の', romaji: 'no', meaning: 'of / flavored', role: 'Particle' },
          { text: 'おかし', romaji: 'okashi', meaning: 'sweets / snacks', role: 'Noun' },
          { text: 'を', romaji: 'wo', meaning: 'object marker', role: 'Particle' },
          { text: '買いました', reading: 'かいました', romaji: 'kaimashita', meaning: 'bought', role: 'Verb (past)' },
          { text: '。' },
        ],
      },
      {
        id: 'ks-4',
        fullJapanese: 'また 来年 も 行きたい です。',
        fullKana: 'また らいねん も いきたい です。',
        english: 'I want to go again next year too.',
        tokens: [
          { text: 'また', romaji: 'mata', meaning: 'again', role: 'Adverb' },
          { text: '来年', reading: 'らいねん', romaji: 'rainen', meaning: 'next year', role: 'Time' },
          { text: 'も', romaji: 'mo', meaning: 'also / too', role: 'Particle' },
          { text: '行きたい', reading: 'いきたい', romaji: 'ikitai', meaning: 'want to go', role: '〜たい' },
          { text: 'です', romaji: 'desu', meaning: 'polite ending', role: 'Copula' },
          { text: '。' },
        ],
      },
    ],
    questions: [
      {
        id: 'ks-q1',
        prompt: 'What souvenirs did Ren buy for his family?',
        options: ['Matcha sweets', 'A wooden umbrella', 'Postcards'],
        correctIndex: 0,
        explanation: 'まっちゃ の おかし means "matcha sweets."',
      },
      {
        id: 'ks-q2',
        prompt: 'When does Ren want to visit Kyoto again?',
        options: ['Next week', 'Next month', 'Next year'],
        correctIndex: 2,
        explanation: '来年 (らいねん) means "next year."',
      },
    ],
  },
];
