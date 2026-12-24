export interface ParticleExample {
  japanese: string;
  romaji: string;
  english: string;
}

export interface ParticleCard {
  id: string;
  symbol: string;
  romaji: string;
  pronunciationNote?: string;
  category: 'particle' | 'phrase';
  role: string;
  pattern: string;
  tip: string;
  examples: ParticleExample[];
}

export interface ParticleQuizItem {
  id: string;
  beforeBlank: string;
  afterBlank: string;
  fullSentence: string;
  romaji: string;
  english: string;
  correctAnswer: string;
  options: string[];
  explanation: string;
}

export const PARTICLE_CARDS: ParticleCard[] = [
  {
    id: 'p-wa',
    symbol: 'は',
    romaji: 'wa',
    pronunciationNote: 'Written は (ha), pronounced "wa" as a particle',
    category: 'particle',
    role: 'Topic marker ("As for...")',
    pattern: '[Topic] は [Comment]',
    tip: 'Sets the stage for what you are talking about. Think "As for X..."',
    examples: [
      {
        japanese: '私は学生です。',
        romaji: 'watashi wa gakusei desu.',
        english: 'I am a student.',
      },
      {
        japanese: '今日は暑いです。',
        romaji: 'kyou wa atsui desu.',
        english: 'Today is hot.',
      },
    ],
  },
  {
    id: 'p-ga',
    symbol: 'が',
    romaji: 'ga',
    category: 'particle',
    role: 'Subject identifier & spotlight',
    pattern: '[Subject] が [Verb / Adjective]',
    tip: 'Spotlights *who* or *what* does something, and pairs with likes (好き) or existence (ある/いる).',
    examples: [
      {
        japanese: 'ねこが好きです。',
        romaji: 'neko ga suki desu.',
        english: 'I like cats.',
      },
      {
        japanese: '雨が降ります。',
        romaji: 'ame ga furimasu.',
        english: 'It rains. (Rain falls.)',
      },
    ],
  },
  {
    id: 'p-o',
    symbol: 'を',
    romaji: 'o',
    pronunciationNote: 'Written を (wo), pronounced "o"',
    category: 'particle',
    role: 'Direct object marker',
    pattern: '[Object] を [Action Verb]',
    tip: 'Marks the noun receiving the action of a verb (eat, drink, read, watch).',
    examples: [
      {
        japanese: '水を飲みます。',
        romaji: 'mizu o nomimasu.',
        english: 'I drink water.',
      },
      {
        japanese: '本を読みます。',
        romaji: 'hon o yomimasu.',
        english: 'I read a book.',
      },
    ],
  },
  {
    id: 'p-ni',
    symbol: 'に',
    romaji: 'ni',
    category: 'particle',
    role: 'Time point, destination, or target ("at / to / in")',
    pattern: '[Time / Place / Person] に [Verb]',
    tip: 'Pinpoints a specific time (7時に), a target destination, or where something exists.',
    examples: [
      {
        japanese: '七時に起きます。',
        romaji: 'shichiji ni okimasu.',
        english: 'I wake up at 7 o’clock.',
      },
      {
        japanese: '友達に会います。',
        romaji: 'tomodachi ni aimasu.',
        english: 'I meet my friend.',
      },
    ],
  },
  {
    id: 'p-de',
    symbol: 'で',
    romaji: 'de',
    category: 'particle',
    role: 'Location of action or means ("at / by / with")',
    pattern: '[Place / Tool / Vehicle] で [Action]',
    tip: 'Marks *where* an action happens (学校で勉強します) or *how* you do it (電車で行きます).',
    examples: [
      {
        japanese: 'カフェでコーヒーを飲みます。',
        romaji: 'kafe de koohii o nomimasu.',
        english: 'I drink coffee at a cafe.',
      },
      {
        japanese: '電車で行きます。',
        romaji: 'densha de ikimasu.',
        english: 'I go by train.',
      },
    ],
  },
  {
    id: 'p-e',
    symbol: 'へ',
    romaji: 'e',
    pronunciationNote: 'Written へ (he), pronounced "e" as a particle',
    category: 'particle',
    role: 'Direction toward ("toward / to")',
    pattern: '[Place] へ 行きます / 来ます / 帰ります',
    tip: 'Points like an arrow toward a destination with movement verbs (go, come, return).',
    examples: [
      {
        japanese: '日本へ行きます。',
        romaji: 'nihon e ikimasu.',
        english: 'I am going to Japan.',
      },
      {
        japanese: '家へ帰ります。',
        romaji: 'ie e kaerimasu.',
        english: 'I return home.',
      },
    ],
  },
  {
    id: 'p-no',
    symbol: 'の',
    romaji: 'no',
    category: 'particle',
    role: 'Possession & noun connector ("’s / of")',
    pattern: '[Owner / Category] の [Noun]',
    tip: 'Glues two nouns together: 私の本 (my book), 日本語の先生 (Japanese teacher).',
    examples: [
      {
        japanese: 'これは私の本です。',
        romaji: 'kore wa watashi no hon desu.',
        english: 'This is my book.',
      },
      {
        japanese: '日本の食べ物です。',
        romaji: 'nihon no tabemono desu.',
        english: 'It is Japanese food.',
      },
    ],
  },
  {
    id: 'p-to',
    symbol: 'と',
    romaji: 'to',
    category: 'particle',
    role: 'Exhaustive "and" / "together with"',
    pattern: '[A] と [B] · [Person] と [Action]',
    tip: 'Joins nouns in a complete list (A and B) or shows who you do an activity with.',
    examples: [
      {
        japanese: 'すしとラーメンが好きです。',
        romaji: 'sushi to raamen ga suki desu.',
        english: 'I like sushi and ramen.',
      },
      {
        japanese: '友達と話します。',
        romaji: 'tomodachi to hanashimasu.',
        english: 'I talk with my friend.',
      },
    ],
  },
  {
    id: 'p-mo',
    symbol: 'も',
    romaji: 'mo',
    category: 'particle',
    role: 'Inclusive ("also / too")',
    pattern: '[Noun] も [Comment]',
    tip: 'Replaces は or が when adding "also / too" to a statement.',
    examples: [
      {
        japanese: '私も行きます。',
        romaji: 'watashi mo ikimasu.',
        english: 'I will go too.',
      },
      {
        japanese: 'これもおいしいです。',
        romaji: 'kore mo oishii desu.',
        english: 'This is delicious too.',
      },
    ],
  },
  {
    id: 'p-ka',
    symbol: 'か',
    romaji: 'ka',
    category: 'particle',
    role: 'Question marker ("?")',
    pattern: '[Polite Sentence] か。',
    tip: 'Add か to the end of a polite sentence to turn it into a question—no word-order swap needed!',
    examples: [
      {
        japanese: 'お元気ですか。',
        romaji: 'ogenki desu ka.',
        english: 'How are you?',
      },
      {
        japanese: '今、何時ですか。',
        romaji: 'ima, nanji desu ka.',
        english: 'What time is it now?',
      },
    ],
  },

  // Everyday Phrases & Glue Words (6)
  {
    id: 'g-desu',
    symbol: 'です',
    romaji: 'desu',
    category: 'phrase',
    role: 'Polite copula ("is / am / are")',
    pattern: '[Noun / Adjective] です',
    tip: 'Ends polite sentences cleanly. Often pronounced softly like "dess".',
    examples: [
      {
        japanese: 'さくらです。',
        romaji: 'sakura desu.',
        english: 'It is a cherry blossom.',
      },
      {
        japanese: 'これは新しいカメラです。',
        romaji: 'kore wa atarashii kamera desu.',
        english: 'This is a new camera.',
      },
    ],
  },
  {
    id: 'g-masu',
    symbol: 'ます',
    romaji: 'masu',
    category: 'phrase',
    role: 'Polite verb ending (present / future)',
    pattern: '[Verb stem] + ます',
    tip: 'Turns any action verb into polite everyday Japanese (食べます, 見ます, 行きます).',
    examples: [
      {
        japanese: '毎日日本語を話します。',
        romaji: 'mainichi nihongo o hanashimasu.',
        english: 'I speak Japanese every day.',
      },
      {
        japanese: 'あした映画を見ます。',
        romaji: 'ashita eiga o mimasu.',
        english: 'I will watch a movie tomorrow.',
      },
    ],
  },
  {
    id: 'g-kudasai',
    symbol: 'ください',
    romaji: 'kudasai',
    category: 'phrase',
    role: 'Polite request ("please give / please do")',
    pattern: '[Noun] を ください',
    tip: 'Essential for cafes, restaurants, and polite requests.',
    examples: [
      {
        japanese: 'コーヒーをください。',
        romaji: 'koohii o kudasai.',
        english: 'Coffee, please.',
      },
      {
        japanese: 'もう一度お願いします。',
        romaji: 'mou ichido onegaishimasu.',
        english: 'One more time, please.',
      },
    ],
  },
  {
    id: 'g-kara',
    symbol: 'から',
    romaji: 'kara',
    category: 'phrase',
    role: 'Starting point or reason ("from / because")',
    pattern: '[Start Time / Place] から',
    tip: 'Means "from" after times/places, and "because" after a clause.',
    examples: [
      {
        japanese: '九時から始めます。',
        romaji: 'kuji kara hajimemasu.',
        english: 'We start from 9 o’clock.',
      },
      {
        japanese: '東京から来ました。',
        romaji: 'toukyou kara kimashita.',
        english: 'I came from Tokyo.',
      },
    ],
  },
  {
    id: 'g-made',
    symbol: 'まで',
    romaji: 'made',
    category: 'phrase',
    role: 'Ending point ("until / up to")',
    pattern: '[Start] から [End] まで',
    tip: 'Pairs naturally with から to mark a span of time or distance.',
    examples: [
      {
        japanese: '五時まで働きます。',
        romaji: 'goji made hatarakimasu.',
        english: 'I work until 5 o’clock.',
      },
      {
        japanese: '駅まで歩きます。',
        romaji: 'eki made arukimasu.',
        english: 'I walk up to the station.',
      },
    ],
  },
  {
    id: 'g-neyo',
    symbol: 'ね / よ',
    romaji: 'ne / yo',
    category: 'phrase',
    role: 'Conversation tone ("isn’t it?" / "you know!")',
    pattern: '[Sentence] ね / よ',
    tip: 'ね invites warm agreement ("right?"); よ shares new info or reassurance ("you know!").',
    examples: [
      {
        japanese: 'いい天気ですね。',
        romaji: 'ii tenki desu ne.',
        english: 'Nice weather, isn’t it?',
      },
      {
        japanese: 'このラーメンはおいしいですよ。',
        romaji: 'kono raamen wa oishii desu yo.',
        english: 'This ramen is delicious, you know!',
      },
    ],
  },
];

export const PARTICLE_QUIZ_ITEMS: ParticleQuizItem[] = [
  {
    id: 'pq-1',
    beforeBlank: '私',
    afterBlank: '学生です。',
    fullSentence: '私は学生です。',
    romaji: 'watashi wa gakusei desu.',
    english: 'I am a student.',
    correctAnswer: 'は',
    options: ['は', 'を', 'で', 'へ'],
    explanation: 'は marks 私 (I) as the topic of the sentence.',
  },
  {
    id: 'pq-2',
    beforeBlank: '水',
    afterBlank: '飲みます。',
    fullSentence: '水を飲みます。',
    romaji: 'mizu o nomimasu.',
    english: 'I drink water.',
    correctAnswer: 'を',
    options: ['を', 'に', 'の', 'か'],
    explanation: 'を marks 水 (water) as the direct object of drinking.',
  },
  {
    id: 'pq-3',
    beforeBlank: '電車',
    afterBlank: '東京へ行きます。',
    fullSentence: '電車で東京へ行きます。',
    romaji: 'densha de toukyou e ikimasu.',
    english: 'I go to Tokyo by train.',
    correctAnswer: 'で',
    options: ['で', 'を', 'の', 'も'],
    explanation: 'で marks the means of transport ("by train").',
  },
  {
    id: 'pq-4',
    beforeBlank: '日本',
    afterBlank: '行きます。',
    fullSentence: '日本へ行きます。',
    romaji: 'nihon e ikimasu.',
    english: 'I am going toward Japan.',
    correctAnswer: 'へ',
    options: ['へ', 'を', 'の', 'と'],
    explanation: 'へ (pronounced "e") points toward the destination with 行きます.',
  },
  {
    id: 'pq-5',
    beforeBlank: 'これ は 私',
    afterBlank: '本です。',
    fullSentence: 'これは私の本です。',
    romaji: 'kore wa watashi no hon desu.',
    english: 'This is my book.',
    correctAnswer: 'の',
    options: ['の', 'で', 'を', 'か'],
    explanation: 'の connects 私 and 本 to show possession ("my book").',
  },
  {
    id: 'pq-6',
    beforeBlank: '七時',
    afterBlank: '起きます。',
    fullSentence: '七時に起きます。',
    romaji: 'shichiji ni okimasu.',
    english: 'I wake up at 7 o’clock.',
    correctAnswer: 'に',
    options: ['に', 'を', 'の', 'へ'],
    explanation: 'に pinpoints a specific clock time ("at 7 o’clock").',
  },
  {
    id: 'pq-7',
    beforeBlank: 'ねこ',
    afterBlank: '好きです。',
    fullSentence: 'ねこが好きです。',
    romaji: 'neko ga suki desu.',
    english: 'I like cats.',
    correctAnswer: 'が',
    options: ['が', 'で', 'へ', 'の'],
    explanation: '好き (like) naturally takes が to mark the thing you like.',
  },
  {
    id: 'pq-8',
    beforeBlank: 'カフェ',
    afterBlank: 'コーヒーを飲みます。',
    fullSentence: 'カフェでコーヒーを飲みます。',
    romaji: 'kafe de koohii o nomimasu.',
    english: 'I drink coffee at a cafe.',
    correctAnswer: 'で',
    options: ['で', 'へ', 'の', 'か'],
    explanation: 'で marks the location where an action takes place.',
  },
  {
    id: 'pq-9',
    beforeBlank: '父',
    afterBlank: '母は元気です。',
    fullSentence: '父と母は元気です。',
    romaji: 'chichi to haha wa genki desu.',
    english: 'My father and mother are healthy.',
    correctAnswer: 'と',
    options: ['と', 'を', 'で', 'か'],
    explanation: 'と joins two nouns together ("father and mother").',
  },
  {
    id: 'pq-10',
    beforeBlank: '今、何時です',
    afterBlank: '。',
    fullSentence: '今、何時ですか。',
    romaji: 'ima, nanji desu ka.',
    english: 'What time is it now?',
    correctAnswer: 'か',
    options: ['か', 'の', 'を', 'に'],
    explanation: 'か at the end of a polite sentence turns it into a question.',
  },
  {
    id: 'pq-11',
    beforeBlank: '私',
    afterBlank: '行きます。',
    fullSentence: '私も行きます。',
    romaji: 'watashi mo ikimasu.',
    english: 'I will go too.',
    correctAnswer: 'も',
    options: ['も', 'を', 'の', 'か'],
    explanation: 'も means "also / too", replacing は here.',
  },
  {
    id: 'pq-12',
    beforeBlank: '新しい本',
    afterBlank: '読みます。',
    fullSentence: '新しい本を読みます。',
    romaji: 'atarashii hon o yomimasu.',
    english: 'I read a new book.',
    correctAnswer: 'を',
    options: ['を', 'に', 'へ', 'と'],
    explanation: 'を marks 新しい本 (a new book) as the direct object being read.',
  },
];

export function getShuffledParticleQuiz(rng: () => number = Math.random): ParticleQuizItem[] {
  const copy = PARTICLE_QUIZ_ITEMS.map((q) => {
    const opts = [...q.options];
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = opts[i];
      opts[i] = opts[j];
      opts[j] = tmp;
    }
    return { ...q, options: opts };
  });

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}
