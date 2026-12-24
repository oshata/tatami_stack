import { KanjiExampleWord } from '../types';

export const KANJI_EXAMPLES: Record<string, KanjiExampleWord[]> = {
  // Kanji 1 — Numbers
  '一': [
    { word: '一つ', reading: 'ひとつ', romaji: 'hitotsu', meaning: 'one thing' },
    { word: '一日', reading: 'ついたち', romaji: 'tsuitachi', meaning: 'first day of month' },
  ],
  '二': [
    { word: '二つ', reading: 'ふたつ', romaji: 'futatsu', meaning: 'two things' },
    { word: '二月', reading: 'にがつ', romaji: 'nigatsu', meaning: 'February' },
  ],
  '三': [
    { word: '三つ', reading: 'みっつ', romaji: 'mittsu', meaning: 'three things' },
    { word: '三月', reading: 'さんがつ', romaji: 'sangatsu', meaning: 'March' },
  ],
  '四': [
    { word: '四つ', reading: 'よっつ', romaji: 'yottsu', meaning: 'four things' },
    { word: '四月', reading: 'しがつ', romaji: 'shigatsu', meaning: 'April' },
  ],
  '五': [
    { word: '五つ', reading: 'いつつ', romaji: 'itsutsu', meaning: 'five things' },
    { word: '五月', reading: 'ごがつ', romaji: 'gogatsu', meaning: 'May' },
  ],
  '六': [
    { word: '六つ', reading: 'むっつ', romaji: 'muttsu', meaning: 'six things' },
    { word: '六月', reading: 'ろくがつ', romaji: 'rokugatsu', meaning: 'June' },
  ],
  '七': [
    { word: '七つ', reading: 'ななつ', romaji: 'nanatsu', meaning: 'seven things' },
    { word: '七月', reading: 'しちがつ', romaji: 'shichigatsu', meaning: 'July' },
  ],
  '八': [
    { word: '八つ', reading: 'やっつ', romaji: 'yattsu', meaning: 'eight things' },
    { word: '八月', reading: 'はちがつ', romaji: 'hachigatsu', meaning: 'August' },
  ],
  '九': [
    { word: '九つ', reading: 'ここのつ', romaji: 'kokonotsu', meaning: 'nine things' },
    { word: '九月', reading: 'くがつ', romaji: 'kugatsu', meaning: 'September' },
  ],
  '十': [
    { word: '十月', reading: 'じゅうがつ', romaji: 'juugatsu', meaning: 'October' },
    { word: '十分', reading: 'じゅっぷん', romaji: 'juppun', meaning: 'ten minutes' },
  ],
  // Time / Elements
  '日': [
    { word: '日本', reading: 'にほん', romaji: 'nihon', meaning: 'Japan' },
    { word: '毎日', reading: 'まいにち', romaji: 'mainichi', meaning: 'every day' },
  ],
  '月': [
    { word: '月曜日', reading: 'げつようび', romaji: 'getsuyoubi', meaning: 'Monday' },
    { word: '今月', reading: 'こんげつ', romaji: 'kongetsu', meaning: 'this month' },
  ],
  '火': [
    { word: '火曜日', reading: 'かようび', romaji: 'kayoubi', meaning: 'Tuesday' },
    { word: '花火', reading: 'はなび', romaji: 'hanabi', meaning: 'fireworks' },
  ],
  '水': [
    { word: '水曜日', reading: 'すいようび', romaji: 'suiyoubi', meaning: 'Wednesday' },
    { word: 'お水', reading: 'おみず', romaji: 'omizu', meaning: 'water' },
  ],
  '木': [
    { word: '木曜日', reading: 'もくようび', romaji: 'mokuyoubi', meaning: 'Thursday' },
    { word: '大木', reading: 'たいぼく', romaji: 'taiboku', meaning: 'large tree' },
  ],
  '金': [
    { word: 'お金', reading: 'おかね', romaji: 'okane', meaning: 'money' },
    { word: '金曜日', reading: 'きんようび', romaji: 'kinyoubi', meaning: 'Friday' },
  ],
  '土': [
    { word: '土曜日', reading: 'どようび', romaji: 'doyoubi', meaning: 'Saturday' },
    { word: '土地', reading: 'とち', romaji: 'tochi', meaning: 'land / plot' },
  ],
  '年': [
    { word: '今年', reading: 'ことし', romaji: 'kotoshi', meaning: 'this year' },
    { word: '来年', reading: 'らいねん', romaji: 'rainen', meaning: 'next year' },
  ],
  '時': [
    { word: '時間', reading: 'じかん', romaji: 'jikan', meaning: 'time / hour' },
    { word: '時々', reading: 'ときどき', romaji: 'tokidoki', meaning: 'sometimes' },
  ],
  '分': [
    { word: '分かる', reading: 'わかる', romaji: 'wakaru', meaning: 'to understand' },
    { word: '五分', reading: 'ごふん', romaji: 'gofun', meaning: 'five minutes' },
  ],
  // Nature
  '山': [
    { word: '富士山', reading: 'ふじさん', romaji: 'fujisan', meaning: 'Mount Fuji' },
    { word: '火山', reading: 'かざん', romaji: 'kazan', meaning: 'volcano' },
  ],
  '川': [
    { word: '川口', reading: 'かわぐち', romaji: 'kawaguchi', meaning: 'river mouth' },
    { word: '山川', reading: 'やまかわ', romaji: 'yamakawa', meaning: 'mountains and rivers' },
  ],
  '田': [
    { word: '田んぼ', reading: 'たんぼ', romaji: 'tanbo', meaning: 'rice paddy' },
    { word: '水田', reading: 'すいでん', romaji: 'suiden', meaning: 'wet rice field' },
  ],
  '花': [
    { word: '花見', reading: 'はなみ', romaji: 'hanami', meaning: 'flower viewing' },
    { word: '花火', reading: 'はなび', romaji: 'hanabi', meaning: 'fireworks' },
  ],
  '雨': [
    { word: '大雨', reading: 'おおあめ', romaji: 'ooame', meaning: 'heavy rain' },
    { word: '雨天', reading: 'うてん', romaji: 'uten', meaning: 'rainy weather' },
  ],
  '天': [
    { word: '天気', reading: 'てんき', romaji: 'tenki', meaning: 'weather' },
    { word: '天国', reading: 'てんごく', romaji: 'tengoku', meaning: 'heaven' },
  ],
  '気': [
    { word: '元気', reading: 'げんき', romaji: 'genki', meaning: 'energetic / well' },
    { word: '人気', reading: 'にんき', romaji: 'ninki', meaning: 'popular' },
  ],
  '空': [
    { word: '青空', reading: 'あおぞら', romaji: 'aozora', meaning: 'blue sky' },
    { word: '空港', reading: 'くうこう', romaji: 'kuukou', meaning: 'airport' },
  ],
  '海': [
    { word: '海外', reading: 'かいがい', romaji: 'kaigai', meaning: 'overseas' },
    { word: '海水', reading: 'かいすい', romaji: 'kaisui', meaning: 'seawater' },
  ],
  '風': [
    { word: '台風', reading: 'たいふう', romaji: 'taifuu', meaning: 'typhoon' },
    { word: '風邪', reading: 'かぜ', romaji: 'kaze', meaning: 'a cold (illness)' },
  ],
  // Body & People
  '人': [
    { word: '日本人', reading: 'にほんじん', romaji: 'nihonjin', meaning: 'Japanese person' },
    { word: '大人', reading: 'おとな', romaji: 'otona', meaning: 'adult' },
  ],
  '子': [
    { word: '子ども', reading: 'こども', romaji: 'kodomo', meaning: 'child' },
    { word: '女の子', reading: 'おんなのこ', romaji: 'onnanoko', meaning: 'girl' },
  ],
  '女': [
    { word: '女性', reading: 'じょせい', romaji: 'josei', meaning: 'woman / female' },
    { word: '彼女', reading: 'かのじょ', romaji: 'kanojo', meaning: 'she / girlfriend' },
  ],
  '男': [
    { word: '男性', reading: 'だんせい', romaji: 'dansei', meaning: 'man / male' },
    { word: '男の子', reading: 'おとこのこ', romaji: 'otokonoko', meaning: 'boy' },
  ],
  '目': [
    { word: '目的', reading: 'もくてき', romaji: 'mokuteki', meaning: 'purpose / goal' },
    { word: '一目', reading: 'ひとめ', romaji: 'hitome', meaning: 'one glance' },
  ],
  '耳': [
    { word: '早耳', reading: 'はやみみ', romaji: 'hayamimi', meaning: 'sharp ear for news' },
    { word: '耳鼻科', reading: 'じびか', romaji: 'jibika', meaning: 'ENT clinic' },
  ],
  '口': [
    { word: '入口', reading: 'いりぐち', romaji: 'iriguchi', meaning: 'entrance' },
    { word: '出口', reading: 'でぐち', romaji: 'deguchi', meaning: 'exit' },
  ],
  '手': [
    { word: '手紙', reading: 'てがみ', romaji: 'tegami', meaning: 'letter' },
    { word: '上手', reading: 'じょうず', romaji: 'jouzu', meaning: 'skillful' },
  ],
  '足': [
    { word: '遠足', reading: 'えんそく', romaji: 'ensoku', meaning: 'field trip' },
    { word: '足りる', reading: 'たりる', romaji: 'tariru', meaning: 'to be enough' },
  ],
  '心': [
    { word: '安心', reading: 'あんしん', romaji: 'anshin', meaning: 'peace of mind' },
    { word: '中心', reading: 'ちゅうしん', romaji: 'chuushin', meaning: 'center' },
  ],
  // Size / Direction
  '大': [
    { word: '大きい', reading: 'おおきい', romaji: 'ookii', meaning: 'big' },
    { word: '大学', reading: 'だいがく', romaji: 'daigaku', meaning: 'university' },
  ],
  '小': [
    { word: '小さい', reading: 'ちいさい', romaji: 'chiisai', meaning: 'small' },
    { word: '小学校', reading: 'しょうがっこう', romaji: 'shougakkou', meaning: 'elementary school' },
  ],
  '上': [
    { word: '上手', reading: 'じょうず', romaji: 'jouzu', meaning: 'good at / skillful' },
    { word: '上がる', reading: 'あがる', romaji: 'agaru', meaning: 'to rise / go up' },
  ],
  '下': [
    { word: '地下', reading: 'ちか', romaji: 'chika', meaning: 'underground' },
    { word: '下さい', reading: 'ください', romaji: 'kudasai', meaning: 'please give me' },
  ],
  '左': [
    { word: '左手', reading: 'ひだりて', romaji: 'hidarite', meaning: 'left hand' },
    { word: '左右', reading: 'さゆう', romaji: 'sayuu', meaning: 'left and right' },
  ],
  '右': [
    { word: '右手', reading: 'みぎて', romaji: 'migite', meaning: 'right hand' },
    { word: '右側', reading: 'みぎがわ', romaji: 'migigawa', meaning: 'right side' },
  ],
  '中': [
    { word: '中学', reading: 'ちゅうがく', romaji: 'chuugaku', meaning: 'middle school' },
    { word: '一日中', reading: 'いちにちじゅう', romaji: 'ichinichijuu', meaning: 'all day long' },
  ],
  '外': [
    { word: '外国', reading: 'がいこく', romaji: 'gaikoku', meaning: 'foreign country' },
    { word: '外出', reading: 'がいしゅつ', romaji: 'gaishutsu', meaning: 'going out' },
  ],
  '前': [
    { word: '名前', reading: 'なまえ', romaji: 'namae', meaning: 'name' },
    { word: '午前', reading: 'ごぜん', romaji: 'gozen', meaning: 'morning / a.m.' },
  ],
  '後': [
    { word: '午後', reading: 'ごご', romaji: 'gogo', meaning: 'afternoon / p.m.' },
    { word: '後ろ', reading: 'うしろ', romaji: 'ushiro', meaning: 'behind / back' },
  ],
  // Kanji 2 — Basic Actions
  '見': [
    { word: '見る', reading: 'みる', romaji: 'miru', meaning: 'to see / watch' },
    { word: '意見', reading: 'いけん', romaji: 'iken', meaning: 'opinion' },
  ],
  '行': [
    { word: '行く', reading: 'いく', romaji: 'iku', meaning: 'to go' },
    { word: '旅行', reading: 'りょこう', romaji: 'ryokou', meaning: 'travel / trip' },
  ],
  '来': [
    { word: '来る', reading: 'くる', romaji: 'kuru', meaning: 'to come' },
    { word: '来週', reading: 'らいしゅう', romaji: 'raishuu', meaning: 'next week' },
  ],
  '食': [
    { word: '食べる', reading: 'たべる', romaji: 'taberu', meaning: 'to eat' },
    { word: '食事', reading: 'しょくじ', romaji: 'shokuji', meaning: 'meal' },
  ],
  '飲': [
    { word: '飲む', reading: 'のむ', romaji: 'nomu', meaning: 'to drink' },
    { word: '飲み物', reading: 'のみもの', romaji: 'nomimono', meaning: 'beverage' },
  ],
  '買': [
    { word: '買う', reading: 'かう', romaji: 'kau', meaning: 'to buy' },
    { word: '買い物', reading: 'かいもの', romaji: 'kaimono', meaning: 'shopping' },
  ],
  '書': [
    { word: '書く', reading: 'かく', romaji: 'kaku', meaning: 'to write' },
    { word: '辞書', reading: 'じしょ', romaji: 'jisho', meaning: 'dictionary' },
  ],
  '読': [
    { word: '読む', reading: 'よむ', romaji: 'yomu', meaning: 'to read' },
    { word: '読書', reading: 'どくしょ', romaji: 'dokusho', meaning: 'reading books' },
  ],
  '話': [
    { word: '話す', reading: 'はなす', romaji: 'hanasu', meaning: 'to speak' },
    { word: '電話', reading: 'でんわ', romaji: 'denwa', meaning: 'telephone' },
  ],
  '聞': [
    { word: '聞く', reading: 'きく', romaji: 'kiku', meaning: 'to listen / ask' },
    { word: '新聞', reading: 'しんぶん', romaji: 'shinbun', meaning: 'newspaper' },
  ],
  // Movement & States
  '立': [
    { word: '立つ', reading: 'たつ', romaji: 'tatsu', meaning: 'to stand' },
    { word: '立派', reading: 'りっぱ', romaji: 'rippa', meaning: 'splendid / fine' },
  ],
  '休': [
    { word: '休む', reading: 'やすむ', romaji: 'yasumu', meaning: 'to rest' },
    { word: '休日', reading: 'きゅうじつ', romaji: 'kyuujitsu', meaning: 'holiday' },
  ],
  '出': [
    { word: '出る', reading: 'でる', romaji: 'deru', meaning: 'to leave / exit' },
    { word: '出発', reading: 'しゅっぱつ', romaji: 'shuppatsu', meaning: 'departure' },
  ],
  '入': [
    { word: '入る', reading: 'はいる', romaji: 'hairu', meaning: 'to enter' },
    { word: '入口', reading: 'いりぐち', romaji: 'iriguchi', meaning: 'entrance' },
  ],
  '会': [
    { word: '会う', reading: 'あう', romaji: 'au', meaning: 'to meet' },
    { word: '会社', reading: 'かいしゃ', romaji: 'kaisha', meaning: 'company' },
  ],
  '言': [
    { word: '言う', reading: 'いう', romaji: 'iu', meaning: 'to say' },
    { word: '言葉', reading: 'ことば', romaji: 'kotoba', meaning: 'word / language' },
  ],
  '生': [
    { word: '学生', reading: 'がくせい', romaji: 'gakusei', meaning: 'student' },
    { word: '先生', reading: 'せんせい', romaji: 'sensei', meaning: 'teacher' },
  ],
  '思': [
    { word: '思う', reading: 'おもう', romaji: 'omou', meaning: 'to think' },
    { word: '思い出', reading: 'おもいで', romaji: 'omoide', meaning: 'memory' },
  ],
  '作': [
    { word: '作る', reading: 'つくる', romaji: 'tsukuru', meaning: 'to make' },
    { word: '作文', reading: 'さくぶん', romaji: 'sakubun', meaning: 'essay' },
  ],
  '走': [
    { word: '走る', reading: 'はしる', romaji: 'hashiru', meaning: 'to run' },
    { word: '競走', reading: 'きょうそう', romaji: 'kyousou', meaning: 'race' },
  ],
  // Opposites & Colors
  '新': [
    { word: '新しい', reading: 'あたらしい', romaji: 'atarashii', meaning: 'new' },
    { word: '新聞', reading: 'しんぶん', romaji: 'shinbun', meaning: 'newspaper' },
  ],
  '古': [
    { word: '古い', reading: 'ふるい', romaji: 'furui', meaning: 'old (things)' },
    { word: '中古', reading: 'ちゅうこ', romaji: 'chuuko', meaning: 'secondhand' },
  ],
  '高': [
    { word: '高い', reading: 'たかい', romaji: 'takai', meaning: 'tall / expensive' },
    { word: '高校', reading: 'こうこう', romaji: 'koukou', meaning: 'high school' },
  ],
  '安': [
    { word: '安い', reading: 'やすい', romaji: 'yasui', meaning: 'inexpensive' },
    { word: '安全', reading: 'あんぜん', romaji: 'anzen', meaning: 'safety' },
  ],
  '多': [
    { word: '多い', reading: 'おおい', romaji: 'ooi', meaning: 'many / much' },
    { word: '多分', reading: 'たぶん', romaji: 'tabun', meaning: 'probably' },
  ],
  '少': [
    { word: '少し', reading: 'すこし', romaji: 'sukoshi', meaning: 'a little' },
    { word: '少年', reading: 'しょうねん', romaji: 'shounen', meaning: 'boy / youth' },
  ],
  '長': [
    { word: '長い', reading: 'ながい', romaji: 'nagai', meaning: 'long' },
    { word: '社長', reading: 'しゃちょう', romaji: 'shachou', meaning: 'company president' },
  ],
  '白': [
    { word: '白い', reading: 'しろい', romaji: 'shiroi', meaning: 'white' },
    { word: '面白い', reading: 'おもしろい', romaji: 'omoshiroi', meaning: 'interesting' },
  ],
  '黒': [
    { word: '黒い', reading: 'くろい', romaji: 'kuroi', meaning: 'black' },
    { word: '白黒', reading: 'しろくろ', romaji: 'shirokuro', meaning: 'black and white' },
  ],
  '赤': [
    { word: '赤い', reading: 'あかい', romaji: 'akai', meaning: 'red' },
    { word: '赤ちゃん', reading: 'あかちゃん', romaji: 'akachan', meaning: 'baby' },
  ],
  // Places & Infrastructure
  '学': [
    { word: '学校', reading: 'がっこう', romaji: 'gakkou', meaning: 'school' },
    { word: '学ぶ', reading: 'まなぶ', romaji: 'manabu', meaning: 'to learn' },
  ],
  '校': [
    { word: '学校', reading: 'がっこう', romaji: 'gakkou', meaning: 'school' },
    { word: '校長', reading: 'こうちょう', romaji: 'kouchou', meaning: 'principal' },
  ],
  '国': [
    { word: '外国', reading: 'がいこく', romaji: 'gaikoku', meaning: 'foreign country' },
    { word: '中国', reading: 'ちゅうごく', romaji: 'chuugoku', meaning: 'China' },
  ],
  '店': [
    { word: 'お店', reading: 'おみせ', romaji: 'omise', meaning: 'shop / store' },
    { word: '店員', reading: 'てんいん', romaji: 'tenin', meaning: 'store clerk' },
  ],
  '社': [
    { word: '会社', reading: 'かいしゃ', romaji: 'kaisha', meaning: 'company' },
    { word: '神社', reading: 'じんじゃ', romaji: 'jinja', meaning: 'Shinto shrine' },
  ],
  '道': [
    { word: '水道', reading: 'すいどう', romaji: 'suidou', meaning: 'water supply' },
    { word: '茶道', reading: 'さどう', romaji: 'sadou', meaning: 'tea ceremony' },
  ],
  '間': [
    { word: '時間', reading: 'じかん', romaji: 'jikan', meaning: 'time' },
    { word: '人間', reading: 'にんげん', romaji: 'ningen', meaning: 'human being' },
  ],
  // People & Time
  '父': [
    { word: 'お父さん', reading: 'おとうさん', romaji: 'otousan', meaning: 'father' },
    { word: '父母', reading: 'ふぼ', romaji: 'fubo', meaning: 'parents' },
  ],
  '母': [
    { word: 'お母さん', reading: 'おかあさん', romaji: 'okaasan', meaning: 'mother' },
    { word: '母国', reading: 'ぼこく', romaji: 'bokoku', meaning: 'home country' },
  ],
  '友': [
    { word: '友達', reading: 'ともだち', romaji: 'tomodachi', meaning: 'friend' },
    { word: '親友', reading: 'しんゆう', romaji: 'shinyuu', meaning: 'best friend' },
  ],
  '半': [
    { word: '半分', reading: 'はんぶん', romaji: 'hanbun', meaning: 'half' },
    { word: '半年', reading: 'はんとし', romaji: 'hantoshi', meaning: 'half a year' },
  ],
  '今': [
    { word: '今日', reading: 'きょう', romaji: 'kyou', meaning: 'today' },
    { word: '今朝', reading: 'けさ', romaji: 'kesa', meaning: 'this morning' },
  ],
  '毎': [
    { word: '毎日', reading: 'まいにち', romaji: 'mainichi', meaning: 'every day' },
    { word: '毎年', reading: 'まいとし', romaji: 'maitoshi', meaning: 'every year' },
  ],
  '午': [
    { word: '午前', reading: 'ごぜん', romaji: 'gozen', meaning: 'a.m. / morning' },
    { word: '午後', reading: 'ごご', romaji: 'gogo', meaning: 'p.m. / afternoon' },
  ],
  // Kanji 3 — Seasons, Weather, Body, Daily Verbs
  '春': [
    { word: '春休み', reading: 'はるやすみ', romaji: 'haruyasumi', meaning: 'spring break' },
    { word: '青春', reading: 'せいしゅん', romaji: 'seishun', meaning: 'youth' },
  ],
  '夏': [
    { word: '夏休み', reading: 'なつやすみ', romaji: 'natsuyasumi', meaning: 'summer vacation' },
    { word: '真夏', reading: 'まなつ', romaji: 'manatsu', meaning: 'midsummer' },
  ],
  '秋': [
    { word: '秋風', reading: 'あきかぜ', romaji: 'akikaze', meaning: 'autumn breeze' },
    { word: '春秋', reading: 'しゅんじゅう', romaji: 'shunjuu', meaning: 'spring and autumn' },
  ],
  '冬': [
    { word: '冬休み', reading: 'ふゆやすみ', romaji: 'fuyuyasumi', meaning: 'winter break' },
    { word: '真冬', reading: 'まふゆ', romaji: 'mafuyu', meaning: 'midwinter' },
  ],
  '雪': [
    { word: '大雪', reading: 'おおゆき', romaji: 'ooyuki', meaning: 'heavy snow' },
    { word: '雪国', reading: 'ゆきぐに', romaji: 'yukiguni', meaning: 'snow country' },
  ],
  '体': [
    { word: '体重', reading: 'たいじゅう', romaji: 'taijuu', meaning: 'body weight' },
    { word: '体育', reading: 'たいいく', romaji: 'taiiku', meaning: 'physical education' },
  ],
  '首': [
    { word: '手首', reading: 'てくび', romaji: 'tekubi', meaning: 'wrist' },
    { word: '首都', reading: 'しゅと', romaji: 'shuto', meaning: 'capital city' },
  ],
  '帰': [
    { word: '帰る', reading: 'かえる', romaji: 'kaeru', meaning: 'to return home' },
    { word: '帰国', reading: 'きこく', romaji: 'kikoku', meaning: 'returning to home country' },
  ],
  '待': [
    { word: '待つ', reading: 'まつ', romaji: 'matsu', meaning: 'to wait' },
    { word: '期待', reading: 'きたい', romaji: 'kitai', meaning: 'expectation' },
  ],
  '持': [
    { word: '持つ', reading: 'もつ', romaji: 'motsu', meaning: 'to hold / have' },
    { word: '気持ち', reading: 'きもち', romaji: 'kimochi', meaning: 'feeling / mood' },
  ],
  '知': [
    { word: '知る', reading: 'しる', romaji: 'shiru', meaning: 'to know' },
    { word: '知識', reading: 'ちしき', romaji: 'chishiki', meaning: 'knowledge' },
  ],
  // Kanji 4 — City, Food, Study, Conditions
  '車': [
    { word: '電車', reading: 'でんしゃ', romaji: 'densha', meaning: 'train' },
    { word: '自転車', reading: 'じてんしゃ', romaji: 'jitensha', meaning: 'bicycle' },
  ],
  '駅': [
    { word: '駅前', reading: 'えきまえ', romaji: 'ekimae', meaning: 'in front of the station' },
    { word: '東京駅', reading: 'とうきょうえき', romaji: 'toukyoueki', meaning: 'Tokyo Station' },
  ],
  '町': [
    { word: '下町', reading: 'したまち', romaji: 'shitamachi', meaning: 'traditional downtown' },
    { word: '町長', reading: 'ちょうちょう', romaji: 'chouchou', meaning: 'town mayor' },
  ],
  '旅': [
    { word: '旅行', reading: 'りょこう', romaji: 'ryokou', meaning: 'travel / trip' },
    { word: '旅館', reading: 'りょかん', romaji: 'ryokan', meaning: 'Japanese inn' },
  ],
  '肉': [
    { word: '牛肉', reading: 'ぎゅうにく', romaji: 'gyuuniku', meaning: 'beef' },
    { word: '焼肉', reading: 'やきにく', romaji: 'yakiniku', meaning: 'grilled meat' },
  ],
  '魚': [
    { word: '金魚', reading: 'きんぎょ', romaji: 'kingyo', meaning: 'goldfish' },
    { word: '焼魚', reading: 'やきざかな', romaji: 'yakizakana', meaning: 'grilled fish' },
  ],
  '米': [
    { word: 'お米', reading: 'おこめ', romaji: 'okome', meaning: 'uncooked rice' },
    { word: '米国', reading: 'べいこく', romaji: 'beikoku', meaning: 'United States' },
  ],
  '茶': [
    { word: 'お茶', reading: 'おちゃ', romaji: 'ocha', meaning: 'tea' },
    { word: '抹茶', reading: 'まっちゃ', romaji: 'matcha', meaning: 'matcha green tea' },
  ],
  '牛': [
    { word: '牛乳', reading: 'ぎゅうにゅう', romaji: 'gyuunyuu', meaning: 'milk' },
    { word: '牛肉', reading: 'ぎゅうにく', romaji: 'gyuuniku', meaning: 'beef' },
  ],
  '字': [
    { word: '漢字', reading: 'かんじ', romaji: 'kanji', meaning: 'kanji character' },
    { word: '文字', reading: 'もじ', romaji: 'moji', meaning: 'letter / character' },
  ],
  '漢': [
    { word: '漢字', reading: 'かんじ', romaji: 'kanji', meaning: 'kanji character' },
    { word: '漢和辞典', reading: 'かんわじてん', romaji: 'kanwajiten', meaning: 'kanji dictionary' },
  ],
  '紙': [
    { word: '手紙', reading: 'てがみ', romaji: 'tegami', meaning: 'letter' },
    { word: '折り紙', reading: 'おりがみ', romaji: 'origami', meaning: 'origami' },
  ],
  '働': [
    { word: '働く', reading: 'はたらく', romaji: 'hataraku', meaning: 'to work' },
    { word: '労働', reading: 'ろうどう', romaji: 'roudou', meaning: 'labor / work' },
  ],
  '勉': [
    { word: '勉強', reading: 'べんきょう', romaji: 'benkyou', meaning: 'study' },
    { word: '勤勉', reading: 'きんべん', romaji: 'kinben', meaning: 'diligent' },
  ],
  '強': [
    { word: '強い', reading: 'つよい', romaji: 'tsuyoi', meaning: 'strong' },
    { word: '勉強', reading: 'べんきょう', romaji: 'benkyou', meaning: 'study' },
  ],
  '弱': [
    { word: '弱い', reading: 'よわい', romaji: 'yowai', meaning: 'weak' },
    { word: '弱点', reading: 'じゃくてん', romaji: 'jakuten', meaning: 'weak point' },
  ],
  '早': [
    { word: '早い', reading: 'はやい', romaji: 'hayai', meaning: 'early' },
    { word: '早朝', reading: 'そうちょう', romaji: 'souchou', meaning: 'early morning' },
  ],
  '近': [
    { word: '近い', reading: 'ちかい', romaji: 'chikai', meaning: 'near / close' },
    { word: '最近', reading: 'さいきん', romaji: 'saikin', meaning: 'recently' },
  ],
  '遠': [
    { word: '遠い', reading: 'とおい', romaji: 'tooi', meaning: 'far' },
    { word: '遠足', reading: 'えんそく', romaji: 'ensoku', meaning: 'excursion / field trip' },
  ],
};

export function getKanjiExamples(char?: string): KanjiExampleWord[] {
  if (!char) return [];
  return KANJI_EXAMPLES[char] ?? [];
}
