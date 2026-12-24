import { KanaScript, romajiToKana } from '../utils/kanaIme';

export type ImeTrackId = 'sokuon' | 'nasal-n' | 'yoon' | 'katakana-long' | 'phrases';

export interface ImePrompt {
  id: string;
  track: ImeTrackId;
  script: KanaScript;
  display: string;
  targetKana: string;
  sampleRomaji: string;
  meaning: string;
  ruleTip: string;
}

export interface ImeTrackMeta {
  id: ImeTrackId;
  title: string;
  badge: string;
  description: string;
}

export const IME_TRACKS: ImeTrackMeta[] = [
  {
    id: 'sokuon',
    title: 'Double Consonants (っ)',
    badge: 'tt / kk / pp',
    description: 'Master small っ by doubling the next consonant (e.g., kitte → きって, matcha → まっちゃ).',
  },
  {
    id: 'nasal-n',
    title: 'Nasal ん Rules',
    badge: 'nn vs n',
    description: 'Learn when a single n becomes ん automatically vs. when you must type nn.',
  },
  {
    id: 'yoon',
    title: 'Small ゃ・ゅ・ょ Combos',
    badge: 'kyo / sha / ryu',
    description: 'Type fluid contracted glides like Toukyou, shashin, and byouin cleanly.',
  },
  {
    id: 'katakana-long',
    title: 'Katakana & Long Vowels',
    badge: 'ー dash',
    description: 'Type everyday loanwords using "-" for the long vowel bar ー (ko-hi- → コーヒー).',
  },
  {
    id: 'phrases',
    title: 'Everyday Phrases',
    badge: 'Full Sentences',
    description: 'Build real typing speed and accuracy on full polite Japanese expressions.',
  },
];

export const IME_PROMPTS: ImePrompt[] = [
  // 1. Sokuon (っ)
  {
    id: 'ime-s1',
    track: 'sokuon',
    script: 'hiragana',
    display: '切手',
    targetKana: 'きって',
    sampleRomaji: 'kitte',
    meaning: 'postage stamp',
    ruleTip: 'Double the "t" (tt) to produce the small pause っ.',
  },
  {
    id: 'ime-s2',
    track: 'sokuon',
    script: 'hiragana',
    display: '切符',
    targetKana: 'きっぷ',
    sampleRomaji: 'kippu',
    meaning: 'train ticket',
    ruleTip: 'Double the "p" (pp) for っぷ.',
  },
  {
    id: 'ime-s3',
    track: 'sokuon',
    script: 'hiragana',
    display: '雑誌',
    targetKana: 'ざっし',
    sampleRomaji: 'zasshi',
    meaning: 'magazine',
    ruleTip: 'Double the "s" before "shi" (sshi → っし).',
  },
  {
    id: 'ime-s4',
    track: 'sokuon',
    script: 'hiragana',
    display: '抹茶',
    targetKana: 'まっちゃ',
    sampleRomaji: 'matcha',
    meaning: 'matcha green tea',
    ruleTip: 'Type "tch" (matcha) or "cch" (maccha) to create っちゃ.',
  },
  {
    id: 'ime-s5',
    track: 'sokuon',
    script: 'hiragana',
    display: '日記',
    targetKana: 'にっき',
    sampleRomaji: 'nikki',
    meaning: 'diary',
    ruleTip: 'Double the "k" (kk) to insert っ before き.',
  },
  {
    id: 'ime-s6',
    track: 'sokuon',
    script: 'hiragana',
    display: '学校',
    targetKana: 'がっこう',
    sampleRomaji: 'gakkou',
    meaning: 'school',
    ruleTip: 'Combines double "k" (っこう) with long vowel "ou".',
  },
  {
    id: 'ime-s7',
    track: 'sokuon',
    script: 'hiragana',
    display: 'いっぱい',
    targetKana: 'いっぱい',
    sampleRomaji: 'ippai',
    meaning: 'one cup / full',
    ruleTip: 'Double "p" (ppai) for っぱい.',
  },
  {
    id: 'ime-s8',
    track: 'sokuon',
    script: 'hiragana',
    display: '結婚',
    targetKana: 'けっこん',
    sampleRomaji: 'kekkonn',
    meaning: 'marriage',
    ruleTip: 'Double "k" for っこ, and type "nn" at the end to lock final ん.',
  },

  // 2. Nasal ん Rules
  {
    id: 'ime-n1',
    track: 'nasal-n',
    script: 'hiragana',
    display: '天気',
    targetKana: 'てんき',
    sampleRomaji: 'tenki',
    meaning: 'weather',
    ruleTip: 'Before a consonant like "k", a single "n" automatically becomes ん!',
  },
  {
    id: 'ime-n2',
    track: 'nasal-n',
    script: 'hiragana',
    display: '電車',
    targetKana: 'でんしゃ',
    sampleRomaji: 'densha',
    meaning: 'train',
    ruleTip: 'Single "n" before "sh" converts straight to ん.',
  },
  {
    id: 'ime-n3',
    track: 'nasal-n',
    script: 'hiragana',
    display: '日本語',
    targetKana: 'にほんご',
    sampleRomaji: 'nihongo',
    meaning: 'Japanese language',
    ruleTip: 'Single "n" before "g" converts cleanly to ん.',
  },
  {
    id: 'ime-n4',
    track: 'nasal-n',
    script: 'hiragana',
    display: '新幹線',
    targetKana: 'しんかんせん',
    sampleRomaji: 'shinkansenn',
    meaning: 'bullet train',
    ruleTip: 'First two "n"s auto-convert before k/s; end with "nn" for final ん.',
  },
  {
    id: 'ime-n5',
    track: 'nasal-n',
    script: 'hiragana',
    display: 'こんばんは',
    targetKana: 'こんばんは',
    sampleRomaji: 'konbanha',
    meaning: 'good evening',
    ruleTip: 'Notice the polite topic ending is spelled with は ("ha") in kana!',
  },
  {
    id: 'ime-n6',
    track: 'nasal-n',
    script: 'hiragana',
    display: '温泉',
    targetKana: 'おんせん',
    sampleRomaji: 'onsenn',
    meaning: 'hot spring',
    ruleTip: 'Middle "n" auto-converts before "s"; type "nn" at the end.',
  },
  {
    id: 'ime-n7',
    track: 'nasal-n',
    script: 'hiragana',
    display: '乾杯',
    targetKana: 'かんぱい',
    sampleRomaji: 'kanpai',
    meaning: 'cheers!',
    ruleTip: 'Type "kanpai" (with "n", not "m") on a Japanese IME.',
  },
  {
    id: 'ime-n8',
    track: 'nasal-n',
    script: 'hiragana',
    display: 'こんにちは',
    targetKana: 'こんにちは',
    sampleRomaji: 'konnnichiha',
    meaning: 'hello',
    ruleTip: 'Before another "n" (に), type "nn" first (konnnichiha → こんにちは)!',
  },

  // 3. Small ゃ・ゅ・ょ Combos
  {
    id: 'ime-y1',
    track: 'yoon',
    script: 'hiragana',
    display: '東京',
    targetKana: 'とうきょう',
    sampleRomaji: 'toukyou',
    meaning: 'Tokyo',
    ruleTip: 'Type "kyo" for きょ and remember both long vowels end in "u" (ou).',
  },
  {
    id: 'ime-y2',
    track: 'yoon',
    script: 'hiragana',
    display: '写真',
    targetKana: 'しゃしん',
    sampleRomaji: 'shashinn',
    meaning: 'photograph',
    ruleTip: 'Type "sha" (or "sya") for しゃ, and finish with "nn".',
  },
  {
    id: 'ime-y3',
    track: 'yoon',
    script: 'hiragana',
    display: '旅行',
    targetKana: 'りょこう',
    sampleRomaji: 'ryokou',
    meaning: 'travel / trip',
    ruleTip: 'Type "ryo" for りょ, then "kou" for こう.',
  },
  {
    id: 'ime-y4',
    track: 'yoon',
    script: 'hiragana',
    display: '病院',
    targetKana: 'びょういん',
    sampleRomaji: 'byouinn',
    meaning: 'hospital',
    ruleTip: 'Long vowel "byou" (びょう) — without the "u" it would mean beauty salon!',
  },
  {
    id: 'ime-y5',
    track: 'yoon',
    script: 'hiragana',
    display: 'お茶',
    targetKana: 'おちゃ',
    sampleRomaji: 'ocha',
    meaning: 'green tea',
    ruleTip: 'Type "cha" (or "tya") for ちゃ.',
  },
  {
    id: 'ime-y6',
    track: 'yoon',
    script: 'hiragana',
    display: '住所',
    targetKana: 'じゅうしょ',
    sampleRomaji: 'juusho',
    meaning: 'street address',
    ruleTip: 'Type "ju" + "u" for じゅう, then "sho" for しょ.',
  },
  {
    id: 'ime-y7',
    track: 'yoon',
    script: 'hiragana',
    display: '勉強',
    targetKana: 'べんきょう',
    sampleRomaji: 'benkyou',
    meaning: 'study',
    ruleTip: 'Combines nasal ん before k with "kyou" (きょう).',
  },
  {
    id: 'ime-y8',
    track: 'yoon',
    script: 'hiragana',
    display: '図書館',
    targetKana: 'としょかん',
    sampleRomaji: 'toshokann',
    meaning: 'library',
    ruleTip: 'Type "sho" for しょ and end with "nn".',
  },

  // 4. Katakana & Long Vowels
  {
    id: 'ime-k1',
    track: 'katakana-long',
    script: 'katakana',
    display: 'コーヒー',
    targetKana: 'コーヒー',
    sampleRomaji: 'ko-hi-',
    meaning: 'coffee',
    ruleTip: 'Use the hyphen "-" key for each katakana long vowel dash (ー).',
  },
  {
    id: 'ime-k2',
    track: 'katakana-long',
    script: 'katakana',
    display: 'ラーメン',
    targetKana: 'ラーメン',
    sampleRomaji: 'ra-menn',
    meaning: 'ramen',
    ruleTip: 'Type "ra-" for ラー and "menn" for メン.',
  },
  {
    id: 'ime-k3',
    track: 'katakana-long',
    script: 'katakana',
    display: 'タクシー',
    targetKana: 'タクシー',
    sampleRomaji: 'takushi-',
    meaning: 'taxi',
    ruleTip: 'End with "shi-" for シー.',
  },
  {
    id: 'ime-k4',
    track: 'katakana-long',
    script: 'katakana',
    display: 'スーパー',
    targetKana: 'スーパー',
    sampleRomaji: 'su-pa-',
    meaning: 'supermarket',
    ruleTip: 'Two long dashes: "su-" + "pa-".',
  },
  {
    id: 'ime-k5',
    track: 'katakana-long',
    script: 'katakana',
    display: 'チョコレート',
    targetKana: 'チョコレート',
    sampleRomaji: 'chokore-to',
    meaning: 'chocolate',
    ruleTip: 'Combines "cho" (チョ) with long dash "re-" (レー).',
  },
  {
    id: 'ime-k6',
    track: 'katakana-long',
    script: 'katakana',
    display: 'アイスクリーム',
    targetKana: 'アイスクリーム',
    sampleRomaji: 'aisukuri-mu',
    meaning: 'ice cream',
    ruleTip: 'Type "ri-" for リー in the middle of the word.',
  },
  {
    id: 'ime-k7',
    track: 'katakana-long',
    script: 'katakana',
    display: 'エレベーター',
    targetKana: 'エレベーター',
    sampleRomaji: 'erebe-ta-',
    meaning: 'elevator',
    ruleTip: 'Two long dashes at the end: "be-" + "ta-".',
  },
  {
    id: 'ime-k8',
    track: 'katakana-long',
    script: 'katakana',
    display: 'スマートフォン',
    targetKana: 'スマートフォン',
    sampleRomaji: 'suma-tofonn',
    meaning: 'smartphone',
    ruleTip: 'Type "fo" for フォ and finish with "nn" for ン.',
  },

  // 5. Everyday Phrases
  {
    id: 'ime-p1',
    track: 'phrases',
    script: 'hiragana',
    display: 'おはようございます',
    targetKana: 'おはようございます',
    sampleRomaji: 'ohayougozaimasu',
    meaning: 'Good morning (polite)',
    ruleTip: 'No spaces needed in Japanese typing — flow smoothly through every syllable.',
  },
  {
    id: 'ime-p2',
    track: 'phrases',
    script: 'hiragana',
    display: 'ありがとうございます',
    targetKana: 'ありがとうございます',
    sampleRomaji: 'arigatougozaimasu',
    meaning: 'Thank you very much',
    ruleTip: 'Watch the long vowel "tou" (とう) in ありがとう.',
  },
  {
    id: 'ime-p3',
    track: 'phrases',
    script: 'hiragana',
    display: 'すみません',
    targetKana: 'すみません',
    sampleRomaji: 'sumimasenn',
    meaning: 'Excuse me / I am sorry',
    ruleTip: 'Finish with "nn" so the trailing ん locks immediately.',
  },
  {
    id: 'ime-p4',
    track: 'phrases',
    script: 'hiragana',
    display: 'おねがいします',
    targetKana: 'おねがいします',
    sampleRomaji: 'onegaishimasu',
    meaning: 'Please (make a request)',
    ruleTip: 'Essential phrase for cafés, taxis, and shops.',
  },
  {
    id: 'ime-p5',
    track: 'phrases',
    script: 'hiragana',
    display: 'いただきます',
    targetKana: 'いただきます',
    sampleRomaji: 'itadakimasu',
    meaning: 'Thank you for the meal (before eating)',
    ruleTip: 'Straightforward alternating consonant-vowel rhythm.',
  },
  {
    id: 'ime-p6',
    track: 'phrases',
    script: 'hiragana',
    display: 'だいじょうぶです',
    targetKana: 'だいじょうぶです',
    sampleRomaji: 'daijoubudesu',
    meaning: 'It is okay / I am fine',
    ruleTip: 'Type "jou" for じょう (small ょ + う).',
  },
  {
    id: 'ime-p7',
    track: 'phrases',
    script: 'hiragana',
    display: 'いってきます',
    targetKana: 'いってきます',
    sampleRomaji: 'ittekimasu',
    meaning: 'I am heading out!',
    ruleTip: 'Double "t" (itte) produces small っ.',
  },
  {
    id: 'ime-p8',
    track: 'phrases',
    script: 'hiragana',
    display: 'よろしくおねがいします',
    targetKana: 'よろしくおねがいします',
    sampleRomaji: 'yoroshikuonegaishimasu',
    meaning: 'Nice to meet you / Please take care of me',
    ruleTip: 'A classic longer phrase — keep a steady cadence!',
  },
];

export interface ImeCheckResult {
  convertedLive: string;
  convertedFinal: string;
  isExactMatch: boolean;
  matchedCharCount: number;
  hasMismatch: boolean;
}

export function evaluateImeTyping(
  rawInput: string,
  targetKana: string,
  script: KanaScript
): ImeCheckResult {
  const cleaned = rawInput.replace(/\s+/g, '');
  const convertedLive = romajiToKana(cleaned, script, false);
  const convertedFinal = romajiToKana(cleaned, script, true);

  const isExactMatch = convertedLive === targetKana || convertedFinal === targetKana;

  // Count leading matched characters (ignoring trailing unfinished romaji letters)
  let matchedCharCount = 0;
  let hasMismatch = false;
  for (let i = 0; i < convertedLive.length; i++) {
    const ch = convertedLive[i];
    const isAscii = ch >= 'a' && ch <= 'z';
    if (isAscii) {
      // Unfinished romaji buffer — do not flag as mismatch unless past target length
      if (i >= targetKana.length) hasMismatch = true;
      break;
    }
    if (i < targetKana.length && ch === targetKana[i]) {
      matchedCharCount += 1;
    } else {
      hasMismatch = true;
      break;
    }
  }

  return {
    convertedLive,
    convertedFinal,
    isExactMatch,
    matchedCharCount,
    hasMismatch,
  };
}

export function computeTypingKpm(totalKanaTyped: number, elapsedMs: number): number {
  if (totalKanaTyped <= 0 || elapsedMs <= 500) return 0;
  const minutes = elapsedMs / 60_000;
  return Math.round(totalKanaTyped / minutes);
}
