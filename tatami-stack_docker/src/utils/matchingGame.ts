import { HIRAGANA_DATA, KATAKANA_DATA, KANJI_1_DATA, KANJI_2_DATA } from '../data';
import { KanjiCharacter, StudyStats } from '../types';

export type MatchingMode =
  | 'hiragana-romaji'
  | 'katakana-romaji'
  | 'hiragana-katakana'
  | 'kanji-meaning';

export type MatchingGridSize = '4x3' | '4x4';

export interface MatchingTile {
  id: string;
  pairId: string;
  side: 'left' | 'right';
  label: string;
  sublabel?: string;
  isJapanese: boolean;
  speechText: string;
}

export interface MatchingBoardResult {
  tiles: MatchingTile[];
  pairCount: number;
}

export const MATCHING_MODE_META: Record<
  MatchingMode,
  { label: string; description: string; sample: string }
> = {
  'hiragana-romaji': {
    label: 'Hiragana ↔ Romaji',
    description: 'Pair Hiragana characters with their sounds',
    sample: 'あ · a',
  },
  'katakana-romaji': {
    label: 'Katakana ↔ Romaji',
    description: 'Pair Katakana characters with their sounds',
    sample: 'ア · a',
  },
  'hiragana-katakana': {
    label: 'Hiragana ↔ Katakana',
    description: 'Pair matching kana across both scripts',
    sample: 'し · シ',
  },
  'kanji-meaning': {
    label: 'Kanji ↔ Meaning',
    description: 'Pair core N5 Kanji with English meanings',
    sample: '山 · Mountain',
  },
};

function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
  }
  return next;
}

export function getPairCountForGrid(gridSize: MatchingGridSize): number {
  return gridSize === '4x4' ? 8 : 6;
}

export function getMatchingBestTimeKey(mode: MatchingMode, gridSize: MatchingGridSize): string {
  return `${mode}:${gridSize}`;
}

export function generateMatchingBoard(
  mode: MatchingMode,
  gridSize: MatchingGridSize,
  rng: () => number = Math.random
): MatchingBoardResult {
  const pairCount = getPairCountForGrid(gridSize);
  const tiles: MatchingTile[] = [];

  if (mode === 'hiragana-romaji' || mode === 'katakana-romaji') {
    const source = mode === 'hiragana-romaji' ? HIRAGANA_DATA : KATAKANA_DATA;
    // Deduplicate by romaji so two characters with identical romaji (e.g. ji/zu) never collide
    const uniqueByRomaji = new Map<string, (typeof source)[number]>();
    for (const item of shuffleArray(source, rng)) {
      if (!uniqueByRomaji.has(item.romaji)) {
        uniqueByRomaji.set(item.romaji, item);
      }
      if (uniqueByRomaji.size >= pairCount) break;
    }

    const chosen = Array.from(uniqueByRomaji.values()).slice(0, pairCount);
    chosen.forEach((item, idx) => {
      const pairId = `p-${idx}-${item.char}`;
      tiles.push({
        id: `${pairId}-L`,
        pairId,
        side: 'left',
        label: item.char,
        isJapanese: true,
        speechText: item.char,
      });
      tiles.push({
        id: `${pairId}-R`,
        pairId,
        side: 'right',
        label: item.romaji,
        isJapanese: false,
        speechText: item.char,
      });
    });
  } else if (mode === 'hiragana-katakana') {
    const indices = Array.from(
      { length: Math.min(HIRAGANA_DATA.length, KATAKANA_DATA.length) },
      (_, i) => i
    );
    const usedRomaji = new Set<string>();
    const chosenIndices: number[] = [];

    for (const idx of shuffleArray(indices, rng)) {
      const h = HIRAGANA_DATA[idx];
      const k = KATAKANA_DATA[idx];
      if (!h || !k || h.romaji !== k.romaji) continue;
      if (usedRomaji.has(h.romaji)) continue;
      usedRomaji.add(h.romaji);
      chosenIndices.push(idx);
      if (chosenIndices.length >= pairCount) break;
    }

    chosenIndices.forEach((idx, i) => {
      const h = HIRAGANA_DATA[idx];
      const k = KATAKANA_DATA[idx];
      const pairId = `hk-${i}-${h.romaji}`;
      tiles.push({
        id: `${pairId}-L`,
        pairId,
        side: 'left',
        label: h.char,
        sublabel: 'Hiragana',
        isJapanese: true,
        speechText: h.char,
      });
      tiles.push({
        id: `${pairId}-R`,
        pairId,
        side: 'right',
        label: k.char,
        sublabel: 'Katakana',
        isJapanese: true,
        speechText: k.char,
      });
    });
  } else {
    const kanjiPool: KanjiCharacter[] = [...KANJI_1_DATA, ...KANJI_2_DATA];
    const usedMeaning = new Set<string>();
    const chosen: KanjiCharacter[] = [];

    for (const item of shuffleArray(kanjiPool, rng)) {
      const shortMeaning = item.meaning.split('/')[0].trim();
      if (usedMeaning.has(shortMeaning.toLowerCase())) continue;
      usedMeaning.add(shortMeaning.toLowerCase());
      chosen.push(item);
      if (chosen.length >= pairCount) break;
    }

    chosen.forEach((item, idx) => {
      const shortMeaning = item.meaning.split('/')[0].trim();
      const pairId = `km-${idx}-${item.char}`;
      tiles.push({
        id: `${pairId}-L`,
        pairId,
        side: 'left',
        label: item.char,
        isJapanese: true,
        speechText: item.kunyomi || item.char,
      });
      tiles.push({
        id: `${pairId}-R`,
        pairId,
        side: 'right',
        label: shortMeaning,
        sublabel: item.romaji,
        isJapanese: false,
        speechText: item.kunyomi || item.char,
      });
    });
  }

  return {
    tiles: shuffleArray(tiles, rng),
    pairCount,
  };
}

export function isMatchingPair(a: MatchingTile, b: MatchingTile): boolean {
  return a.id !== b.id && a.pairId === b.pairId && a.side !== b.side;
}

export function recordMatchingBestTime(
  stats: StudyStats,
  mode: MatchingMode,
  gridSize: MatchingGridSize,
  elapsedSeconds: number
): StudyStats {
  const key = getMatchingBestTimeKey(mode, gridSize);
  const rounded = Math.max(0.1, Math.round(elapsedSeconds * 10) / 10);
  const prevMap = stats.matchingBestTimes ?? {};
  const existing = prevMap[key];

  if (typeof existing === 'number' && existing > 0 && existing <= rounded) {
    return stats;
  }

  return {
    ...stats,
    matchingBestTimes: {
      ...prevMap,
      [key]: rounded,
    },
  };
}
