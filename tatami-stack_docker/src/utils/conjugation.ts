export type WordClass = 'ichidan' | 'godan' | 'irregular' | 'i-adj' | 'na-adj';

export type ConjugationFormId =
  | 'polite-present'
  | 'polite-negative'
  | 'polite-past'
  | 'polite-past-negative'
  | 'te-form';

export interface ConjugationEntry {
  id: string;
  dictionary: string;
  kana: string;
  romaji: string;
  meaning: string;
  wordClass: WordClass;
  classLabel: string;
  stemNote: string;
}

export interface ConjugatedResult {
  formId: ConjugationFormId;
  formLabel: string;
  japanese: string;
  kana: string;
  romaji: string;
  english: string;
  rule: string;
}

export interface ConjugationDrillQuestion {
  entry: ConjugationEntry;
  targetForm: ConjugatedResult;
  options: ConjugatedResult[];
}

export const CONJUGATION_FORM_META: Record<
  ConjugationFormId,
  { label: string; shortLabel: string; jpTag: string }
> = {
  'polite-present': { label: 'Polite Present', shortLabel: 'Polite', jpTag: '〜ます / 〜です' },
  'polite-negative': { label: 'Polite Negative', shortLabel: 'Negative', jpTag: '〜ません / 〜くないです' },
  'polite-past': { label: 'Polite Past', shortLabel: 'Past', jpTag: '〜ました / 〜かったです' },
  'polite-past-negative': {
    label: 'Polite Past Negative',
    shortLabel: 'Past Neg.',
    jpTag: '〜ませんでした',
  },
  'te-form': { label: 'Te-Form (Connect / Request)', shortLabel: 'Te-Form', jpTag: '〜て / 〜で' },
};

export const CONJUGATION_WORDS: ConjugationEntry[] = [
  // Ichidan (ru-verbs)
  {
    id: 'v-taberu',
    dictionary: '食べる',
    kana: 'たべる',
    romaji: 'taberu',
    meaning: 'eat',
    wordClass: 'ichidan',
    classLabel: 'Ichidan (ru-verb)',
    stemNote: 'Drop る → stem たべ, then attach ます or て.',
  },
  {
    id: 'v-miru',
    dictionary: '見る',
    kana: 'みる',
    romaji: 'miru',
    meaning: 'see / watch',
    wordClass: 'ichidan',
    classLabel: 'Ichidan (ru-verb)',
    stemNote: 'Drop る → stem み, then attach ます or て.',
  },
  {
    id: 'v-neru',
    dictionary: '寝る',
    kana: 'ねる',
    romaji: 'neru',
    meaning: 'sleep',
    wordClass: 'ichidan',
    classLabel: 'Ichidan (ru-verb)',
    stemNote: 'Drop る → stem ね, then attach ます or て.',
  },
  {
    id: 'v-okiru',
    dictionary: '起きる',
    kana: 'おきる',
    romaji: 'okiru',
    meaning: 'wake up',
    wordClass: 'ichidan',
    classLabel: 'Ichidan (ru-verb)',
    stemNote: 'Drop る → stem おき, then attach ます or て.',
  },
  {
    id: 'v-oshieru',
    dictionary: '教える',
    kana: 'おしえる',
    romaji: 'oshieru',
    meaning: 'teach / tell',
    wordClass: 'ichidan',
    classLabel: 'Ichidan (ru-verb)',
    stemNote: 'Drop る → stem おしえ, then attach ます or て.',
  },
  // Godan (u-verbs)
  {
    id: 'v-nomu',
    dictionary: '飲む',
    kana: 'のむ',
    romaji: 'nomu',
    meaning: 'drink',
    wordClass: 'godan',
    classLabel: 'Godan (u-verb)',
    stemNote: 'む → み for ます stem; む → んで for te-form.',
  },
  {
    id: 'v-yomu',
    dictionary: '読む',
    kana: 'よむ',
    romaji: 'yomu',
    meaning: 'read',
    wordClass: 'godan',
    classLabel: 'Godan (u-verb)',
    stemNote: 'む → み for ます stem; む → んで for te-form.',
  },
  {
    id: 'v-kaku',
    dictionary: '書く',
    kana: 'かく',
    romaji: 'kaku',
    meaning: 'write',
    wordClass: 'godan',
    classLabel: 'Godan (u-verb)',
    stemNote: 'く → き for ます stem; く → いて for te-form.',
  },
  {
    id: 'v-kiku',
    dictionary: '聞く',
    kana: 'きく',
    romaji: 'kiku',
    meaning: 'listen / ask',
    wordClass: 'godan',
    classLabel: 'Godan (u-verb)',
    stemNote: 'く → き for ます stem; く → いて for te-form.',
  },
  {
    id: 'v-iku',
    dictionary: '行く',
    kana: 'いく',
    romaji: 'iku',
    meaning: 'go',
    wordClass: 'godan',
    classLabel: 'Godan (te-exception)',
    stemNote: 'Regular ます stem (いきます), but irregular te-form: 行って (いって)!',
  },
  {
    id: 'v-oyogu',
    dictionary: '泳ぐ',
    kana: 'およぐ',
    romaji: 'oyogu',
    meaning: 'swim',
    wordClass: 'godan',
    classLabel: 'Godan (u-verb)',
    stemNote: 'ぐ → ぎ for ます stem; ぐ → いで (voiced) for te-form.',
  },
  {
    id: 'v-hanasu',
    dictionary: '話す',
    kana: 'はなす',
    romaji: 'hanasu',
    meaning: 'speak',
    wordClass: 'godan',
    classLabel: 'Godan (u-verb)',
    stemNote: 'す → し for ます stem; す → して for te-form.',
  },
  {
    id: 'v-kau',
    dictionary: '買う',
    kana: 'かう',
    romaji: 'kau',
    meaning: 'buy',
    wordClass: 'godan',
    classLabel: 'Godan (u-verb)',
    stemNote: 'う → い for ます stem; う → って for te-form.',
  },
  {
    id: 'v-matsu',
    dictionary: '待つ',
    kana: 'まつ',
    romaji: 'matsu',
    meaning: 'wait',
    wordClass: 'godan',
    classLabel: 'Godan (u-verb)',
    stemNote: 'つ → ち for ます stem; つ → って for te-form.',
  },
  {
    id: 'v-kaeru',
    dictionary: '帰る',
    kana: 'かえる',
    romaji: 'kaeru',
    meaning: 'return home',
    wordClass: 'godan',
    classLabel: 'Godan (u-verb)',
    stemNote: 'Looks like an -eru verb, but it is Godan! る → り (かえります) & って (かえって).',
  },
  {
    id: 'v-asobu',
    dictionary: '遊ぶ',
    kana: 'あそぶ',
    romaji: 'asobu',
    meaning: 'play / hang out',
    wordClass: 'godan',
    classLabel: 'Godan (u-verb)',
    stemNote: 'ぶ → び for ます stem; ぶ → んで for te-form.',
  },
  // Irregular verbs
  {
    id: 'v-suru',
    dictionary: 'する',
    kana: 'する',
    romaji: 'suru',
    meaning: 'do',
    wordClass: 'irregular',
    classLabel: 'Irregular Verb',
    stemNote: 'Completely irregular stem し → します, しません, して.',
  },
  {
    id: 'v-kuru',
    dictionary: '来る',
    kana: 'くる',
    romaji: 'kuru',
    meaning: 'come',
    wordClass: 'irregular',
    classLabel: 'Irregular Verb',
    stemNote: 'Reading shifts from く → き in polite & te forms: きます, きて.',
  },
  // い-Adjectives
  {
    id: 'a-takai',
    dictionary: '高い',
    kana: 'たかい',
    romaji: 'takai',
    meaning: 'tall / expensive',
    wordClass: 'i-adj',
    classLabel: 'い-Adjective',
    stemNote: 'Drop い to attach くないです (neg), かったです (past), or くて (te-form).',
  },
  {
    id: 'a-atarashii',
    dictionary: '新しい',
    kana: 'あたらしい',
    romaji: 'atarashii',
    meaning: 'new',
    wordClass: 'i-adj',
    classLabel: 'い-Adjective',
    stemNote: 'Drop only the final い → あたらし + くないです / かったです / くて.',
  },
  {
    id: 'a-oishii',
    dictionary: '美味しい',
    kana: 'おいしい',
    romaji: 'oishii',
    meaning: 'delicious',
    wordClass: 'i-adj',
    classLabel: 'い-Adjective',
    stemNote: 'Drop the final い → おいし + くないです / かったです / くて.',
  },
  {
    id: 'a-ii',
    dictionary: 'いい',
    kana: 'いい',
    romaji: 'ii',
    meaning: 'good',
    wordClass: 'i-adj',
    classLabel: 'い-Adjective (irregular)',
    stemNote: 'Stays いいです in present, but conjugates from stem よ (よい): よくないです, よかったです, よくて.',
  },
  // な-Adjectives
  {
    id: 'na-shizuka',
    dictionary: '静か',
    kana: 'しずか',
    romaji: 'shizuka',
    meaning: 'quiet',
    wordClass: 'na-adj',
    classLabel: 'な-Adjective',
    stemNote: 'Conjugates like a noun with です / じゃないです / でした / で.',
  },
  {
    id: 'na-genki',
    dictionary: '元気',
    kana: 'げんき',
    romaji: 'genki',
    meaning: 'healthy / energetic',
    wordClass: 'na-adj',
    classLabel: 'な-Adjective',
    stemNote: 'Attach です, じゃないです, でした, じゃなかったです, or で directly.',
  },
  {
    id: 'na-benri',
    dictionary: '便利',
    kana: 'べんり',
    romaji: 'benri',
    meaning: 'convenient',
    wordClass: 'na-adj',
    classLabel: 'な-Adjective',
    stemNote: 'Attach です, じゃないです, でした, じゃなかったです, or で directly.',
  },
];

const GODAN_I_ROW: Record<string, { kana: string; romaji: string }> = {
  う: { kana: 'い', romaji: 'i' },
  く: { kana: 'き', romaji: 'ki' },
  ぐ: { kana: 'ぎ', romaji: 'gi' },
  す: { kana: 'し', romaji: 'shi' },
  つ: { kana: 'ち', romaji: 'chi' },
  ぬ: { kana: 'に', romaji: 'ni' },
  ぶ: { kana: 'び', romaji: 'bi' },
  む: { kana: 'み', romaji: 'mi' },
  る: { kana: 'り', romaji: 'ri' },
};

const GODAN_TE_MAP: Record<string, { kana: string; romaji: string; rule: string }> = {
  う: { kana: 'って', romaji: 'tte', rule: 'う / つ / る ending → replace with って' },
  つ: { kana: 'って', romaji: 'tte', rule: 'う / つ / る ending → replace with って' },
  る: { kana: 'って', romaji: 'tte', rule: 'う / つ / る ending → replace with って' },
  む: { kana: 'んで', romaji: 'nde', rule: 'む / ぶ / ぬ ending → replace with んで' },
  ぶ: { kana: 'んで', romaji: 'nde', rule: 'む / ぶ / ぬ ending → replace with んで' },
  ぬ: { kana: 'んで', romaji: 'nde', rule: 'む / ぶ / ぬ ending → replace with んで' },
  く: { kana: 'いて', romaji: 'ite', rule: 'く ending → replace with いて' },
  ぐ: { kana: 'いで', romaji: 'ide', rule: 'ぐ ending → replace with いで (voiced)' },
  す: { kana: 'して', romaji: 'shite', rule: 'す ending → replace with して' },
};

function stripRomajiTail(romaji: string, endingKana: string): string {
  const map: Record<string, string> = {
    う: 'u',
    く: 'ku',
    ぐ: 'gu',
    す: 'su',
    つ: 'tsu',
    ぬ: 'nu',
    ぶ: 'bu',
    む: 'mu',
    る: 'ru',
    い: 'i',
  };
  const tail = map[endingKana] ?? '';
  if (tail && romaji.endsWith(tail)) {
    return romaji.slice(0, romaji.length - tail.length);
  }
  return romaji;
}

export function conjugateWord(entry: ConjugationEntry): Record<ConjugationFormId, ConjugatedResult> {
  // Irregular verbs
  if (entry.wordClass === 'irregular') {
    if (entry.kana === 'する') {
      return {
        'polite-present': {
          formId: 'polite-present',
          formLabel: CONJUGATION_FORM_META['polite-present'].label,
          japanese: 'します',
          kana: 'します',
          romaji: 'shimasu',
          english: `do / will do`,
          rule: 'Irregular verb する → stem し + ます',
        },
        'polite-negative': {
          formId: 'polite-negative',
          formLabel: CONJUGATION_FORM_META['polite-negative'].label,
          japanese: 'しません',
          kana: 'しません',
          romaji: 'shimasen',
          english: `do not do`,
          rule: 'Irregular verb する → stem し + ません',
        },
        'polite-past': {
          formId: 'polite-past',
          formLabel: CONJUGATION_FORM_META['polite-past'].label,
          japanese: 'しました',
          kana: 'しました',
          romaji: 'shimashita',
          english: `did`,
          rule: 'Irregular verb する → stem し + ました',
        },
        'polite-past-negative': {
          formId: 'polite-past-negative',
          formLabel: CONJUGATION_FORM_META['polite-past-negative'].label,
          japanese: 'しませんでした',
          kana: 'しませんでした',
          romaji: 'shimasen deshita',
          english: `did not do`,
          rule: 'Irregular verb する → stem し + ませんでした',
        },
        'te-form': {
          formId: 'te-form',
          formLabel: CONJUGATION_FORM_META['te-form'].label,
          japanese: 'して',
          kana: 'して',
          romaji: 'shite',
          english: `doing / do and...`,
          rule: 'Irregular verb する → して',
        },
      };
    }

    // 来る (kuru)
    return {
      'polite-present': {
        formId: 'polite-present',
        formLabel: CONJUGATION_FORM_META['polite-present'].label,
        japanese: '来ます',
        kana: 'きます',
        romaji: 'kimasu',
        english: 'come / will come',
        rule: 'Irregular 来る (kuru) shifts reading to き + ます',
      },
      'polite-negative': {
        formId: 'polite-negative',
        formLabel: CONJUGATION_FORM_META['polite-negative'].label,
        japanese: '来ません',
        kana: 'きません',
        romaji: 'kimasen',
        english: 'do not come',
        rule: 'Irregular 来る (kuru) shifts reading to き + ません',
      },
      'polite-past': {
        formId: 'polite-past',
        formLabel: CONJUGATION_FORM_META['polite-past'].label,
        japanese: '来ました',
        kana: 'きました',
        romaji: 'kimashita',
        english: 'came',
        rule: 'Irregular 来る (kuru) shifts reading to き + ました',
      },
      'polite-past-negative': {
        formId: 'polite-past-negative',
        formLabel: CONJUGATION_FORM_META['polite-past-negative'].label,
        japanese: '来ませんでした',
        kana: 'きませんでした',
        romaji: 'kimasen deshita',
        english: 'did not come',
        rule: 'Irregular 来る (kuru) shifts reading to き + ませんでした',
      },
      'te-form': {
        formId: 'te-form',
        formLabel: CONJUGATION_FORM_META['te-form'].label,
        japanese: '来て',
        kana: 'きて',
        romaji: 'kite',
        english: 'coming / come and...',
        rule: 'Irregular 来る (kuru) → 来て (きて)',
      },
    };
  }

  // Ichidan (ru-verbs)
  if (entry.wordClass === 'ichidan') {
    const jpStem = entry.dictionary.slice(0, -1);
    const kanaStem = entry.kana.slice(0, -1);
    const romajiStem = stripRomajiTail(entry.romaji, 'る');

    return {
      'polite-present': {
        formId: 'polite-present',
        formLabel: CONJUGATION_FORM_META['polite-present'].label,
        japanese: `${jpStem}ます`,
        kana: `${kanaStem}ます`,
        romaji: `${romajiStem}masu`,
        english: `${entry.meaning} (polite)`,
        rule: 'Ichidan: drop る + ます',
      },
      'polite-negative': {
        formId: 'polite-negative',
        formLabel: CONJUGATION_FORM_META['polite-negative'].label,
        japanese: `${jpStem}ません`,
        kana: `${kanaStem}ません`,
        romaji: `${romajiStem}masen`,
        english: `do not ${entry.meaning}`,
        rule: 'Ichidan: drop る + ません',
      },
      'polite-past': {
        formId: 'polite-past',
        formLabel: CONJUGATION_FORM_META['polite-past'].label,
        japanese: `${jpStem}ました`,
        kana: `${kanaStem}ました`,
        romaji: `${romajiStem}mashita`,
        english: `${entry.meaning} (past)`,
        rule: 'Ichidan: drop る + ました',
      },
      'polite-past-negative': {
        formId: 'polite-past-negative',
        formLabel: CONJUGATION_FORM_META['polite-past-negative'].label,
        japanese: `${jpStem}ませんでした`,
        kana: `${kanaStem}ませんでした`,
        romaji: `${romajiStem}masen deshita`,
        english: `did not ${entry.meaning}`,
        rule: 'Ichidan: drop る + ませんでした',
      },
      'te-form': {
        formId: 'te-form',
        formLabel: CONJUGATION_FORM_META['te-form'].label,
        japanese: `${jpStem}て`,
        kana: `${kanaStem}て`,
        romaji: `${romajiStem}te`,
        english: `${entry.meaning} (connect / please...)`,
        rule: 'Ichidan: drop る + て',
      },
    };
  }

  // Godan (u-verbs)
  if (entry.wordClass === 'godan') {
    const ending = entry.kana.slice(-1);
    const jpBase = entry.dictionary.slice(0, -1);
    const kanaBase = entry.kana.slice(0, -1);
    const romajiBase = stripRomajiTail(entry.romaji, ending);
    const iRow = GODAN_I_ROW[ending] ?? { kana: 'い', romaji: 'i' };

    const isIku = entry.kana === 'いく';
    const te = isIku
      ? { kana: 'って', romaji: 'tte', rule: 'Special exception: 行く → 行って (いって), not いいて!' }
      : GODAN_TE_MAP[ending] ?? { kana: 'って', romaji: 'tte', rule: 'Godan te-form rule' };

    return {
      'polite-present': {
        formId: 'polite-present',
        formLabel: CONJUGATION_FORM_META['polite-present'].label,
        japanese: `${jpBase}${iRow.kana}ます`,
        kana: `${kanaBase}${iRow.kana}ます`,
        romaji: `${romajiBase}${iRow.romaji}masu`,
        english: `${entry.meaning} (polite)`,
        rule: `Godan: ${ending} → ${iRow.kana} + ます`,
      },
      'polite-negative': {
        formId: 'polite-negative',
        formLabel: CONJUGATION_FORM_META['polite-negative'].label,
        japanese: `${jpBase}${iRow.kana}ません`,
        kana: `${kanaBase}${iRow.kana}ません`,
        romaji: `${romajiBase}${iRow.romaji}masen`,
        english: `do not ${entry.meaning}`,
        rule: `Godan: ${ending} → ${iRow.kana} + ません`,
      },
      'polite-past': {
        formId: 'polite-past',
        formLabel: CONJUGATION_FORM_META['polite-past'].label,
        japanese: `${jpBase}${iRow.kana}ました`,
        kana: `${kanaBase}${iRow.kana}ました`,
        romaji: `${romajiBase}${iRow.romaji}mashita`,
        english: `${entry.meaning} (past)`,
        rule: `Godan: ${ending} → ${iRow.kana} + ました`,
      },
      'polite-past-negative': {
        formId: 'polite-past-negative',
        formLabel: CONJUGATION_FORM_META['polite-past-negative'].label,
        japanese: `${jpBase}${iRow.kana}ませんでした`,
        kana: `${kanaBase}${iRow.kana}ませんでした`,
        romaji: `${romajiBase}${iRow.romaji}masen deshita`,
        english: `did not ${entry.meaning}`,
        rule: `Godan: ${ending} → ${iRow.kana} + ませんでした`,
      },
      'te-form': {
        formId: 'te-form',
        formLabel: CONJUGATION_FORM_META['te-form'].label,
        japanese: `${jpBase}${te.kana}`,
        kana: `${kanaBase}${te.kana}`,
        romaji: `${romajiBase}${te.romaji}`,
        english: `${entry.meaning} (connect / please...)`,
        rule: te.rule,
      },
    };
  }

  // い-Adjectives
  if (entry.wordClass === 'i-adj') {
    const isIi = entry.kana === 'いい';
    const jpStem = isIi ? 'よ' : entry.dictionary.slice(0, -1);
    const kanaStem = isIi ? 'よ' : entry.kana.slice(0, -1);
    const romajiStem = isIi ? 'yo' : stripRomajiTail(entry.romaji, 'い');

    return {
      'polite-present': {
        formId: 'polite-present',
        formLabel: CONJUGATION_FORM_META['polite-present'].label,
        japanese: `${entry.dictionary}です`,
        kana: `${entry.kana}です`,
        romaji: `${entry.romaji} desu`,
        english: `is ${entry.meaning}`,
        rule: 'い-Adjective: keep い + です',
      },
      'polite-negative': {
        formId: 'polite-negative',
        formLabel: CONJUGATION_FORM_META['polite-negative'].label,
        japanese: `${jpStem}くないです`,
        kana: `${kanaStem}くないです`,
        romaji: `${romajiStem}kunai desu`,
        english: `is not ${entry.meaning}`,
        rule: isIi
          ? 'Irregular いい uses stem よ + くないです'
          : 'い-Adjective: drop い + くないです',
      },
      'polite-past': {
        formId: 'polite-past',
        formLabel: CONJUGATION_FORM_META['polite-past'].label,
        japanese: `${jpStem}かったです`,
        kana: `${kanaStem}かったです`,
        romaji: `${romajiStem}katta desu`,
        english: `was ${entry.meaning}`,
        rule: isIi
          ? 'Irregular いい uses stem よ + かったです'
          : 'い-Adjective: drop い + かったです',
      },
      'polite-past-negative': {
        formId: 'polite-past-negative',
        formLabel: CONJUGATION_FORM_META['polite-past-negative'].label,
        japanese: `${jpStem}くなかったです`,
        kana: `${kanaStem}くなかったです`,
        romaji: `${romajiStem}kunakatta desu`,
        english: `was not ${entry.meaning}`,
        rule: isIi
          ? 'Irregular いい uses stem よ + くなかったです'
          : 'い-Adjective: drop い + くなかったです',
      },
      'te-form': {
        formId: 'te-form',
        formLabel: CONJUGATION_FORM_META['te-form'].label,
        japanese: `${jpStem}くて`,
        kana: `${kanaStem}くて`,
        romaji: `${romajiStem}kute`,
        english: `${entry.meaning} and...`,
        rule: isIi ? 'Irregular いい uses stem よ + くて' : 'い-Adjective: drop い + くて',
      },
    };
  }

  // な-Adjectives
  return {
    'polite-present': {
      formId: 'polite-present',
      formLabel: CONJUGATION_FORM_META['polite-present'].label,
      japanese: `${entry.dictionary}です`,
      kana: `${entry.kana}です`,
      romaji: `${entry.romaji} desu`,
      english: `is ${entry.meaning}`,
      rule: 'な-Adjective: stem + です',
    },
    'polite-negative': {
      formId: 'polite-negative',
      formLabel: CONJUGATION_FORM_META['polite-negative'].label,
      japanese: `${entry.dictionary}じゃないです`,
      kana: `${entry.kana}じゃないです`,
      romaji: `${entry.romaji} janai desu`,
      english: `is not ${entry.meaning}`,
      rule: 'な-Adjective: stem + じゃないです (or ではありません)',
    },
    'polite-past': {
      formId: 'polite-past',
      formLabel: CONJUGATION_FORM_META['polite-past'].label,
      japanese: `${entry.dictionary}でした`,
      kana: `${entry.kana}でした`,
      romaji: `${entry.romaji} deshita`,
      english: `was ${entry.meaning}`,
      rule: 'な-Adjective: stem + でした',
    },
    'polite-past-negative': {
      formId: 'polite-past-negative',
      formLabel: CONJUGATION_FORM_META['polite-past-negative'].label,
      japanese: `${entry.dictionary}じゃなかったです`,
      kana: `${entry.kana}じゃなかったです`,
      romaji: `${entry.romaji} janakatta desu`,
      english: `was not ${entry.meaning}`,
      rule: 'な-Adjective: stem + じゃなかったです',
    },
    'te-form': {
      formId: 'te-form',
      formLabel: CONJUGATION_FORM_META['te-form'].label,
      japanese: `${entry.dictionary}で`,
      kana: `${entry.kana}で`,
      romaji: `${entry.romaji} de`,
      english: `${entry.meaning} and...`,
      rule: 'な-Adjective: stem + で to connect clauses',
    },
  };
}

export type DrillFilter = 'all' | 'verbs' | 'adjectives' | 'te-form';

export function buildConjugationDrill(
  filter: DrillFilter,
  count: number = 10,
  rng: () => number = Math.random
): ConjugationDrillQuestion[] {
  const pool = CONJUGATION_WORDS.filter((w) => {
    if (filter === 'verbs') return w.wordClass === 'ichidan' || w.wordClass === 'godan' || w.wordClass === 'irregular';
    if (filter === 'adjectives') return w.wordClass === 'i-adj' || w.wordClass === 'na-adj';
    return true;
  });

  const shuffled = [...pool].sort(() => rng() - 0.5);
  const forms: ConjugationFormId[] = [
    'polite-present',
    'polite-negative',
    'polite-past',
    'polite-past-negative',
    'te-form',
  ];

  const questions: ConjugationDrillQuestion[] = [];
  for (let i = 0; i < Math.min(count, shuffled.length); i++) {
    const entry = shuffled[i];
    const allForms = conjugateWord(entry);
    const targetFormId: ConjugationFormId =
      filter === 'te-form' ? 'te-form' : forms[Math.floor(rng() * forms.length)];
    const targetForm = allForms[targetFormId];

    // Pick 3 other forms of the same word as plausible distractors (or distractors from other te-forms)
    let distractors: ConjugatedResult[];
    if (filter === 'te-form') {
      const otherWords = pool.filter((w) => w.id !== entry.id).sort(() => rng() - 0.5);
      // Create plausible wrong te endings for the same stem + other forms of same word
      const sameWordOthers = forms
        .filter((f) => f !== 'te-form')
        .map((f) => allForms[f])
        .sort(() => rng() - 0.5)
        .slice(0, 3);
      distractors = sameWordOthers.length === 3 ? sameWordOthers : otherWords.slice(0, 3).map((w) => conjugateWord(w)['te-form']);
    } else {
      distractors = forms
        .filter((f) => f !== targetFormId)
        .map((f) => allForms[f])
        .sort(() => rng() - 0.5)
        .slice(0, 3);
    }

    const options = [targetForm, ...distractors].sort(() => rng() - 0.5);
    questions.push({ entry, targetForm, options });
  }

  return questions;
}
