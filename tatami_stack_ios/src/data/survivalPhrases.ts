export type SurvivalCategoryId =
  | 'dining'
  | 'trains'
  | 'shopping'
  | 'hotel'
  | 'emergency';

export interface SurvivalCategory {
  id: SurvivalCategoryId;
  label: string;
  jpLabel: string;
  description: string;
}

export interface SurvivalPhrase {
  id: string;
  category: SurvivalCategoryId;
  japanese: string;
  kana: string;
  romaji: string;
  english: string;
  staffNote: string;
  tip: string;
}

export const SURVIVAL_CATEGORIES: SurvivalCategory[] = [
  {
    id: 'dining',
    label: 'Dining & Cafés',
    jpLabel: '食事・カフェ',
    description: 'Seating, ordering, dietary requests & paying the bill',
  },
  {
    id: 'trains',
    label: 'Trains & Transit',
    jpLabel: '電車・移動',
    description: 'Stations, platforms, IC cards & getting around',
  },
  {
    id: 'shopping',
    label: 'Shopping & Konbini',
    jpLabel: '買い物・コンビニ',
    description: 'Checkout, heating bento, bags, cards & tax-free',
  },
  {
    id: 'hotel',
    label: 'Hotel & Directions',
    jpLabel: 'ホテル・道案内',
    description: 'Check-in, luggage storage, Wi-Fi & finding places',
  },
  {
    id: 'emergency',
    label: 'Emergency & Health',
    jpLabel: '緊急・体調',
    description: 'Asking for help, pharmacies, lost items & slowing speech',
  },
];

export const SURVIVAL_PHRASES: SurvivalPhrase[] = [
  // Dining & Cafés (6)
  {
    id: 'din-1',
    category: 'dining',
    japanese: '二人です。席はありますか？',
    kana: 'ふたり です。 せき は ありますか？',
    romaji: 'Futari desu. Seki wa arimasu ka?',
    english: 'Two people. Do you have a table?',
    staffNote: '2名で入れる席はありますか？',
    tip: 'Swap ふたり (2) for ひとり (1), さんにん (3), or よにん (4) while holding up fingers.',
  },
  {
    id: 'din-2',
    category: 'dining',
    japanese: 'おすすめは何ですか？',
    kana: 'おすすめ は なん ですか？',
    romaji: 'Osusume wa nan desu ka?',
    english: 'What do you recommend?',
    staffNote: 'お店のおすすめメニューを教えてください。',
    tip: 'Works wonderfully at izakayas, ramen counters, and neighborhood cafés.',
  },
  {
    id: 'din-3',
    category: 'dining',
    japanese: 'お肉は食べられません。',
    kana: 'おにく は たべられません。',
    romaji: 'Oniku wa taberaremasen.',
    english: 'I cannot eat meat.',
    staffNote: '肉類（牛・豚・鶏）を食べられません。抜くことはできますか？',
    tip: 'Add 魚 (sakana, fish) or 卵 (tamago, egg) as needed. Showing the screen avoids mix-ups.',
  },
  {
    id: 'din-4',
    category: 'dining',
    japanese: 'お水をいただけますか？',
    kana: 'おみず を いただけますか？',
    romaji: 'Omizu o itadakemasu ka?',
    english: 'Could I have some water, please?',
    staffNote: 'お水をいただけますでしょうか。',
    tip: 'Tap water or chilled barley tea is usually complimentary at Japanese restaurants.',
  },
  {
    id: 'din-5',
    category: 'dining',
    japanese: 'お会計をお願いします。',
    kana: 'おかいけい を おねがいします。',
    romaji: 'Okaikei o onegaishimasu.',
    english: 'Check, please.',
    staffNote: 'お会計をお願いできますか？',
    tip: 'Many casual places leave a paper slip on your table — bring it to the front register to pay.',
  },
  {
    id: 'din-6',
    category: 'dining',
    japanese: 'とても美味しかったです。ごちそうさまでした！',
    kana: 'とても おいしかった です。 ごちそうさまでした！',
    romaji: 'Totemo oishikatta desu. Gochisousama deshita!',
    english: 'It was delicious. Thank you for the meal!',
    staffNote: 'とても美味しかったです！ありがとうございました。',
    tip: 'Saying ごちそうさまでした as you leave always earns a warm smile from the chef.',
  },

  // Trains & Transit (6)
  {
    id: 'trn-1',
    category: 'trains',
    japanese: 'この電車は新宿に行きますか？',
    kana: 'この でんしゃ は しんじゅく に いきますか？',
    romaji: 'Kono densha wa Shinjuku ni ikimasu ka?',
    english: 'Does this train go to Shinjuku?',
    staffNote: 'この電車は新宿駅に止まりますか？',
    tip: 'Watch for Express (急行) vs. Local (各駅停車) trains — some skip smaller stops.',
  },
  {
    id: 'trn-2',
    category: 'trains',
    japanese: '改札はどこですか？',
    kana: 'かいさつ は どこ ですか？',
    romaji: 'Kaisatsu wa doko desu ka?',
    english: 'Where is the ticket gate?',
    staffNote: '一番近い改札口を教えてください。',
    tip: 'Major stations have multiple exits (North/South/East/West) — check your exit letter too.',
  },
  {
    id: 'trn-3',
    category: 'trains',
    japanese: 'ICカードにチャージしたいです。',
    kana: 'アイシーカード に チャージ したい です。',
    romaji: 'IC kaado ni chaaji shitai desu.',
    english: 'I want to top up my IC card (Suica/PASMO).',
    staffNote: 'Suica・PASMOなどにチャージできる券売機はどこですか？',
    tip: 'You can also top up Suica/PASMO at almost any convenience store register with cash.',
  },
  {
    id: 'trn-4',
    category: 'trains',
    japanese: '京都まで切符をください。',
    kana: 'きょうと まで きっぷ を ください。',
    romaji: 'Kyouto made kippu o kudasai.',
    english: 'A ticket to Kyoto, please.',
    staffNote: '京都駅までの乗車券（または特急券）を購入したいです。',
    tip: 'For Shinkansen bullet trains, you need both a base fare ticket and a limited-express ticket.',
  },
  {
    id: 'trn-5',
    category: 'trains',
    japanese: 'バス停はどこですか？',
    kana: 'バスてい は どこ ですか？',
    romaji: 'Basutei wa doko desu ka?',
    english: 'Where is the bus stop?',
    staffNote: '最寄りのバス乗り場はどこですか？',
    tip: 'In Kyoto and regional cities, board from the rear door and pay at the front when exiting.',
  },
  {
    id: 'trn-6',
    category: 'trains',
    japanese: 'すみません、降ります！',
    kana: 'すみません、 おります！',
    romaji: 'Sumimasen, orimasu!',
    english: 'Excuse me, I am getting off!',
    staffNote: '次の駅で降ります。通していただけますか？',
    tip: 'Essential on packed commuter trains so people near the doors know to step aside.',
  },

  // Shopping & Konbini (6)
  {
    id: 'shp-1',
    category: 'shopping',
    japanese: 'これはいくらですか？',
    kana: 'これ は いくら ですか？',
    romaji: 'Kore wa ikura desu ka?',
    english: 'How much is this?',
    staffNote: 'こちらの商品の税込価格を教えてください。',
    tip: 'Look for 税込 (zeikomi, tax included) on price tags so there are no surprises.',
  },
  {
    id: 'shp-2',
    category: 'shopping',
    japanese: 'カードで払えますか？',
    kana: 'カード で はらえますか？',
    romaji: 'Kaado de haraemasu ka?',
    english: 'Can I pay by card?',
    staffNote: 'クレジットカードまたはICカードは使えますか？',
    tip: 'Small ramen shops and shrines may still be cash-only (現金のみ), so keep a few thousand yen.',
  },
  {
    id: 'shp-3',
    category: 'shopping',
    japanese: '袋は大丈夫です。',
    kana: 'ふくろ は だいじょうぶ です。',
    romaji: 'Fukuro wa daijoubu desu.',
    english: "I don't need a bag, thanks.",
    staffNote: 'レジ袋は不要です。',
    tip: 'Konbini clerks almost always ask 袋はいりますか？ — replying 大丈夫です (no thanks) sounds completely natural.',
  },
  {
    id: 'shp-4',
    category: 'shopping',
    japanese: '温めてください。',
    kana: 'あたためて ください。',
    romaji: 'Atatamete kudasai.',
    english: 'Please heat this up.',
    staffNote: 'こちらの商品をレンジで温めていただけますか？',
    tip: 'Convenience store staff will microwave bento boxes, pasta, and curry right behind the counter.',
  },
  {
    id: 'shp-5',
    category: 'shopping',
    japanese: '免税はできますか？',
    kana: 'めんぜい は できますか？',
    romaji: 'Menzei wa dekimasu ka?',
    english: 'Is tax-free shopping available?',
    staffNote: 'パスポートを持っています。免税手続きは可能ですか？',
    tip: 'Bring your physical passport (not a photo) for purchases over ¥5,000 at participating stores.',
  },
  {
    id: 'shp-6',
    category: 'shopping',
    japanese: '試着してもいいですか？',
    kana: 'しちゃく しても いい ですか？',
    romaji: 'Shichaku shitemo ii desu ka?',
    english: 'May I try this on?',
    staffNote: 'こちらを試着室で試着してもよろしいですか？',
    tip: 'Remember to take off your shoes before stepping onto the fitting room mat.',
  },

  // Hotel & Directions (6)
  {
    id: 'htl-1',
    category: 'hotel',
    japanese: 'チェックインをお願いします。',
    kana: 'チェックイン を おねがいします。',
    romaji: 'Chekkuin o onegaishimasu.',
    english: "I'd like to check in, please.",
    staffNote: '予約しています。チェックインの手続きをお願いします。',
    tip: 'Japanese hotels are required by law to scan foreign guests’ passports at check-in.',
  },
  {
    id: 'htl-2',
    category: 'hotel',
    japanese: '荷物を預かってもらえますか？',
    kana: 'にもつ を あずかって もらえますか？',
    romaji: 'Nimotsu o azukatte moraemasu ka?',
    english: 'Could you hold my luggage?',
    staffNote: 'チェックイン前（またはチェックアウト後）に荷物を預かっていただけますか？',
    tip: 'Most hotels happily hold bags before check-in or after check-out on the same day.',
  },
  {
    id: 'htl-3',
    category: 'hotel',
    japanese: 'Wi-Fiのパスワードは何ですか？',
    kana: 'ワイファイ の パスワード は なん ですか？',
    romaji: 'Waifai no pasuwaado wa nan desu ka?',
    english: 'What is the Wi-Fi password?',
    staffNote: '館内Wi-FiのIDとパスワードを教えてください。',
    tip: 'Often printed on the keycard folder or displayed on the in-room TV welcome screen.',
  },
  {
    id: 'htl-4',
    category: 'hotel',
    japanese: 'お手洗いはどこですか？',
    kana: 'おてあらい は どこ ですか？',
    romaji: 'Otearai wa doko desu ka?',
    english: 'Where is the restroom?',
    staffNote: 'お手洗い（トイレ）の場所を教えてください。',
    tip: 'お手洗い is slightly more polite than トイレ, though both are universally understood.',
  },
  {
    id: 'htl-5',
    category: 'hotel',
    japanese: 'すみません、ここはどこですか？',
    kana: 'すみません、 ここ は どこ ですか？',
    romaji: 'Sumimasen, koko wa doko desu ka?',
    english: 'Excuse me, where is this place?',
    staffNote: 'すみません、この場所への行き方を教えていただけますか？',
    tip: 'Point to a map or address on your phone while asking — Japanese locals often walk you partway!',
  },
  {
    id: 'htl-6',
    category: 'hotel',
    japanese: 'タクシーを呼んでもらえますか？',
    kana: 'タクシー を よんで もらえますか？',
    romaji: 'Takushii o yonde moraemasu ka?',
    english: 'Could you call a taxi for me?',
    staffNote: 'タクシーを1台手配していただけますか？',
    tip: 'Remember: Japanese taxi rear doors open and close automatically — let the driver operate them.',
  },

  // Emergency & Health (6)
  {
    id: 'emg-1',
    category: 'emergency',
    japanese: '助けてください！',
    kana: 'たすけて ください！',
    romaji: 'Tasukete kudasai!',
    english: 'Please help me!',
    staffNote: '緊急です。助けてください。',
    tip: 'Emergency numbers in Japan: 110 for Police, 119 for Ambulance / Fire.',
  },
  {
    id: 'emg-2',
    category: 'emergency',
    japanese: '具合が悪いです。',
    kana: 'ぐあい が わるい です。',
    romaji: 'Guai ga warui desu.',
    english: "I don't feel well.",
    staffNote: '体調が優れません。少し休める場所か病院を教えていただけますか？',
    tip: 'Useful for telling hotel staff, train attendants, or companions that you need rest or care.',
  },
  {
    id: 'emg-3',
    category: 'emergency',
    japanese: '一番近い薬局はどこですか？',
    kana: 'いちばん ちかい やっきょく は どこ ですか？',
    romaji: 'Ichiban chikai yakkyoku wa doko desu ka?',
    english: 'Where is the nearest pharmacy?',
    staffNote: '近くにある薬局・ドラッグストアを教えてください。',
    tip: 'Drugstores (ドラッグストア) carry over-the-counter pain relievers, cold meds, and bandages.',
  },
  {
    id: 'emg-4',
    category: 'emergency',
    japanese: 'パスポートを無くしました。',
    kana: 'パスポート を なくしました。',
    romaji: 'Pasupooto o nakushimashita.',
    english: 'I lost my passport.',
    staffNote: 'パスポートを紛失しました。近くの交番（警察）を教えてください。',
    tip: 'Replace パスポート with 財布 (saifu, wallet) or スマホ (sumaho, phone) and visit a local Koban (交番).',
  },
  {
    id: 'emg-5',
    category: 'emergency',
    japanese: '英語を話せますか？',
    kana: 'えいご を はなせますか？',
    romaji: 'Eigo o hanasemasu ka?',
    english: 'Do you speak English?',
    staffNote: '英語が話せるスタッフの方はいらっしゃいますか？',
    tip: 'Asking politely opens the door to English pamphlets or a bilingual colleague.',
  },
  {
    id: 'emg-6',
    category: 'emergency',
    japanese: 'もう少しゆっくり話してください。',
    kana: 'もう すこし ゆっくり はなして ください。',
    romaji: 'Mou sukoshi yukkuri hanashite kudasai.',
    english: 'Please speak a little more slowly.',
    staffNote: '日本語を勉強中です。ゆっくり話していただけると助かります。',
    tip: 'One of the highest-value phrases for every Japanese learner traveling in Japan.',
  },
];
