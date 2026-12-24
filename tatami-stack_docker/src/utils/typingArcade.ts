import { PHASE_META } from './studyEngine';
import { WORD_READING_ITEMS } from '../data/wordReading';

export type ArcadeDeckId = 'hiragana' | 'katakana' | 'n5-words';
export type ArcadeSpeed = 'chill' | 'standard' | 'turbo';

export interface ArcadePrompt {
  id: string;
  display: string;
  reading: string;
  romaji: string;
  acceptedRomaji: string[];
  meaning?: string;
  speechText: string;
}

export interface FallingCard {
  uid: string;
  prompt: ArcadePrompt;
  xPercent: number;
  yPercent: number;
  speedPerSec: number;
}

export interface ArcadeSpeedSpec {
  id: ArcadeSpeed;
  label: string;
  description: string;
  speedPerSec: number;
  spawnIntervalMs: number;
  maxOnScreen: number;
  basePoints: number;
}

export const ARCADE_SPEED_CONFIG: Record<ArcadeSpeed, ArcadeSpeedSpec> = {
  chill: {
    id: 'chill',
    label: 'Chill',
    description: 'Relaxed drift for warmups',
    speedPerSec: 7.2,
    spawnIntervalMs: 2450,
    maxOnScreen: 4,
    basePoints: 10,
  },
  standard: {
    id: 'standard',
    label: 'Standard',
    description: 'Balanced arcade cadence',
    speedPerSec: 11.2,
    spawnIntervalMs: 1750,
    maxOnScreen: 5,
    basePoints: 15,
  },
  turbo: {
    id: 'turbo',
    label: 'Turbo',
    description: 'Fast reflex challenge',
    speedPerSec: 16.0,
    spawnIntervalMs: 1200,
    maxOnScreen: 6,
    basePoints: 25,
  },
};

export const ARCADE_DECKS: Array<{
  id: ArcadeDeckId;
  label: string;
  jpLabel: string;
  description: string;
}> = [
  {
    id: 'hiragana',
    label: 'Hiragana',
    jpLabel: 'ひらがな',
    description: 'Core, dakuten & combo Hiragana',
  },
  {
    id: 'katakana',
    label: 'Katakana',
    jpLabel: 'カタカナ',
    description: 'Core, dakuten & combo Katakana',
  },
  {
    id: 'n5-words',
    label: 'N5 Words',
    jpLabel: '単語',
    description: 'Everyday kana & kanji words',
  },
];

export function normalizeRomajiInput(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/ā/g, 'aa')
    .replace(/ī/g, 'ii')
    .replace(/ū/g, 'uu')
    .replace(/ē/g, 'ee')
    .replace(/ō/g, 'ou')
    .replace(/[^a-z]/g, '');
}

const VARIANT_RULES: Array<[string, string[]]> = [
  ['shi', ['si']],
  ['chi', ['ti']],
  ['tsu', ['tu']],
  ['fu', ['hu']],
  ['ji', ['zi']],
  ['sha', ['sya']],
  ['shu', ['syu']],
  ['sho', ['syo']],
  ['cha', ['tya', 'cya']],
  ['chu', ['tyu', 'cyu']],
  ['cho', ['tyo', 'cyo']],
  ['ja', ['zya', 'jya']],
  ['ju', ['zyu', 'jyu']],
  ['jo', ['zyo', 'jyo']],
  ['ou', ['oo', 'o']],
  ['uu', ['u']],
  ['aa', ['a']],
  ['ii', ['i']],
  ['ee', ['ei', 'e']],
];

export function getAcceptedRomajiVariants(romaji: string): string[] {
  const base = normalizeRomajiInput(romaji);
  if (!base) return [];

  const variants = new Set<string>([base]);

  // Also accept raw stripped macron single-vowel form (e.g. kōhī -> kohi)
  const simpleAscii = romaji
    .toLowerCase()
    .replace(/ā/g, 'a')
    .replace(/ī/g, 'i')
    .replace(/ū/g, 'u')
    .replace(/ē/g, 'e')
    .replace(/ō/g, 'o')
    .replace(/[^a-z]/g, '');
  if (simpleAscii) variants.add(simpleAscii);

  if (base === 'wo') variants.add('o');
  if (base === 'n') variants.add('nn');
  if (base === 'o' && romaji.toLowerCase().includes('wo')) variants.add('wo');

  // Expand single and pairwise syllable spelling alternatives (bounded)
  const queue = Array.from(variants);
  for (const seed of queue) {
    for (const [pattern, replacements] of VARIANT_RULES) {
      if (seed.includes(pattern)) {
        for (const rep of replacements) {
          variants.add(seed.replace(pattern, rep));
          variants.add(seed.split(pattern).join(rep));
        }
      }
    }
    if (variants.size >= 24) break;
  }

  return Array.from(variants);
}

export function getArcadePool(deckId: ArcadeDeckId): ArcadePrompt[] {
  if (deckId === 'hiragana' || deckId === 'katakana') {
    return PHASE_META[deckId].data.map((item) => ({
      id: `${deckId}-${item.char}`,
      display: item.char,
      reading: item.char,
      romaji: item.romaji,
      acceptedRomaji: getAcceptedRomajiVariants(item.romaji),
      speechText: item.char,
    }));
  }

  return WORD_READING_ITEMS.filter((item) => item.script !== 'sentence')
    .filter((item) => normalizeRomajiInput(item.romaji).length <= 12)
    .map((item) => ({
      id: `word-${item.id}`,
      display: item.word,
      reading: item.word,
      romaji: item.romaji,
      acceptedRomaji: getAcceptedRomajiVariants(item.romaji),
      meaning: item.meaning,
      speechText: item.word,
    }));
}

export function findMatchingCard(
  cards: FallingCard[],
  rawInput: string
): FallingCard | null {
  const norm = normalizeRomajiInput(rawInput);
  if (!norm) return null;

  let lowestMatch: FallingCard | null = null;
  for (const card of cards) {
    if (card.prompt.acceptedRomaji.includes(norm)) {
      if (!lowestMatch || card.yPercent > lowestMatch.yPercent) {
        lowestMatch = card;
      }
    }
  }
  return lowestMatch;
}

export function getMatchingPrefixLength(card: FallingCard, rawInput: string): number {
  const norm = normalizeRomajiInput(rawInput);
  if (!norm) return 0;
  for (const accepted of card.prompt.acceptedRomaji) {
    if (accepted.startsWith(norm)) {
      return norm.length;
    }
  }
  return 0;
}

export function scoreArcadeHit(combo: number, speed: ArcadeSpeed): number {
  const base = ARCADE_SPEED_CONFIG[speed].basePoints;
  const comboBonus = Math.min(Math.max(combo, 0), 20) * 5;
  return base + comboBonus;
}

export function getArcadeBestKey(deckId: ArcadeDeckId, speed: ArcadeSpeed): string {
  return `${deckId}:${speed}`;
}

export function pickSafeSpawnX(existingCards: FallingCard[], rng: () => number = Math.random): number {
  const candidates = [14, 28, 42, 56, 70, 82];
  const topCards = existingCards.filter((c) => c.yPercent < 28);
  const open = candidates.filter((x) => topCards.every((c) => Math.abs(c.xPercent - x) >= 14));
  const pool = open.length > 0 ? open : candidates;
  return pool[Math.floor(rng() * pool.length)];
}
