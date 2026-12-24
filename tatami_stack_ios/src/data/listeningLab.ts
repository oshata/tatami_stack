export interface ListeningLine {
  id: string;
  speaker: string;
  jp: string;
  kana: string;
  romaji: string;
  en: string;
}

export interface ListeningQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hintLineIndex: number;
}

export interface ListeningTrack {
  id: string;
  title: string;
  jpTitle: string;
  setting: string;
  level: 'N5 · Beginner' | 'N5+ · Practical';
  durationLabel: string;
  summary: string;
  keyVocab: Array<{ jp: string; reading: string; meaning: string }>;
  lines: ListeningLine[];
  questions: ListeningQuestion[];
}

export const LISTENING_TRACKS: ListeningTrack[] = [
  {
    id: 'shibuya-cafe',
    title: 'Shibuya Café Order',
    jpTitle: '渋谷のカフェで',
    setting: 'Coffee Shop Counter',
    level: 'N5 · Beginner',
    durationLabel: '20 sec',
    summary: 'Listen to a customer ordering a drink and pastry, then catch the dine-in choice and total price.',
    keyVocab: [
      { jp: '店内', reading: 'てんない', meaning: 'dine-in / inside' },
      { jp: 'お持ち帰り', reading: 'おもちかえり', meaning: 'takeout' },
      { jp: '合計', reading: 'ごうけい', meaning: 'total' },
    ],
    lines: [
      {
        id: 'sc-1',
        speaker: 'Staff',
        jp: 'いらっしゃいませ。ご注文はお決まりですか。',
        kana: 'いらっしゃいませ。ごちゅうもんは おきまりですか。',
        romaji: 'Irasshaimase. Go-chuumon wa okimari desu ka.',
        en: 'Welcome! Have you decided on your order?',
      },
      {
        id: 'sc-2',
        speaker: 'Customer',
        jp: 'アイス抹茶ラテのMサイズを一つと、クロワッサンをお願いします。',
        kana: 'アイス まっちゃラテの エムサイズを ひとつと、クロワッサンを おねがいします。',
        romaji: 'Aisu matcha rate no emu saizu o hitotsu to, kurowassan o onegaishimasu.',
        en: 'One medium iced matcha latte and a croissant, please.',
      },
      {
        id: 'sc-3',
        speaker: 'Staff',
        jp: '店内で召し上がりますか。お持ち帰りですか。',
        kana: 'てんないで めしあがりますか。おもちかえりですか。',
        romaji: 'Tennai de meshiagarimasu ka. Omochikaeri desu ka.',
        en: 'Will you have it here, or is it to go?',
      },
      {
        id: 'sc-4',
        speaker: 'Customer',
        jp: '店内でお願いします。',
        kana: 'てんないで おねがいします。',
        romaji: 'Tennai de onegaishimasu.',
        en: 'For here, please.',
      },
      {
        id: 'sc-5',
        speaker: 'Staff',
        jp: '合計で八百五十円になります。',
        kana: 'ごうけいで はっぴゃくごじゅうえんに なります。',
        romaji: 'Goukei de happyaku gojuu en ni narimasu.',
        en: 'Your total comes to 850 yen.',
      },
    ],
    questions: [
      {
        id: 'sc-q1',
        prompt: 'What drink did the customer order?',
        options: [
          'Hot black coffee (small)',
          'Iced matcha latte (medium)',
          'Iced green tea (large)',
          'Hot cocoa (medium)',
        ],
        correctIndex: 1,
        explanation: 'Line 2: アイス抹茶ラテのMサイズ (medium iced matcha latte).',
        hintLineIndex: 1,
      },
      {
        id: 'sc-q2',
        prompt: 'Where will the customer eat and drink?',
        options: ['Takeout to the park', 'Inside the café', 'Delivered to hotel', 'Not decided yet'],
        correctIndex: 1,
        explanation: 'Line 4: 店内でお願いします (Inside the café, please).',
        hintLineIndex: 3,
      },
      {
        id: 'sc-q3',
        prompt: 'How much is the total bill?',
        options: ['580 yen', '750 yen', '850 yen', '950 yen'],
        correctIndex: 2,
        explanation: 'Line 5: 八百五十円 (happyaku gojuu en = 850 yen).',
        hintLineIndex: 4,
      },
    ],
  },
  {
    id: 'yamanote-train',
    title: 'Yamanote Line Announcement',
    jpTitle: '山手線のアナウンス',
    setting: 'Tokyo Commuter Train',
    level: 'N5 · Beginner',
    durationLabel: '18 sec',
    summary: 'Catch the next station name, which side the doors open on, and which transfer line is mentioned.',
    keyVocab: [
      { jp: 'まもなく', reading: 'まもなく', meaning: 'soon / shortly' },
      { jp: '出口', reading: 'でぐち', meaning: 'exit' },
      { jp: 'お乗り換え', reading: 'おのりかえ', meaning: 'transfer (trains)' },
    ],
    lines: [
      {
        id: 'yt-1',
        speaker: 'Conductor',
        jp: 'まもなく、新宿、新宿です。',
        kana: 'まもなく、しんじゅく、しんじゅく です。',
        romaji: 'Mamonaku, Shinjuku, Shinjuku desu.',
        en: 'We will soon arrive at Shinjuku, Shinjuku.',
      },
      {
        id: 'yt-2',
        speaker: 'Conductor',
        jp: 'お出口は左側です。',
        kana: 'おでぐちは ひだりがわ です。',
        romaji: 'Odeguchi wa hidarigawa desu.',
        en: 'The doors on the left side will open.',
      },
      {
        id: 'yt-3',
        speaker: 'Conductor',
        jp: '中央線と地下鉄はお乗り換えです。',
        kana: 'ちゅうおうせんと ちかてつは おのりかえ です。',
        romaji: 'Chuuou-sen to chikatetsu wa onorikae desu.',
        en: 'Please transfer here for the Chuo Line and the subway.',
      },
      {
        id: 'yt-4',
        speaker: 'Conductor',
        jp: '電車とホームの間にお気をつけください。',
        kana: 'でんしゃと ホームの あいだに おきをつけください。',
        romaji: 'Densha to hoomu no aida ni oki o tsuke kudasai.',
        en: 'Please mind the gap between the train and the platform.',
      },
    ],
    questions: [
      {
        id: 'yt-q1',
        prompt: 'Which station is the train arriving at?',
        options: ['Tokyo Station', 'Shibuya Station', 'Shinjuku Station', 'Ueno Station'],
        correctIndex: 2,
        explanation: 'Line 1: まもなく、新宿です (Shinjuku).',
        hintLineIndex: 0,
      },
      {
        id: 'yt-q2',
        prompt: 'Which side will the doors open on?',
        options: ['Left side', 'Right side', 'Both sides', 'Front car only'],
        correctIndex: 0,
        explanation: 'Line 2: お出口は左側です (hidarigawa = left side).',
        hintLineIndex: 1,
      },
      {
        id: 'yt-q3',
        prompt: 'Which transfers are announced?',
        options: [
          'Shinkansen and Airport Express',
          'Chuo Line and Subway',
          'Bus terminal and Taxi stand',
          'Keihin-Tohoku Line only',
        ],
        correctIndex: 1,
        explanation: 'Line 3: 中央線と地下鉄 (Chuo Line and subway).',
        hintLineIndex: 2,
      },
    ],
  },
  {
    id: 'tokyo-weather',
    title: 'Tokyo Morning Weather',
    jpTitle: '東京の天気予報',
    setting: 'Morning TV Forecast',
    level: 'N5 · Beginner',
    durationLabel: '22 sec',
    summary: 'Follow how the weather changes from morning to evening and what the announcer recommends carrying.',
    keyVocab: [
      { jp: '午前中', reading: 'ごぜんちゅう', meaning: 'in the morning' },
      { jp: '夕方', reading: 'ゆうがた', meaning: 'early evening' },
      { jp: '傘', reading: 'かさ', meaning: 'umbrella' },
    ],
    lines: [
      {
        id: 'tw-1',
        speaker: 'Forecaster',
        jp: 'おはようございます。今日の東京の天気です。',
        kana: 'おはようございます。きょうの とうきょうの てんき です。',
        romaji: 'Ohayou gozaimasu. Kyou no Toukyou no tenki desu.',
        en: "Good morning. Here is today's Tokyo weather.",
      },
      {
        id: 'tw-2',
        speaker: 'Forecaster',
        jp: '午前中はよく晴れて、暖かくなります。',
        kana: 'ごぜんちゅうは よく はれて、あたたかく なります。',
        romaji: 'Gozenchuu wa yoku harete, atatakaku narimasu.',
        en: 'It will be very sunny and warm in the morning.',
      },
      {
        id: 'tw-3',
        speaker: 'Forecaster',
        jp: 'でも、夕方から雨が降るでしょう。',
        kana: 'でも、ゆうがたから あめが ふるでしょう。',
        romaji: 'Demo, yuugata kara ame ga furu deshou.',
        en: 'However, it will likely rain starting in the evening.',
      },
      {
        id: 'tw-4',
        speaker: 'Forecaster',
        jp: 'お出かけの時は、小さい傘を持ってくださいね。',
        kana: 'おでかけの ときは、ちいさい かさを もってくださいね。',
        romaji: 'Odekake no toki wa, chiisai kasa o motte kudasai ne.',
        en: 'When you head out, please bring a small umbrella.',
      },
    ],
    questions: [
      {
        id: 'tw-q1',
        prompt: 'What will the weather be like in the morning?',
        options: ['Cold and snowy', 'Sunny and warm', 'Heavy rain', 'Windy and cloudy'],
        correctIndex: 1,
        explanation: 'Line 2: 午前中はよく晴れて、暖かくなります (sunny and warm in the morning).',
        hintLineIndex: 1,
      },
      {
        id: 'tw-q2',
        prompt: 'When is rain expected to start?',
        options: ['Early morning', 'Noon', 'Evening', 'Tomorrow afternoon'],
        correctIndex: 2,
        explanation: 'Line 3: 夕方から雨が降るでしょう (starting from early evening).',
        hintLineIndex: 2,
      },
      {
        id: 'tw-q3',
        prompt: 'What does the forecaster advise bringing?',
        options: ['Sunglasses', 'A thick winter coat', 'A small umbrella', 'A water bottle'],
        correctIndex: 2,
        explanation: 'Line 4: 小さい傘を持ってください (bring a small umbrella).',
        hintLineIndex: 3,
      },
    ],
  },
  {
    id: 'new-classmate',
    title: 'Meeting a New Classmate',
    jpTitle: '新しいクラスメート',
    setting: 'Language School Lounge',
    level: 'N5 · Beginner',
    durationLabel: '22 sec',
    summary: 'Listen to Kenji introduce himself, share his hobby, and suggest a weekend plan.',
    keyVocab: [
      { jp: '出身', reading: 'しゅっしん', meaning: 'hometown / from' },
      { jp: '趣味', reading: 'しゅみ', meaning: 'hobby' },
      { jp: '一緒', reading: 'いっしょ', meaning: 'together' },
    ],
    lines: [
      {
        id: 'nc-1',
        speaker: 'Kenji',
        jp: 'はじめまして、健二です。大阪の出身です。',
        kana: 'はじめまして、けんじ です。おおさかの しゅっしん です。',
        romaji: 'Hajimemashite, Kenji desu. Oosaka no shusshin desu.',
        en: 'Nice to meet you, I am Kenji. I am from Osaka.',
      },
      {
        id: 'nc-2',
        speaker: 'Kenji',
        jp: '趣味は写真を撮ることと、料理です。',
        kana: 'しゅみは しゃしんを とることと、りょうり です。',
        romaji: 'Shumi wa shashin o toru koto to, ryouri desu.',
        en: 'My hobbies are taking photos and cooking.',
      },
      {
        id: 'nc-3',
        speaker: 'Kenji',
        jp: '今度の土曜日に、公園で写真を撮りに行きます。',
        kana: 'こんどの どようびに、こうえんで しゃしんを とりに いきます。',
        romaji: 'Kondo no doyoubi ni, kouen de shashin o tori ni ikimasu.',
        en: 'This Saturday, I am going to take photos at the park.',
      },
      {
        id: 'nc-4',
        speaker: 'Kenji',
        jp: 'よかったら、一緒に行きませんか。',
        kana: 'よかったら、いっしょに いきませんか。',
        romaji: 'Yokattara, issho ni ikimasen ka.',
        en: 'If you like, would you like to go together?',
      },
    ],
    questions: [
      {
        id: 'nc-q1',
        prompt: 'Where is Kenji originally from?',
        options: ['Tokyo', 'Kyoto', 'Osaka', 'Sapporo'],
        correctIndex: 2,
        explanation: 'Line 1: 大阪の出身です (He is from Osaka).',
        hintLineIndex: 0,
      },
      {
        id: 'nc-q2',
        prompt: 'What are Kenji’s two hobbies?',
        options: [
          'Swimming and reading',
          'Taking photos and cooking',
          'Playing guitar and hiking',
          'Watching movies and drawing',
        ],
        correctIndex: 1,
        explanation: 'Line 2: 写真を撮ることと、料理 (taking photos and cooking).',
        hintLineIndex: 1,
      },
      {
        id: 'nc-q3',
        prompt: 'When is Kenji planning to visit the park?',
        options: ['Friday evening', 'This Saturday', 'Next Sunday', 'Tomorrow morning'],
        correctIndex: 1,
        explanation: 'Line 3: 今度の土曜日に (this Saturday).',
        hintLineIndex: 2,
      },
    ],
  },
  {
    id: 'konbini-checkout',
    title: 'Konbini Checkout',
    jpTitle: 'コンビニのレジ',
    setting: 'Convenience Store Register',
    level: 'N5+ · Practical',
    durationLabel: '20 sec',
    summary: 'Practice understanding the fast 3-question combo every Japanese convenience store clerk asks!',
    keyVocab: [
      { jp: '温めますか', reading: 'あたためますか', meaning: 'Shall I warm it up?' },
      { jp: 'お箸', reading: 'おはし', meaning: 'chopsticks' },
      { jp: 'レジ袋', reading: 'れじぶくろ', meaning: 'plastic shopping bag' },
    ],
    lines: [
      {
        id: 'kc-1',
        speaker: 'Clerk',
        jp: 'お弁当は温めますか。',
        kana: 'おべんとうは あたためますか。',
        romaji: 'Obentou wa atatamemasu ka.',
        en: 'Would you like your bento warmed up?',
      },
      {
        id: 'kc-2',
        speaker: 'Customer',
        jp: 'はい、お願いします。',
        kana: 'はい、おねがいします。',
        romaji: 'Hai, onegaishimasu.',
        en: 'Yes, please.',
      },
      {
        id: 'kc-3',
        speaker: 'Clerk',
        jp: 'お箸とレジ袋はご利用ですか。',
        kana: 'おはしと レジぶくろは ごりようですか。',
        romaji: 'Ohashi to rejibukuro wa goriyou desu ka.',
        en: 'Do you need chopsticks and a shopping bag?',
      },
      {
        id: 'kc-4',
        speaker: 'Customer',
        jp: 'お箸だけください。袋は大丈夫です。',
        kana: 'おはしだけ ください。ふくろは だいじょうぶ です。',
        romaji: 'Ohashi dake kudasai. Fukuro wa daijoubu desu.',
        en: 'Just chopsticks, please. I am fine without a bag.',
      },
    ],
    questions: [
      {
        id: 'kc-q1',
        prompt: 'Does the customer want the bento heated up?',
        options: ['Yes', 'No', 'Only half-warmed', 'They did not buy a bento'],
        correctIndex: 0,
        explanation: 'Lines 1–2: The clerk asks お弁当は温めますか and the customer replies はい、お願いします.',
        hintLineIndex: 1,
      },
      {
        id: 'kc-q2',
        prompt: 'What does the customer ask for in Line 4?',
        options: [
          'Both chopsticks and a bag',
          'Only a bag',
          'Only chopsticks',
          'A spoon and a receipt',
        ],
        correctIndex: 2,
        explanation: 'Line 4: お箸だけください (Just chopsticks, please).',
        hintLineIndex: 3,
      },
      {
        id: 'kc-q3',
        prompt: 'What does 「袋は大丈夫です」 mean in this context?',
        options: [
          'The bag is very strong',
          'No thank you, I do not need a bag',
          'Please give me two bags',
          'How much is a bag?',
        ],
        correctIndex: 1,
        explanation: 'In shops, 〇〇は大丈夫です (daijoubu desu) is the natural polite way to decline something.',
        hintLineIndex: 3,
      },
    ],
  },
  {
    id: 'museum-directions',
    title: 'Directions to the Museum',
    jpTitle: '美術館への道案内',
    setting: 'Outside the Station',
    level: 'N5+ · Practical',
    durationLabel: '22 sec',
    summary: 'Follow step-by-step walking directions: straight ahead, turning at the traffic light, and walking time.',
    keyVocab: [
      { jp: 'まっすぐ', reading: 'まっすぐ', meaning: 'straight ahead' },
      { jp: '信号', reading: 'しんごう', meaning: 'traffic light' },
      { jp: '歩いて', reading: 'あるいて', meaning: 'on foot / walking' },
    ],
    lines: [
      {
        id: 'md-1',
        speaker: 'Traveler',
        jp: 'すみません、美術館はどこですか。',
        kana: 'すみません、びじゅつかんは どこですか。',
        romaji: 'Sumimasen, bijutsukan wa doko desu ka.',
        en: 'Excuse me, where is the art museum?',
      },
      {
        id: 'md-2',
        speaker: 'Local',
        jp: 'この道をまっすぐ行ってください。',
        kana: 'この みちを まっすぐ いってください。',
        romaji: 'Kono michi o massugu itte kudasai.',
        en: 'Please go straight down this road.',
      },
      {
        id: 'md-3',
        speaker: 'Local',
        jp: '二つ目の信号を右に曲がると、左に見えますよ。',
        kana: 'ふたつめの しんごうを みぎに まがると、ひだりに みえますよ。',
        romaji: 'Futatsume no shingou o migi ni magaru to, hidari ni miemasu yo.',
        en: 'When you turn right at the second traffic light, you will see it on your left.',
      },
      {
        id: 'md-4',
        speaker: 'Local',
        jp: 'ここから歩いて五分くらいです。',
        kana: 'ここから あるいて ごふんくらい です。',
        romaji: 'Koko kara aruite gofun kurai desu.',
        en: 'It is about a five-minute walk from here.',
      },
    ],
    questions: [
      {
        id: 'md-q1',
        prompt: 'Which traffic light should the traveler turn at?',
        options: ['The first traffic light', 'The second traffic light', 'The third traffic light', 'No turns needed'],
        correctIndex: 1,
        explanation: 'Line 3: 二つ目の信号 (futatsume no shingou = the second traffic light).',
        hintLineIndex: 2,
      },
      {
        id: 'md-q2',
        prompt: 'Which direction do they turn at that light?',
        options: ['Turn left', 'Turn right', 'Go back', 'Take the stairs'],
        correctIndex: 1,
        explanation: 'Line 3: 右に曲がる (migi ni magaru = turn right).',
        hintLineIndex: 2,
      },
      {
        id: 'md-q3',
        prompt: 'How long is the walk from there?',
        options: ['About 2 minutes', 'About 5 minutes', 'About 15 minutes', 'About 30 minutes'],
        correctIndex: 1,
        explanation: 'Line 4: 歩いて五分くらいです (about a 5-minute walk).',
        hintLineIndex: 3,
      },
    ],
  },
];
