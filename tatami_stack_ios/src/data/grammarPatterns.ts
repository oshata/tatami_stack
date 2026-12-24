export type GrammarCategoryId = 'requests' | 'desires' | 'time' | 'reasons';

export interface GrammarCategory {
  id: GrammarCategoryId;
  label: string;
  jpLabel: string;
}

export interface GrammarExample {
  japanese: string;
  kana: string;
  romaji: string;
  english: string;
}

export interface GrammarPattern {
  id: string;
  pattern: string;
  reading: string;
  meaning: string;
  category: GrammarCategoryId;
  formula: string;
  nuance: string;
  examples: GrammarExample[];
}

export interface GrammarQuizQuestion {
  id: string;
  prompt: string;
  completedSentence: string;
  kana: string;
  english: string;
  options: [string, string, string, string];
  correctIndex: number;
  patternId: string;
  patternLabel: string;
  explanation: string;
}

export const GRAMMAR_CATEGORIES: GrammarCategory[] = [
  { id: 'requests', label: 'Requests & Rules', jpLabel: '依頼・許可' },
  { id: 'desires', label: 'Desires & Ability', jpLabel: '希望・可能' },
  { id: 'time', label: 'Time & Change', jpLabel: '時間・状態' },
  { id: 'reasons', label: 'Reasons & Comparisons', jpLabel: '理由・比較' },
];

export const GRAMMAR_PATTERNS: GrammarPattern[] = [
  // 1. Requests & Rules (4)
  {
    id: 'te-kudasai',
    pattern: '〜てください',
    reading: '〜て ください',
    meaning: 'Please do ...',
    category: 'requests',
    formula: 'Verb (て-form) + ください',
    nuance: 'Standard polite request used with friends, staff, or teachers. Warmer than a blunt command.',
    examples: [
      {
        japanese: 'ここに名前を書いてください。',
        kana: 'ここ に なまえ を かいて ください。',
        romaji: 'Koko ni namae o kaite kudasai.',
        english: 'Please write your name here.',
      },
      {
        japanese: 'もう少しゆっくり話してください。',
        kana: 'もう すこし ゆっくり はなして ください。',
        romaji: 'Mou sukoshi yukkuri hanashite kudasai.',
        english: 'Please speak a little more slowly.',
      },
      {
        japanese: 'ちょっと待ってください。',
        kana: 'ちょっと まって ください。',
        romaji: 'Chotto matte kudasai.',
        english: 'Please wait a moment.',
      },
    ],
  },
  {
    id: 'temo-ii',
    pattern: '〜てもいいですか',
    reading: '〜ても いい ですか',
    meaning: 'May I ...? / Is it okay if I ...?',
    category: 'requests',
    formula: 'Verb (て-form) + も いい ですか',
    nuance: 'Polite way to ask permission. Drop ですか in casual speech to grant permission: 食べてもいいよ.',
    examples: [
      {
        japanese: 'ここで写真を撮ってもいいですか？',
        kana: 'ここ で しゃしん を とっても いい ですか？',
        romaji: 'Koko de shashin o tottemo ii desu ka?',
        english: 'May I take photos here?',
      },
      {
        japanese: '窓を開けてもいいですか？',
        kana: 'まど を あけても いい ですか？',
        romaji: 'Mado o aketemo ii desu ka?',
        english: 'Is it okay if I open the window?',
      },
      {
        japanese: 'このペンを使ってもいいですか？',
        kana: 'この ペン を つかっても いい ですか？',
        romaji: 'Kono pen o tsukattemo ii desu ka?',
        english: 'May I use this pen?',
      },
    ],
  },
  {
    id: 'tewa-ikemasen',
    pattern: '〜てはいけません',
    reading: '〜て は いけません',
    meaning: 'Must not ... / Not allowed to ...',
    category: 'requests',
    formula: 'Verb (て-form) + は いけません',
    nuance: 'Expresses rules, prohibitions, or strict warnings (often seen in signs or spoken by teachers).',
    examples: [
      {
        japanese: '美術館の中で写真を撮ってはいけません。',
        kana: 'びじゅつかん の なか で しゃしん を とって は いけません。',
        romaji: 'Bijutsukan no naka de shashin o totte wa ikemasen.',
        english: 'You must not take photos inside the museum.',
      },
      {
        japanese: 'ここでタバコを吸ってはいけません。',
        kana: 'ここ で タバコ を すって は いけません。',
        romaji: 'Koko de tabako o sutte wa ikemasen.',
        english: 'You must not smoke here.',
      },
      {
        japanese: '授業中に寝てはいけません。',
        kana: 'じゅぎょうちゅう に ねて は いけません。',
        romaji: 'Jugyouchuu ni nete wa ikemasen.',
        english: 'You must not sleep during class.',
      },
    ],
  },
  {
    id: 'mashou',
    pattern: '〜ましょう',
    reading: '〜ましょう',
    meaning: "Let's ... / Shall we ...?",
    category: 'requests',
    formula: 'Verb (ます-stem) + ましょう / ましょうか',
    nuance: 'Invites someone to do an activity together. Adding か (〜ましょうか) politely offers help ("Shall I...?").',
    examples: [
      {
        japanese: '一緒に昼ごはんを食べましょう。',
        kana: 'いっしょ に ひるごはん を たべましょう。',
        romaji: 'Issho ni hirugohan o tabemashou.',
        english: "Let's eat lunch together.",
      },
      {
        japanese: '少し休みましょう。',
        kana: 'すこし やすみましょう。',
        romaji: 'Sukoshi yasumimashou.',
        english: "Let's take a short break.",
      },
      {
        japanese: '荷物を持ちましょうか？',
        kana: 'にもつ を もちましょうか？',
        romaji: 'Nimotsu o mochimashou ka?',
        english: 'Shall I carry your bag?',
      },
    ],
  },

  // 2. Desires & Ability (4)
  {
    id: 'tai',
    pattern: '〜たい',
    reading: '〜たい',
    meaning: 'Want to do ...',
    category: 'desires',
    formula: 'Verb (ます-stem) + たい (です)',
    nuance: 'Conjugates like an い-adjective (食べたい → 食べたくない / 食べたかった). Primarily used for your own desires.',
    examples: [
      {
        japanese: '来年、日本へ行きたいです。',
        kana: 'らいねん、 にほん へ いきたい です。',
        romaji: 'Rainen, Nihon e ikitai desu.',
        english: 'I want to go to Japan next year.',
      },
      {
        japanese: 'おいしいラーメンが食べたいです。',
        kana: 'おいしい ラーメン が たべたい です。',
        romaji: 'Oishii raamen ga tabetai desu.',
        english: 'I want to eat delicious ramen.',
      },
      {
        japanese: '今日は早く寝たいです。',
        kana: 'きょう は はやく ねたい です。',
        romaji: 'Kyou wa hayaku netai desu.',
        english: 'I want to go to bed early today.',
      },
    ],
  },
  {
    id: 'tsumori',
    pattern: '〜つもり',
    reading: '〜つもり',
    meaning: 'Plan to ... / Intend to ...',
    category: 'desires',
    formula: 'Verb (Dictionary / ない-form) + つもり です',
    nuance: 'Expresses a firm personal intention or plan. Stronger than たい ("want to").',
    examples: [
      {
        japanese: '週末は京都に行くつもりです。',
        kana: 'しゅうまつ は きょうと に いく つもり です。',
        romaji: 'Shuumatsu wa Kyouto ni iku tsumori desu.',
        english: 'I plan to go to Kyoto this weekend.',
      },
      {
        japanese: '毎日漢字を勉強するつもりです。',
        kana: 'まいにち かんじ を べんきょう する つもり です。',
        romaji: 'Mainichi kanji o benkyou suru tsumori desu.',
        english: 'I intend to study kanji every day.',
      },
      {
        japanese: '明日はお酒を飲まないつもりです。',
        kana: 'あした は おさけ を のまない つもり です。',
        romaji: 'Ashita wa osake o nomanai tsumori desu.',
        english: 'I plan not to drink alcohol tomorrow.',
      },
    ],
  },
  {
    id: 'koto-ga-dekiru',
    pattern: '〜ことができる',
    reading: '〜こと が できる',
    meaning: 'Can ... / Be able to ...',
    category: 'desires',
    formula: 'Verb (Dictionary form) + こと が できます',
    nuance: 'Nominalizes a verb with こと to express skills or possibility. Slightly more formal than potential verbs.',
    examples: [
      {
        japanese: '私は日本語を少し話すことができます。',
        kana: 'わたし は にほんご を すこし はなす こと が できます。',
        romaji: 'Watashi wa Nihongo o sukoshi hanasu koto ga dekimasu.',
        english: 'I can speak a little Japanese.',
      },
      {
        japanese: 'ここでカードを使うことができますか？',
        kana: 'ここ で カード を つかう こと が できますか？',
        romaji: 'Koko de kaado o tsukau koto ga dekimasu ka?',
        english: 'Can I use a credit card here?',
      },
      {
        japanese: 'まだ漢字を全部読むことができません。',
        kana: 'まだ かんじ を ぜんぶ よむ こと が できません。',
        romaji: 'Mada kanji o zenbu yomu koto ga dekimasen.',
        english: 'I still cannot read all the kanji.',
      },
    ],
  },
  {
    id: 'ta-koto-ga-aru',
    pattern: '〜たことがある',
    reading: '〜た こと が ある',
    meaning: 'Have done ... before (experience)',
    category: 'desires',
    formula: 'Verb (た-form) + こと が あります',
    nuance: 'Describes life experiences ("Have you ever...?"). Negative: 〜たことがありません ("have never...").',
    examples: [
      {
        japanese: '富士山に登ったことがあります。',
        kana: 'ふじさん に のぼった こと が あります。',
        romaji: 'Fujisan ni nobotta koto ga arimasu.',
        english: 'I have climbed Mt. Fuji before.',
      },
      {
        japanese: '納豆を食べたことがありますか？',
        kana: 'なっとう を たべた こと が ありますか？',
        romaji: 'Nattou o tabeta koto ga arimasu ka?',
        english: 'Have you ever eaten natto?',
      },
      {
        japanese: '北海道に行ったことがありません。',
        kana: 'ほっかいどう に いった こと が ありません。',
        romaji: 'Hokkaidou ni itta koto ga arimasen.',
        english: 'I have never been to Hokkaido.',
      },
    ],
  },

  // 3. Time & Change (4)
  {
    id: 'te-iru',
    pattern: '〜ている',
    reading: '〜て いる',
    meaning: 'Is doing ... / Ongoing state',
    category: 'time',
    formula: 'Verb (て-form) + います / いる',
    nuance: 'Shows both actions happening right now ("is eating") and continuing states ("is married", "lives in Tokyo").',
    examples: [
      {
        japanese: '今、音楽を聞いています。',
        kana: 'いま、 おんがく を きいて います。',
        romaji: 'Ima, ongaku o kiite imasu.',
        english: 'I am listening to music right now.',
      },
      {
        japanese: '東京に住んでいます。',
        kana: 'とうきょう に すんで います。',
        romaji: 'Toukyou ni sunde imasu.',
        english: 'I live in Tokyo.',
      },
      {
        japanese: '外は雨が降っています。',
        kana: 'そと は あめ が ふって います。',
        romaji: 'Soto wa ame ga futte imasu.',
        english: 'It is raining outside.',
      },
    ],
  },
  {
    id: 'mae-ni',
    pattern: '〜まえに',
    reading: '〜まえ に',
    meaning: 'Before ...',
    category: 'time',
    formula: 'Verb (Dictionary form) / Noun + の + まえに',
    nuance: 'Even if the main sentence is in the past tense, the verb before まえに ALWAYS stays in dictionary form.',
    examples: [
      {
        japanese: '寝る前に本を読みます。',
        kana: 'ねる まえ に ほん を よみます。',
        romaji: 'Neru mae ni hon o yomimasu.',
        english: 'I read a book before going to sleep.',
      },
      {
        japanese: '食事の前に手を洗ってください。',
        kana: 'しょくじ の まえ に て を あらって ください。',
        romaji: 'Shokuji no mae ni te o aratte kudasai.',
        english: 'Please wash your hands before the meal.',
      },
      {
        japanese: '日本に来る前に日本語を勉強しました。',
        kana: 'にほん に くる まえ に にほんご を べんきょう しました。',
        romaji: 'Nihon ni kuru mae ni Nihongo o benkyou shimashita.',
        english: 'I studied Japanese before coming to Japan.',
      },
    ],
  },
  {
    id: 'ato-de',
    pattern: '〜あとで',
    reading: '〜あと で',
    meaning: 'After ...',
    category: 'time',
    formula: 'Verb (た-form) / Noun + の + あとで',
    nuance: 'Opposite of まえに: the verb before あとで ALWAYS uses the past た-form, even for future events!',
    examples: [
      {
        japanese: '仕事が終わったあとで飲みに行きましょう。',
        kana: 'しごと が おわった あと で のみ に いきましょう。',
        romaji: 'Shigoto ga owatta ato de nomi ni ikimashou.',
        english: "Let's go for a drink after work finishes.",
      },
      {
        japanese: '映画を見たあとでカフェに行きました。',
        kana: 'えいが を みた あと で カフェ に いきました。',
        romaji: 'Eiga o mita ato de kafe ni ikimashita.',
        english: 'After watching the movie, we went to a café.',
      },
      {
        japanese: '昼ごはんのあとで散歩します。',
        kana: 'ひるごはん の あと で さんぽ します。',
        romaji: 'Hirugohan no ato de sanpo shimasu.',
        english: 'I take a walk after lunch.',
      },
    ],
  },
  {
    id: 'ni-narimasu',
    pattern: '〜になります',
    reading: '〜に なります',
    meaning: 'Become ... / Turn into ...',
    category: 'time',
    formula: 'Noun / な-adj + になります  |  い-adj (〜く) + なります',
    nuance: 'Describes natural or gradual change. Remember い-adjectives change い → く (寒くなります "gets cold").',
    examples: [
      {
        japanese: '春になって暖かくなりました。',
        kana: 'はる に なって あたたかく なりました。',
        romaji: 'Haru ni natte atatakaku narimashita.',
        english: 'Spring arrived and it became warm.',
      },
      {
        japanese: '将来、医者になりたいです。',
        kana: 'しょうらい、 いしゃ に なりたい です。',
        romaji: 'Shourai, isha ni naritai desu.',
        english: 'I want to become a doctor in the future.',
      },
      {
        japanese: '部屋がとてもきれいになりました。',
        kana: 'へや が とても きれい に なりました。',
        romaji: 'Heya ga totemo kirei ni narimashita.',
        english: 'The room became very clean.',
      },
    ],
  },

  // 4. Reasons & Comparisons (4)
  {
    id: 'kara',
    pattern: '〜から',
    reading: '〜から',
    meaning: 'Because ... / So ...',
    category: 'reasons',
    formula: 'Reason clause + から、Result clause',
    nuance: 'Japanese puts the reason FIRST followed by から, then the result. Works with both polite and plain clauses.',
    examples: [
      {
        japanese: '雨が降っていますから、傘を持っていきます。',
        kana: 'あめ が ふって います から、 かさ を もって いきます。',
        romaji: 'Ame ga futte imasu kara, kasa o motte ikimasu.',
        english: "Because it's raining, I'll bring an umbrella.",
      },
      {
        japanese: '時間がないから、急ぎましょう。',
        kana: 'じかん が ない から、 いそぎましょう。',
        romaji: 'Jikan ga nai kara, isogimashou.',
        english: "Because we don't have time, let's hurry.",
      },
      {
        japanese: 'ここは静かですから、勉強しやすいです。',
        kana: 'ここ は しずか です から、 べんきょう しやすい です。',
        romaji: 'Koko wa shizuka desu kara, benkyou shiyasui desu.',
        english: 'Because it is quiet here, it is easy to study.',
      },
    ],
  },
  {
    id: 'tari-tari',
    pattern: '〜たり〜たり',
    reading: '〜たり 〜たり する',
    meaning: 'Do things like A and B',
    category: 'reasons',
    formula: 'Verb (た-form)+り、Verb (た-form)+り します',
    nuance: 'Lists representative actions without being exhaustive. Always finish the sentence with a form of する (します/しました).',
    examples: [
      {
        japanese: '日曜日は映画を見たり、買い物をしたりします。',
        kana: 'にちようび は えいが を みたり、 かいもの を したり します。',
        romaji: 'Nichiyoubi wa eiga o mitari, kaimono o shitari shimasu.',
        english: 'On Sundays, I do things like watch movies and go shopping.',
      },
      {
        japanese: '京都でお寺を見たり、抹茶を飲んだりしました。',
        kana: 'きょうと で おてら を みたり、 まっちゃ を のんだり しました。',
        romaji: 'Kyouto de otera o mitari, matcha o nondari shimashita.',
        english: 'In Kyoto, I visited temples, drank matcha, and things like that.',
      },
      {
        japanese: '休みの日は本を読んだり、寝たりしています。',
        kana: 'やすみ の ひ は ほん を よんだり、 ねたり して います。',
        romaji: 'Yasumi no hi wa hon o yondari, netari shite imasu.',
        english: 'On days off, I read books, sleep, and relax.',
      },
    ],
  },
  {
    id: 'no-hou-ga',
    pattern: '〜のほうが',
    reading: '〜の ほう が',
    meaning: 'More ... than (comparison of two)',
    category: 'reasons',
    formula: 'A より B のほうが + Adjective',
    nuance: 'Compares two items: B のほうが highlights the side that has more of the quality ("B is more ... than A").',
    examples: [
      {
        japanese: 'バスより電車のほうが速いです。',
        kana: 'バス より でんしゃ の ほう が はやい です。',
        romaji: 'Basu yori densha no hou ga hayai desu.',
        english: 'Trains are faster than buses.',
      },
      {
        japanese: 'コーヒーよりお茶のほうが好きです。',
        kana: 'コーヒー より おちゃ の ほう が すき です。',
        romaji: 'Koohii yori ocha no hou ga suki desu.',
        english: 'I like tea more than coffee.',
      },
      {
        japanese: '冬より夏のほうが暑いです。',
        kana: 'ふゆ より なつ の ほう が あつい です。',
        romaji: 'Fuyu yori natsu no hou ga atsui desu.',
        english: 'Summer is hotter than winter.',
      },
    ],
  },
  {
    id: 'ichiban',
    pattern: '〜いちばん',
    reading: '〜いちばん',
    meaning: 'The most ... / Number one',
    category: 'reasons',
    formula: 'Category の中で + Subject が + いちばん + Adjective',
    nuance: 'Superlative for 3 or more items ("the best", "the fastest", "the most delicious").',
    examples: [
      {
        japanese: '日本料理の中で寿司がいちばん好きです。',
        kana: 'にほんりょうり の なか で すし が いちばん すき です。',
        romaji: 'Nihonryouri no naka de sushi ga ichiban suki desu.',
        english: 'Among Japanese foods, I like sushi the best.',
      },
      {
        japanese: '一年で秋がいちばん涼しいです。',
        kana: 'いちねん で あき が いちばん すずしい です。',
        romaji: 'Ichinen de aki ga ichiban suzushii desu.',
        english: 'In the year, autumn is the coolest / most pleasant.',
      },
      {
        japanese: 'このクラスで田中さんがいちばん背が高いです。',
        kana: 'この クラス で たなかさん が いちばん せ が たかい です。',
        romaji: 'Kono kurasu de Tanaka-san ga ichiban se ga takai desu.',
        english: 'Tanaka is the tallest in this class.',
      },
    ],
  },
];

export const GRAMMAR_QUIZ_QUESTIONS: GrammarQuizQuestion[] = [
  {
    id: 'gq-1',
    prompt: 'ここに名前を書いて＿＿＿。',
    completedSentence: 'ここに名前を書いてください。',
    kana: 'ここ に なまえ を かいて ください。',
    english: 'Please write your name here.',
    options: ['ください', 'つもり', 'いちばん', 'あとで'],
    correctIndex: 0,
    patternId: 'te-kudasai',
    patternLabel: '〜てください',
    explanation: 'Verb て-form (書いて) + ください makes a polite request ("Please write").',
  },
  {
    id: 'gq-2',
    prompt: 'ここで写真を撮っ＿＿＿いいですか？',
    completedSentence: 'ここで写真を撮ってもいいですか？',
    kana: 'ここ で しゃしん を とっても いい ですか？',
    english: 'May I take photos here?',
    options: ['ては', 'ても', 'たり', 'から'],
    correctIndex: 1,
    patternId: 'temo-ii',
    patternLabel: '〜てもいいですか',
    explanation: '〜てもいいですか asks for permission ("Is it okay if I take photos?").',
  },
  {
    id: 'gq-3',
    prompt: '美術館の中で写真を撮っ＿＿＿いけません。',
    completedSentence: '美術館の中で写真を撮ってはいけません。',
    kana: 'びじゅつかん の なか で しゃしん を とって は いけません。',
    english: 'You must not take photos inside the museum.',
    options: ['ても', 'たり', 'ては', 'まえに'],
    correctIndex: 2,
    patternId: 'tewa-ikemasen',
    patternLabel: '〜てはいけません',
    explanation: '〜てはいけません expresses prohibition ("must not").',
  },
  {
    id: 'gq-4',
    prompt: '来年、日本へ行き＿＿＿です。',
    completedSentence: '来年、日本へ行きたいです。',
    kana: 'らいねん、 にほん へ いきたい です。',
    english: 'I want to go to Japan next year.',
    options: ['たい', 'たり', 'ながら', 'まえに'],
    correctIndex: 0,
    patternId: 'tai',
    patternLabel: '〜たい',
    explanation: 'Attach たい to the ます-stem (行き) to express personal desire ("want to go").',
  },
  {
    id: 'gq-5',
    prompt: '富士山に登った＿＿＿があります。',
    completedSentence: '富士山に登ったことがあります。',
    kana: 'ふじさん に のぼった こと が あります。',
    english: 'I have climbed Mt. Fuji before.',
    options: ['つもり', 'こと', 'ほう', 'まえ'],
    correctIndex: 1,
    patternId: 'ta-koto-ga-aru',
    patternLabel: '〜たことがある',
    explanation: 'Verb た-form + ことがある talks about past life experiences.',
  },
  {
    id: 'gq-6',
    prompt: '寝る＿＿＿本を読みます。',
    completedSentence: '寝る前に本を読みます。',
    kana: 'ねる まえ に ほん を よみます。',
    english: 'I read a book before going to sleep.',
    options: ['あとで', 'から', 'まえに', 'ながら'],
    correctIndex: 2,
    patternId: 'mae-ni',
    patternLabel: '〜まえに',
    explanation: 'Dictionary form (寝る) + まえに means "before sleeping".',
  },
  {
    id: 'gq-7',
    prompt: '映画を見た＿＿＿カフェに行きました。',
    completedSentence: '映画を見たあとでカフェに行きました。',
    kana: 'えいが を みた あと で カフェ に いきました。',
    english: 'After watching the movie, we went to a café.',
    options: ['まえに', 'あとで', 'つもり', 'いちばん'],
    correctIndex: 1,
    patternId: 'ato-de',
    patternLabel: '〜あとで',
    explanation: 'Past た-form (見た) + あとで means "after watching".',
  },
  {
    id: 'gq-8',
    prompt: 'バスより電車＿＿＿速いです。',
    completedSentence: 'バスより電車のほうが速いです。',
    kana: 'バス より でんしゃ の ほう が はやい です。',
    english: 'Trains are faster than buses.',
    options: ['のほうが', 'がいちばん', 'から', 'を'],
    correctIndex: 0,
    patternId: 'no-hou-ga',
    patternLabel: '〜のほうが',
    explanation: 'In "A より B のほうが", B is highlighted as having more of the quality.',
  },
  {
    id: 'gq-9',
    prompt: '日本料理の中で寿司が＿＿＿好きです。',
    completedSentence: '日本料理の中で寿司がいちばん好きです。',
    kana: 'にほんりょうり の なか で すし が いちばん すき です。',
    english: 'Among Japanese foods, I like sushi the best.',
    options: ['のほう', 'たり', 'いちばん', 'つもり'],
    correctIndex: 2,
    patternId: 'ichiban',
    patternLabel: '〜いちばん',
    explanation: 'いちばん marks the superlative ("number one / the most").',
  },
  {
    id: 'gq-10',
    prompt: '日曜日は映画を見＿＿＿、買い物をし＿＿＿します。',
    completedSentence: '日曜日は映画を見たり、買い物をしたりします。',
    kana: 'にちようび は えいが を みたり、 かいもの を したり します。',
    english: 'On Sundays, I do things like watch movies and go shopping.',
    options: ['ても / ても', 'たり / たり', 'から / から', 'たい / たい'],
    correctIndex: 1,
    patternId: 'tari-tari',
    patternLabel: '〜たり〜たり',
    explanation: '〜たり〜たりします lists example activities in a relaxed, non-exhaustive way.',
  },
  {
    id: 'gq-11',
    prompt: '雨が降っています＿＿＿、傘を持っていきます。',
    completedSentence: '雨が降っていますから、傘を持っていきます。',
    kana: 'あめ が ふって います から、 かさ を もって いきます。',
    english: "Because it's raining, I'll bring an umbrella.",
    options: ['まえに', 'から', 'つもり', 'たり'],
    correctIndex: 1,
    patternId: 'kara',
    patternLabel: '〜から',
    explanation: 'Reason + から explains "because" before stating the consequence.',
  },
  {
    id: 'gq-12',
    prompt: '私は日本語を少し話す＿＿＿ができます。',
    completedSentence: '私は日本語を少し話すことができます。',
    kana: 'わたし は にほんご を すこし はなす こと が できます。',
    english: 'I can speak a little Japanese.',
    options: ['つもり', 'ほう', 'こと', 'あと'],
    correctIndex: 2,
    patternId: 'koto-ga-dekiru',
    patternLabel: '〜ことができる',
    explanation: 'Verb dictionary form + ことができます expresses ability ("can speak").',
  },
];
