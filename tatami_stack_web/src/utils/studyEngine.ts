import {
  Character,
  KanjiCharacter,
  MasteryMap,
  MasteryStatus,
  Phase,
  QuizDirection,
  QuizQuestion,
  StudyDeckEntry,
  StudyGroup,
  StudyStats,
} from '../types';
import {
  HIRAGANA_DATA,
  HIRAGANA_GROUPS,
  KATAKANA_DATA,
  KATAKANA_GROUPS,
  KANJI_1_DATA,
  KANJI_1_GROUPS,
  KANJI_2_DATA,
  KANJI_2_GROUPS,
  KANJI_3_DATA,
  KANJI_3_GROUPS,
  KANJI_4_DATA,
  KANJI_4_GROUPS,
} from '../data';

export interface PhaseMeta {
  id: Phase;
  label: string;
  symbol: string;
  color: string;
  accentHex: string;
  isKanji: boolean;
  data: (Character | KanjiCharacter)[];
  groups: StudyGroup[];
}

export const PHASE_META: Record<Phase, PhaseMeta> = {
  hiragana: {
    id: 'hiragana',
    label: 'Hiragana',
    symbol: 'あ',
    color: 'bg-[#B3003B]',
    accentHex: '#B3003B',
    isKanji: false,
    data: HIRAGANA_DATA,
    groups: HIRAGANA_GROUPS,
  },
  katakana: {
    id: 'katakana',
    label: 'Katakana',
    symbol: 'ア',
    color: 'bg-[#0033A0]',
    accentHex: '#0033A0',
    isKanji: false,
    data: KATAKANA_DATA,
    groups: KATAKANA_GROUPS,
  },
  kanji1: {
    id: 'kanji1',
    label: 'Kanji 1',
    symbol: '一',
    color: 'bg-[#3B0086]',
    accentHex: '#3B0086',
    isKanji: true,
    data: KANJI_1_DATA,
    groups: KANJI_1_GROUPS,
  },
  kanji2: {
    id: 'kanji2',
    label: 'Kanji 2',
    symbol: '見',
    color: 'bg-[#009966]',
    accentHex: '#009966',
    isKanji: true,
    data: KANJI_2_DATA,
    groups: KANJI_2_GROUPS,
  },
  kanji3: {
    id: 'kanji3',
    label: 'Kanji 3',
    symbol: '父',
    color: 'bg-[#D97700]',
    accentHex: '#D97700',
    isKanji: true,
    data: KANJI_3_DATA,
    groups: KANJI_3_GROUPS,
  },
  kanji4: {
    id: 'kanji4',
    label: 'Kanji 4',
    symbol: '前',
    color: 'bg-[#0088B3]',
    accentHex: '#0088B3',
    isKanji: true,
    data: KANJI_4_DATA,
    groups: KANJI_4_GROUPS,
  },
};

export const PHASE_ORDER: Phase[] = [
  'hiragana',
  'katakana',
  'kanji1',
  'kanji2',
  'kanji3',
  'kanji4',
];

export const LOOK_ALIKE_STARTER_KEYS: string[] = [
  'katakana:シ',
  'katakana:ツ',
  'katakana:ソ',
  'katakana:ン',
  'katakana:ヌ',
  'katakana:メ',
  'hiragana:わ',
  'hiragana:れ',
  'hiragana:ね',
  'hiragana:る',
  'hiragana:ろ',
  'hiragana:は',
  'hiragana:ほ',
];

export function getMasteryKey(phase: Phase, char: string): string {
  return `${phase}:${char}`;
}

export function getMasteryStatus(mastery: MasteryMap, phase: Phase, char: string): MasteryStatus {
  return mastery[getMasteryKey(phase, char)] ?? 'unseen';
}

export function isKanjiItem(item: Character | KanjiCharacter): item is KanjiCharacter {
  return 'meaning' in item && typeof item.meaning === 'string';
}

export function getGroupItems(
  phase: Phase,
  group: StudyGroup | 'all' | 'learning' | 'starred',
  mastery: MasteryMap = {},
  starred: readonly string[] = []
): (Character | KanjiCharacter)[] {
  const baseData = PHASE_META[phase].data;
  if (group === 'all') return [...baseData];
  if (group === 'learning') {
    return baseData.filter((item) => getMasteryStatus(mastery, phase, item.char) === 'learning');
  }
  if (group === 'starred') {
    const starredSet = new Set(starred);
    return baseData.filter((item) => starredSet.has(getMasteryKey(phase, item.char)));
  }
  return baseData.slice(group.range[0], group.range[1]);
}

export function resolveStarredEntries(starredKeys: readonly string[]): StudyDeckEntry[] {
  const seen = new Set<string>();
  const entries: StudyDeckEntry[] = [];

  for (const rawKey of starredKeys) {
    if (seen.has(rawKey)) continue;
    const sepIdx = rawKey.indexOf(':');
    if (sepIdx <= 0) continue;
    const phase = rawKey.slice(0, sepIdx) as Phase;
    const char = rawKey.slice(sepIdx + 1);
    const meta = PHASE_META[phase];
    if (!meta) continue;
    const found = meta.data.find((c) => c.char === char);
    if (found) {
      seen.add(rawKey);
      entries.push({ phase, item: found });
    }
  }

  return entries;
}

/**
 * Fisher-Yates shuffle returning a new array.
 * Optionally ensures the first card differs from `avoidFirstChar` when possible.
 */
export function shuffleDeck<T extends { char?: string; item?: { char?: string } }>(
  items: readonly T[],
  rng: () => number = Math.random,
  avoidFirstChar?: string
): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }

  const getChar = (entry: T | undefined) => entry?.char ?? entry?.item?.char;

  if (avoidFirstChar && result.length > 1 && getChar(result[0]) === avoidFirstChar) {
    const swapIdx = result.findIndex((item, idx) => idx > 0 && getChar(item) !== avoidFirstChar);
    if (swapIdx > 0) {
      const tmp = result[0];
      result[0] = result[swapIdx];
      result[swapIdx] = tmp;
    }
  }

  return result;
}

export function buildStudyDeck(
  items: readonly (Character | KanjiCharacter)[],
  options: {
    shuffled: boolean;
    startAtChar?: string;
    rng?: () => number;
  }
): { deck: (Character | KanjiCharacter)[]; startIndex: number } {
  if (items.length === 0) return { deck: [], startIndex: 0 };

  if (options.shuffled) {
    const shuffled = shuffleDeck(items, options.rng);
    if (options.startAtChar) {
      const idx = shuffled.findIndex((c) => c.char === options.startAtChar);
      if (idx > 0) {
        const [picked] = shuffled.splice(idx, 1);
        shuffled.unshift(picked);
      }
    }
    return { deck: shuffled, startIndex: 0 };
  }

  const deck = [...items];
  const startIndex = options.startAtChar
    ? Math.max(0, deck.findIndex((c) => c.char === options.startAtChar))
    : 0;
  return { deck, startIndex };
}

export function buildEntryStudyDeck(
  entries: readonly StudyDeckEntry[],
  options: {
    shuffled: boolean;
    startAtChar?: string;
    rng?: () => number;
  }
): { deck: StudyDeckEntry[]; startIndex: number } {
  if (entries.length === 0) return { deck: [], startIndex: 0 };

  if (options.shuffled) {
    const shuffled = shuffleDeck(entries, options.rng);
    if (options.startAtChar) {
      const idx = shuffled.findIndex((e) => e.item.char === options.startAtChar);
      if (idx > 0) {
        const [picked] = shuffled.splice(idx, 1);
        shuffled.unshift(picked);
      }
    }
    return { deck: shuffled, startIndex: 0 };
  }

  const deck = [...entries];
  const startIndex = options.startAtChar
    ? Math.max(0, deck.findIndex((e) => e.item.char === options.startAtChar))
    : 0;
  return { deck, startIndex };
}

/**
 * Re-queues a card marked "Still Learning" a few positions ahead in the active study queue
 * so the learner practices it again soon, without duplicating if it's already queued ahead.
 */
export function enqueueLearningCard<T extends { char?: string; item?: { char?: string } }>(
  deck: readonly T[],
  currentIndex: number,
  offset = 3
): T[] {
  const current = deck[currentIndex];
  if (!current || deck.length <= 1) return [...deck];

  const getChar = (entry: T) => entry.char ?? entry.item?.char;
  const currentChar = getChar(current);

  const upcomingWindow = deck.slice(currentIndex + 1, currentIndex + offset + 3);
  if (upcomingWindow.some((entry) => getChar(entry) === currentChar)) {
    return [...deck];
  }

  const nextDeck = [...deck];
  const insertAt = Math.min(nextDeck.length, currentIndex + offset + 1);
  nextDeck.splice(insertAt, 0, current);
  return nextDeck;
}

export interface MasteryStats {
  total: number;
  mastered: number;
  learning: number;
  unseen: number;
  percentMastered: number;
}

export function computeMasteryStats(
  phase: Phase,
  items: readonly (Character | KanjiCharacter)[],
  mastery: MasteryMap
): MasteryStats {
  const total = items.length;
  let mastered = 0;
  let learning = 0;

  for (const item of items) {
    const status = getMasteryStatus(mastery, phase, item.char);
    if (status === 'mastered') mastered++;
    else if (status === 'learning') learning++;
  }

  const unseen = total - mastered - learning;
  const percentMastered = total > 0 ? Math.round((mastered / total) * 100) : 0;

  return { total, mastered, learning, unseen, percentMastered };
}

export function getStandardLabel(item: Character | KanjiCharacter, isKanji: boolean): string {
  if (isKanji && isKanjiItem(item)) {
    return item.meaning;
  }
  return item.romaji;
}

export function generateQuizQuestions(
  pool: readonly (Character | KanjiCharacter)[],
  allPhaseItems: readonly (Character | KanjiCharacter)[],
  options: {
    phase: Phase;
    direction: QuizDirection;
    count: number | 'all';
    rng?: () => number;
  }
): QuizQuestion[] {
  const entries: StudyDeckEntry[] = pool.map((item) => ({ phase: options.phase, item }));
  return generateMixedQuizQuestions(entries, {
    direction: options.direction,
    count: options.count,
    rng: options.rng,
    fallbackPool: allPhaseItems.map((item) => ({ phase: options.phase, item })),
  });
}

export function generateMixedQuizQuestions(
  entries: readonly StudyDeckEntry[],
  options: {
    direction: QuizDirection;
    count: number | 'all';
    rng?: () => number;
    fallbackPool?: readonly StudyDeckEntry[];
  }
): QuizQuestion[] {
  const rng = options.rng ?? Math.random;
  if (entries.length === 0) return [];

  const shuffledPool = shuffleDeck(entries, rng);
  const targetCount =
    options.count === 'all'
      ? shuffledPool.length
      : Math.min(Math.max(1, options.count), shuffledPool.length);

  const selectedEntries = shuffledPool.slice(0, targetCount);

  return selectedEntries.map(({ phase, item }) => {
    const isKanji = PHASE_META[phase].isKanji;
    const label = getStandardLabel(item, isKanji);
    const isReverse = options.direction === 'reverse';
    const isTyping = options.direction === 'typing';
    const isListening = options.direction === 'listening';
    const isWriting = options.direction === 'writing';

    const picksCharOption = isReverse || isListening;

    const prompt = isListening
      ? 'Listen'
      : isReverse || isWriting
        ? label
        : item.char;
    const promptSubtext =
      (isReverse || isWriting) && isKanji && isKanjiItem(item)
        ? `${item.romaji} · ${item.kunyomi}`
        : undefined;
    const correctAnswer = picksCharOption || isWriting ? item.char : label;

    if (isTyping || isWriting) {
      return {
        item,
        itemPhase: phase,
        prompt,
        promptSubtext,
        correctAnswer,
        options: [],
        direction: options.direction,
      };
    }

    const phaseFallback: StudyDeckEntry[] = PHASE_META[phase].data.map((c) => ({
      phase,
      item: c,
    }));
    const distractorSource =
      options.fallbackPool && options.fallbackPool.length >= 4
        ? options.fallbackPool
        : phaseFallback;

    const seen = new Set<string>([correctAnswer]);
    const distractorCandidates = shuffleDeck(distractorSource, rng);
    const distractors: string[] = [];

    for (const cand of distractorCandidates) {
      if (cand.item.char === item.char) continue;
      const candIsKanji = PHASE_META[cand.phase].isKanji;
      const value = picksCharOption
        ? cand.item.char
        : getStandardLabel(cand.item, candIsKanji);
      if (!seen.has(value)) {
        seen.add(value);
        distractors.push(value);
        if (distractors.length === 3) break;
      }
    }

    const shuffledOptions = [correctAnswer, ...distractors];
    for (let i = shuffledOptions.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = shuffledOptions[i];
      shuffledOptions[i] = shuffledOptions[j];
      shuffledOptions[j] = tmp;
    }

    return {
      item,
      itemPhase: phase,
      prompt,
      promptSubtext,
      correctAnswer,
      options: shuffledOptions,
      direction: options.direction,
    };
  });
}

const ROMAJI_EQUIVALENTS: Record<string, string[]> = {
  shi: ['si'],
  chi: ['ti'],
  tsu: ['tu'],
  fu: ['hu'],
  ji: ['zi', 'di'],
  zu: ['du'],
  wo: ['o'],
  n: ['nn'],
  sha: ['sya'],
  shu: ['syu'],
  sho: ['syo'],
  cha: ['tya', 'cya'],
  chu: ['tyu', 'cyu'],
  cho: ['tyo', 'cyo'],
  ja: ['zya', 'jya'],
  ju: ['zyu', 'jyu'],
  jo: ['zyo', 'jyo'],
};

function normalizeTypingText(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[.,!?'"`]/g, '')
    .replace(/\s+/g, ' ');
}

export function isTypingAnswerCorrect(
  userInput: string,
  item: Character | KanjiCharacter,
  isKanji: boolean
): boolean {
  const normalized = normalizeTypingText(userInput);
  if (!normalized) return false;

  const accepted = new Set<string>();
  const romajiNorm = normalizeTypingText(item.romaji);
  accepted.add(romajiNorm);
  for (const alt of ROMAJI_EQUIVALENTS[romajiNorm] ?? []) {
    accepted.add(alt);
  }

  if (isKanji && isKanjiItem(item)) {
    const fullMeaning = normalizeTypingText(item.meaning);
    accepted.add(fullMeaning);

    // Accept slash-separated alternatives (e.g. "Sun/Day" -> "sun", "day")
    for (const part of item.meaning.split('/')) {
      const cleaned = normalizeTypingText(part);
      if (cleaned) {
        accepted.add(cleaned);
        // Also accept base verb without trailing "to " if present
        if (cleaned.startsWith('to ')) {
          accepted.add(cleaned.slice(3).trim());
        }
      }
    }

    // Also accept clean kana readings
    const cleanKun = normalizeTypingText(cleanReadingForSpeech(item.kunyomi));
    const cleanOn = normalizeTypingText(cleanReadingForSpeech(item.onyomi));
    if (cleanKun) accepted.add(cleanKun);
    if (cleanOn) accepted.add(cleanOn);
  }

  return accepted.has(normalized);
}

export function filterReferenceItems(
  items: readonly (Character | KanjiCharacter)[],
  phase: Phase,
  mastery: MasteryMap,
  query: string,
  statusFilter: 'all' | MasteryStatus | 'starred',
  starred: readonly string[] = []
): (Character | KanjiCharacter)[] {
  const normalized = query.trim().toLowerCase();
  const starredSet = new Set(starred);

  return items.filter((item) => {
    if (statusFilter === 'starred') {
      if (!starredSet.has(getMasteryKey(phase, item.char))) return false;
    } else if (statusFilter !== 'all') {
      const status = getMasteryStatus(mastery, phase, item.char);
      if (status !== statusFilter) return false;
    }

    if (!normalized) return true;

    const fields: string[] = [item.char, item.romaji];
    if (isKanjiItem(item)) {
      fields.push(item.meaning, item.kunyomi, item.onyomi);
    }

    return fields.some((f) => f.toLowerCase().includes(normalized));
  });
}

/**
 * Strips parenthetical okurigana notation such as "た(べる)" -> "たべる"
 * so Japanese speech synthesis reads naturally.
 */
export function cleanReadingForSpeech(text: string): string {
  return text.replace(/[()（）]/g, '').trim();
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysBetweenDateKeys(olderKey: string, newerKey: string): number {
  const [y1, m1, d1] = olderKey.split('-').map(Number);
  const [y2, m2, d2] = newerKey.split('-').map(Number);
  if (!y1 || !m1 || !d1 || !y2 || !m2 || !d2) return 999;
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / 86_400_000);
}

export function createDefaultStats(todayKey: string = getLocalDateKey()): StudyStats {
  return {
    streakDays: 0,
    lastStudyDate: null,
    todayDate: todayKey,
    todayReviews: 0,
    totalReviews: 0,
    dailyHistory: {},
    sprintBestScore: 0,
    matchingBestTimes: {},
  };
}

export function recordStudyActivity(
  stats: StudyStats,
  todayKey: string = getLocalDateKey(),
  count = 1
): StudyStats {
  const todayReviews = stats.todayDate === todayKey ? stats.todayReviews + count : count;
  const totalReviews = stats.totalReviews + count;

  let streakDays = stats.streakDays;
  if (!stats.lastStudyDate) {
    streakDays = 1;
  } else if (stats.lastStudyDate === todayKey) {
    streakDays = Math.max(1, stats.streakDays);
  } else {
    const diff = daysBetweenDateKeys(stats.lastStudyDate, todayKey);
    streakDays = diff === 1 ? Math.max(1, stats.streakDays) + 1 : 1;
  }

  const nextHistory: Record<string, number> = { ...(stats.dailyHistory ?? {}) };
  nextHistory[todayKey] = todayReviews;

  // Trim history to most recent 30 days
  const keys = Object.keys(nextHistory).sort();
  if (keys.length > 30) {
    for (const oldKey of keys.slice(0, keys.length - 30)) {
      delete nextHistory[oldKey];
    }
  }

  return {
    streakDays,
    lastStudyDate: todayKey,
    todayDate: todayKey,
    todayReviews,
    totalReviews,
    dailyHistory: nextHistory,
    sprintBestScore: stats.sprintBestScore ?? 0,
    matchingBestTimes: { ...(stats.matchingBestTimes ?? {}) },
  };
}

export function recordSprintBestScore(stats: StudyStats, score: number): StudyStats {
  const currentBest = stats.sprintBestScore ?? 0;
  if (score <= currentBest) return stats;
  return {
    ...stats,
    sprintBestScore: score,
  };
}

export function getEffectiveStreak(
  stats: StudyStats,
  todayKey: string = getLocalDateKey()
): number {
  if (!stats.lastStudyDate || stats.streakDays <= 0) return 0;
  const diff = daysBetweenDateKeys(stats.lastStudyDate, todayKey);
  return diff <= 1 ? stats.streakDays : 0;
}

export function getEffectiveTodayReviews(
  stats: StudyStats,
  todayKey: string = getLocalDateKey()
): number {
  return stats.todayDate === todayKey ? stats.todayReviews : 0;
}
