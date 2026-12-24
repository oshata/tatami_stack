import { HIRAGANA_DATA, KATAKANA_DATA } from '../data';

export interface KanaBridgePair {
  id: string;
  hiragana: string;
  katakana: string;
  romaji: string;
  hiraganaHint: string;
  katakanaHint: string;
  category: 'basic' | 'extended';
  isTricky: boolean;
}

export type BridgeFilter = 'tricky' | 'basic' | 'extended' | 'all';
export type BridgeQuizDirection = 'h-to-k' | 'k-to-h';

export interface BridgeQuizQuestion {
  pair: KanaBridgePair;
  promptChar: string;
  promptScript: 'Hiragana' | 'Katakana';
  targetScript: 'Hiragana' | 'Katakana';
  correctAnswer: string;
  options: string[];
}

const TRICKY_HIRAGANA_SET = new Set([
  'し',
  'つ',
  'そ',
  'ん',
  'ぬ',
  'め',
  'わ',
  'れ',
  'ね',
  'あ',
  'か',
  'さ',
  'せ',
  'へ',
  'り',
  'や',
]);

export function getAllKanaBridgePairs(): KanaBridgePair[] {
  const count = Math.min(HIRAGANA_DATA.length, KATAKANA_DATA.length);
  const pairs: KanaBridgePair[] = [];

  for (let i = 0; i < count; i++) {
    const h = HIRAGANA_DATA[i];
    const k = KATAKANA_DATA[i];
    if (!h || !k) continue;
    pairs.push({
      id: `${h.char}-${k.char}`,
      hiragana: h.char,
      katakana: k.char,
      romaji: h.romaji,
      hiraganaHint: h.hint,
      katakanaHint: k.hint,
      category: i < 46 ? 'basic' : 'extended',
      isTricky: TRICKY_HIRAGANA_SET.has(h.char),
    });
  }

  return pairs;
}

export function getFilteredBridgePairs(filter: BridgeFilter): KanaBridgePair[] {
  const all = getAllKanaBridgePairs();
  if (filter === 'tricky') return all.filter((p) => p.isTricky);
  if (filter === 'basic') return all.filter((p) => p.category === 'basic');
  if (filter === 'extended') return all.filter((p) => p.category === 'extended');
  return all;
}

function shuffleList<T>(items: T[], rng: () => number = Math.random): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
  }
  return next;
}

export function generateBridgeQuiz(
  filter: BridgeFilter,
  direction: BridgeQuizDirection,
  questionCount = 10,
  rng: () => number = Math.random
): BridgeQuizQuestion[] {
  const pool = getFilteredBridgePairs(filter);
  const allPairs = getAllKanaBridgePairs();
  const chosen = shuffleList(pool, rng).slice(0, Math.min(questionCount, pool.length));

  return chosen.map((pair) => {
    const isHtoK = direction === 'h-to-k';
    const promptChar = isHtoK ? pair.hiragana : pair.katakana;
    const correctAnswer = isHtoK ? pair.katakana : pair.hiragana;

    const distractorSource = pool.length >= 4 ? pool : allPairs;
    const distractors: string[] = [];
    for (const candidate of shuffleList(distractorSource, rng)) {
      const value = isHtoK ? candidate.katakana : candidate.hiragana;
      if (value !== correctAnswer && !distractors.includes(value)) {
        distractors.push(value);
      }
      if (distractors.length >= 3) break;
    }

    return {
      pair,
      promptChar,
      promptScript: isHtoK ? 'Hiragana' : 'Katakana',
      targetScript: isHtoK ? 'Katakana' : 'Hiragana',
      correctAnswer,
      options: shuffleList([correctAnswer, ...distractors], rng),
    };
  });
}
