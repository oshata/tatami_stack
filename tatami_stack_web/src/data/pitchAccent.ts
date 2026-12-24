export type PitchCategory = 'pitch' | 'long-vowel' | 'sokuon';

export interface PitchWord {
  jp: string;
  kana: string;
  romaji: string;
  meaning: string;
  morae: string[];
  /** 'H' = high pitch, 'L' = low pitch; length must match morae.length */
  pattern: Array<'H' | 'L'>;
  /** Pitch of a following particle like が (shows Odaka vs Heiban!) */
  particlePitch: 'H' | 'L';
  accentLabel: string; // e.g., "Atamadaka (Drop after 1)", "Odaka", "Heiban"
}

export interface MinimalPair {
  id: string;
  category: PitchCategory;
  title: string;
  tip: string;
  pair: [PitchWord, PitchWord];
}

export const PITCH_CATEGORY_META: Record<
  PitchCategory,
  { label: string; subtitle: string }
> = {
  pitch: {
    label: 'Pitch Accent',
    subtitle: 'Same spelling, different high/low melody',
  },
  'long-vowel': {
    label: 'Long Vowels',
    subtitle: 'One extra beat changes the meaning completely',
  },
  sokuon: {
    label: 'Double Consonants (っ)',
    subtitle: 'Listen for the crisp tiny pause before the consonant',
  },
};

export const MINIMAL_PAIRS: MinimalPair[] = [
  // Pitch Accent pairs
  {
    id: 'pa-1',
    category: 'pitch',
    title: 'はし — Chopsticks vs. Bridge',
    tip: 'Chopsticks (箸) starts HIGH and drops sharply. Bridge (橋) starts LOW and rises, dropping on the following particle.',
    pair: [
      {
        jp: '箸',
        kana: 'はし',
        romaji: 'HA-shi',
        meaning: 'Chopsticks',
        morae: ['は', 'し'],
        pattern: ['H', 'L'],
        particlePitch: 'L',
        accentLabel: 'High → Low (Atamadaka)',
      },
      {
        jp: '橋',
        kana: 'はし',
        romaji: 'ha-SHI (ga↓)',
        meaning: 'Bridge',
        morae: ['は', 'し'],
        pattern: ['L', 'H'],
        particlePitch: 'L',
        accentLabel: 'Low → High ↓ (Odaka)',
      },
    ],
  },
  {
    id: 'pa-2',
    category: 'pitch',
    title: 'あめ — Rain vs. Candy',
    tip: 'Rain (雨) falls from HIGH to LOW (like rain falling!). Candy (飴) rises LOW to HIGH and stays flat.',
    pair: [
      {
        jp: '雨',
        kana: 'あめ',
        romaji: 'A-me',
        meaning: 'Rain',
        morae: ['あ', 'め'],
        pattern: ['H', 'L'],
        particlePitch: 'L',
        accentLabel: 'High → Low (Atamadaka)',
      },
      {
        jp: '飴',
        kana: 'あめ',
        romaji: 'a-ME (ga→)',
        meaning: 'Candy',
        morae: ['あ', 'め'],
        pattern: ['L', 'H'],
        particlePitch: 'H',
        accentLabel: 'Low → High Flat (Heiban)',
      },
    ],
  },
  {
    id: 'pa-3',
    category: 'pitch',
    title: 'かみ — God vs. Paper',
    tip: 'God (神) starts HIGH on か. Paper (紙) starts LOW on か and rises on み.',
    pair: [
      {
        jp: '神',
        kana: 'かみ',
        romaji: 'KA-mi',
        meaning: 'God / Spirit',
        morae: ['か', 'み'],
        pattern: ['H', 'L'],
        particlePitch: 'L',
        accentLabel: 'High → Low (Atamadaka)',
      },
      {
        jp: '紙',
        kana: 'かみ',
        romaji: 'ka-MI (ga↓)',
        meaning: 'Paper',
        morae: ['か', 'み'],
        pattern: ['L', 'H'],
        particlePitch: 'L',
        accentLabel: 'Low → High ↓ (Odaka)',
      },
    ],
  },
  {
    id: 'pa-4',
    category: 'pitch',
    title: 'かき — Oyster vs. Persimmon',
    tip: 'Oyster (牡蠣) drops after か. Persimmon (柿) stays high after rising to き.',
    pair: [
      {
        jp: '牡蠣',
        kana: 'かき',
        romaji: 'KA-ki',
        meaning: 'Oyster',
        morae: ['か', 'き'],
        pattern: ['H', 'L'],
        particlePitch: 'L',
        accentLabel: 'High → Low (Atamadaka)',
      },
      {
        jp: '柿',
        kana: 'かき',
        romaji: 'ka-KI (ga→)',
        meaning: 'Persimmon',
        morae: ['か', 'き'],
        pattern: ['L', 'H'],
        particlePitch: 'H',
        accentLabel: 'Low → High Flat (Heiban)',
      },
    ],
  },
  {
    id: 'pa-5',
    category: 'pitch',
    title: 'さけ — Salmon vs. Sake',
    tip: 'Salmon (鮭) drops right away (SA-ke). Alcohol/Sake (酒) rises gently and stays high (sa-KE).',
    pair: [
      {
        jp: '鮭',
        kana: 'さけ',
        romaji: 'SA-ke',
        meaning: 'Salmon',
        morae: ['さ', 'け'],
        pattern: ['H', 'L'],
        particlePitch: 'L',
        accentLabel: 'High → Low (Atamadaka)',
      },
      {
        jp: '酒',
        kana: 'さけ',
        romaji: 'sa-KE (ga→)',
        meaning: 'Sake / Alcohol',
        morae: ['さ', 'け'],
        pattern: ['L', 'H'],
        particlePitch: 'H',
        accentLabel: 'Low → High Flat (Heiban)',
      },
    ],
  },
  {
    id: 'pa-6',
    category: 'pitch',
    title: 'いま — Now vs. Living Room',
    tip: 'Now (今) hits HIGH immediately (I-ma). Living room (居間) rises on ま (i-MA).',
    pair: [
      {
        jp: '今',
        kana: 'いま',
        romaji: 'I-ma',
        meaning: 'Now',
        morae: ['い', 'ま'],
        pattern: ['H', 'L'],
        particlePitch: 'L',
        accentLabel: 'High → Low (Atamadaka)',
      },
      {
        jp: '居間',
        kana: 'いま',
        romaji: 'i-MA (ga↓)',
        meaning: 'Living room',
        morae: ['い', 'ま'],
        pattern: ['L', 'H'],
        particlePitch: 'L',
        accentLabel: 'Low → High ↓ (Odaka)',
      },
    ],
  },
  // Long Vowels
  {
    id: 'lv-1',
    category: 'long-vowel',
    title: 'おばさん vs. おばあさん',
    tip: 'Hold the "a" beat twice as long for grandmother (o-ba-a-sa-n = 5 beats vs. 4 beats).',
    pair: [
      {
        jp: 'おばさん',
        kana: 'おばさん',
        romaji: 'o-ba-sa-n (4 beats)',
        meaning: 'Aunt / Ma’am',
        morae: ['お', 'ば', 'さ', 'ん'],
        pattern: ['L', 'H', 'H', 'H'],
        particlePitch: 'H',
        accentLabel: '4 morae · Short "a"',
      },
      {
        jp: 'おばあさん',
        kana: 'おばあさん',
        romaji: 'o-ba-a-sa-n (5 beats)',
        meaning: 'Grandmother',
        morae: ['お', 'ば', 'あ', 'さ', 'ん'],
        pattern: ['L', 'H', 'L', 'L', 'L'],
        particlePitch: 'L',
        accentLabel: '5 morae · Long "aa"',
      },
    ],
  },
  {
    id: 'lv-2',
    category: 'long-vowel',
    title: 'おじさん vs. おじいさん',
    tip: 'Add a full second "i" beat for grandfather—don’t rush past it!',
    pair: [
      {
        jp: 'おじさん',
        kana: 'おじさん',
        romaji: 'o-ji-sa-n (4 beats)',
        meaning: 'Uncle / Mister',
        morae: ['お', 'じ', 'さ', 'ん'],
        pattern: ['L', 'H', 'H', 'H'],
        particlePitch: 'H',
        accentLabel: '4 morae · Short "i"',
      },
      {
        jp: 'おじいさん',
        kana: 'おじいさん',
        romaji: 'o-ji-i-sa-n (5 beats)',
        meaning: 'Grandfather',
        morae: ['お', 'じ', 'い', 'さ', 'ん'],
        pattern: ['L', 'H', 'L', 'L', 'L'],
        particlePitch: 'L',
        accentLabel: '5 morae · Long "ii"',
      },
    ],
  },
  {
    id: 'lv-3',
    category: 'long-vowel',
    title: 'ビル vs. ビール',
    tip: 'At an izakaya, hold the "ー" stretch cleanly so you order a beer (ビール), not a building (ビル)!',
    pair: [
      {
        jp: 'ビル',
        kana: 'ビル',
        romaji: 'BI-ru (2 beats)',
        meaning: 'Building',
        morae: ['ビ', 'ル'],
        pattern: ['H', 'L'],
        particlePitch: 'L',
        accentLabel: '2 morae · Short "i"',
      },
      {
        jp: 'ビール',
        kana: 'ビール',
        romaji: 'BI-i-ru (3 beats)',
        meaning: 'Beer',
        morae: ['ビ', 'ー', 'ル'],
        pattern: ['H', 'L', 'L'],
        particlePitch: 'L',
        accentLabel: '3 morae · Long "ii"',
      },
    ],
  },
  {
    id: 'lv-4',
    category: 'long-vowel',
    title: 'ゆき vs. ゆうき',
    tip: 'Snow (雪) is a quick 2 beats. Courage (勇気) stretches the "u" for 3 full beats.',
    pair: [
      {
        jp: '雪',
        kana: 'ゆき',
        romaji: 'yu-KI (2 beats)',
        meaning: 'Snow',
        morae: ['ゆ', 'き'],
        pattern: ['L', 'H'],
        particlePitch: 'L',
        accentLabel: '2 morae · Short "u"',
      },
      {
        jp: '勇気',
        kana: 'ゆうき',
        romaji: 'YU-u-ki (3 beats)',
        meaning: 'Courage',
        morae: ['ゆ', 'う', 'き'],
        pattern: ['H', 'L', 'L'],
        particlePitch: 'L',
        accentLabel: '3 morae · Long "uu"',
      },
    ],
  },
  // Sokuon (Double Consonant っ)
  {
    id: 'sk-1',
    category: 'sokuon',
    title: 'きて vs. きって',
    tip: 'Small っ adds one silent beat of tension before "t"—like holding the breath in "kit-te".',
    pair: [
      {
        jp: '来て',
        kana: 'きて',
        romaji: 'ki-te (2 beats)',
        meaning: 'Come (te-form)',
        morae: ['き', 'て'],
        pattern: ['H', 'L'],
        particlePitch: 'L',
        accentLabel: '2 morae · Single "t"',
      },
      {
        jp: '切手',
        kana: 'きって',
        romaji: 'ki-t-te (3 beats)',
        meaning: 'Postage stamp',
        morae: ['き', 'っ', 'て'],
        pattern: ['L', 'H', 'H'],
        particlePitch: 'H',
        accentLabel: '3 morae · Pause before "t"',
      },
    ],
  },
  {
    id: 'sk-2',
    category: 'sokuon',
    title: 'おと vs. おっと',
    tip: 'Sound (音) flows smoothly in 2 beats. Husband (夫) pauses for a crisp beat before と.',
    pair: [
      {
        jp: '音',
        kana: 'おと',
        romaji: 'o-TO (2 beats)',
        meaning: 'Sound',
        morae: ['お', 'と'],
        pattern: ['L', 'H'],
        particlePitch: 'L',
        accentLabel: '2 morae · Single "t"',
      },
      {
        jp: '夫',
        kana: 'おっと',
        romaji: 'o-t-TO (3 beats)',
        meaning: 'Husband',
        morae: ['お', 'っ', 'と'],
        pattern: ['L', 'H', 'H'],
        particlePitch: 'H',
        accentLabel: '3 morae · Double "tt"',
      },
    ],
  },
  {
    id: 'sk-3',
    category: 'sokuon',
    title: 'さか vs. さっか',
    tip: 'Slope (坂) has 2 beats; Author (作家) has 3 beats with a crisp stop before か.',
    pair: [
      {
        jp: '坂',
        kana: 'さか',
        romaji: 'sa-KA (2 beats)',
        meaning: 'Slope / Hill',
        morae: ['さ', 'か'],
        pattern: ['L', 'H'],
        particlePitch: 'L',
        accentLabel: '2 morae · Single "k"',
      },
      {
        jp: '作家',
        kana: 'さっか',
        romaji: 'sa-k-ka (3 beats)',
        meaning: 'Author / Writer',
        morae: ['さ', 'っ', 'か'],
        pattern: ['L', 'H', 'H'],
        particlePitch: 'H',
        accentLabel: '3 morae · Double "kk"',
      },
    ],
  },
  {
    id: 'sk-4',
    category: 'sokuon',
    title: 'かた vs. かった',
    tip: 'Shoulder (肩) is 2 beats. Bought (買った) has 3 beats with the small っ pause.',
    pair: [
      {
        jp: '肩',
        kana: 'かた',
        romaji: 'KA-ta (2 beats)',
        meaning: 'Shoulder',
        morae: ['か', 'た'],
        pattern: ['H', 'L'],
        particlePitch: 'L',
        accentLabel: '2 morae · Single "t"',
      },
      {
        jp: '買った',
        kana: 'かった',
        romaji: 'ka-t-TA (3 beats)',
        meaning: 'Bought (past)',
        morae: ['か', 'っ', 'た'],
        pattern: ['L', 'H', 'H'],
        particlePitch: 'H',
        accentLabel: '3 morae · Double "tt"',
      },
    ],
  },
];

export interface PitchContourNode {
  label: string;
  pitch: 'H' | 'L';
  isParticle: boolean;
  isDownstep: boolean;
}

/**
 * Builds visual pitch contour nodes (morae + trailing が particle) with downstep flags.
 */
export function buildPitchContour(word: PitchWord): PitchContourNode[] {
  const nodes: PitchContourNode[] = word.morae.map((mora, idx) => {
    const pitch = word.pattern[idx];
    const nextPitch =
      idx < word.pattern.length - 1 ? word.pattern[idx + 1] : word.particlePitch;
    return {
      label: mora,
      pitch,
      isParticle: false,
      isDownstep: pitch === 'H' && nextPitch === 'L',
    };
  });

  nodes.push({
    label: 'が',
    pitch: word.particlePitch,
    isParticle: true,
    isDownstep: false,
  });

  return nodes;
}
