import { CustomCard, CustomDeck, KanjiCharacter, Phase, StudyGroup } from '../types';
import { getGroupItems, PHASE_META } from './studyEngine';

export interface PrintableRowItem {
  char: string;
  reading: string;
  meaning?: string;
}

export function createDeckId(prefix: string = 'deck'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createStarterTravelDeck(): CustomDeck {
  return {
    id: 'starter-tokyo-travel',
    name: 'Tokyo Travel Essentials',
    description: 'Handy everyday phrases and signs for cafes, trains, and shopping.',
    createdAt: new Date().toISOString(),
    cards: [
      {
        id: 'st-1',
        front: 'すみません',
        reading: 'すみません',
        romaji: 'sumimasen',
        meaning: 'Excuse me / Sorry',
        note: 'Polite way to get attention or apologize.',
      },
      {
        id: 'st-2',
        front: 'いくらですか',
        reading: 'いくらですか',
        romaji: 'ikura desu ka',
        meaning: 'How much is it?',
        note: 'Essential when shopping.',
      },
      {
        id: 'st-3',
        front: '駅',
        reading: 'えき',
        romaji: 'eki',
        meaning: 'Train station',
        note: 'Look for this kanji on street signs.',
      },
      {
        id: 'st-4',
        front: 'おねがいします',
        reading: 'おねがいします',
        romaji: 'onegai shimasu',
        meaning: 'Please (when requesting)',
        note: 'Great when ordering food or coffee.',
      },
      {
        id: 'st-5',
        front: '出口',
        reading: 'でぐち',
        romaji: 'deguchi',
        meaning: 'Exit',
        note: 'Combines 出 (exit) + 口 (mouth/opening).',
      },
      {
        id: 'st-6',
        front: '美味しい',
        reading: 'おいしい',
        romaji: 'oishii',
        meaning: 'Delicious',
        note: 'Always appreciated at restaurants!',
      },
    ],
  };
}

export function validateNewDeck(name: string): { ok: true; cleanName: string } | { ok: false; error: string } {
  const cleanName = name.trim();
  if (!cleanName) {
    return { ok: false, error: 'Please enter a deck name.' };
  }
  if (cleanName.length > 60) {
    return { ok: false, error: 'Deck name must be 60 characters or fewer.' };
  }
  return { ok: true, cleanName };
}

export function validateNewCard(
  front: string,
  meaning: string
): { ok: true; cleanFront: string; cleanMeaning: string } | { ok: false; error: string } {
  const cleanFront = front.trim();
  const cleanMeaning = meaning.trim();
  if (!cleanFront) {
    return { ok: false, error: 'Enter the Japanese word or character for the front of the card.' };
  }
  if (!cleanMeaning) {
    return { ok: false, error: 'Enter a meaning or reading note for the back of the card.' };
  }
  return { ok: true, cleanFront, cleanMeaning };
}

export function buildPrintableRowsFromPhase(
  phase: Phase,
  group: StudyGroup | 'all',
  limit: number = 20
): PrintableRowItem[] {
  const items = getGroupItems(phase, group);
  const isKanji = PHASE_META[phase].isKanji;
  return items.slice(0, limit).map((item) => {
    const k = item as KanjiCharacter;
    return {
      char: item.char,
      reading: isKanji ? `${k.kunyomi} / ${k.onyomi}` : item.romaji,
      meaning: isKanji ? k.meaning : undefined,
    };
  });
}

export function buildPrintableRowsFromCustomDeck(
  deck: CustomDeck,
  limit: number = 20
): PrintableRowItem[] {
  return deck.cards.slice(0, limit).map((card) => ({
    char: card.front,
    reading: card.romaji || card.reading,
    meaning: card.meaning,
  }));
}

export function phaseItemToCustomCard(phase: Phase, char: string): CustomCard | null {
  const found = PHASE_META[phase].data.find((d) => d.char === char);
  if (!found) return null;
  const isKanji = PHASE_META[phase].isKanji;
  const k = found as KanjiCharacter;
  return {
    id: createDeckId('card'),
    front: found.char,
    reading: isKanji ? k.kunyomi : found.char,
    romaji: found.romaji,
    meaning: isKanji ? k.meaning : `${PHASE_META[phase].label} "${found.romaji}"`,
    note: found.hint,
  };
}
