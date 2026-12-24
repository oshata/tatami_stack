import { STROKE_CHARACTERS, StrokeCategory, StrokeCharacterData } from './strokePaths';

export type WritingQuizDeck = StrokeCategory | 'mixed';

export interface WritingQuizOutcome {
  char: string;
  reading: string;
  meaning?: string;
  category: StrokeCategory;
  status: 'clean' | 'assisted' | 'skipped';
  mistakes: number;
  hintsUsed: number;
}

export interface WritingQuizSummary {
  total: number;
  cleanCount: number;
  assistedCount: number;
  skippedCount: number;
  accuracyPercent: number;
  missedChars: string[];
}

export function buildWritingQuizDeck(
  deck: WritingQuizDeck,
  count: number,
  seed?: number
): StrokeCharacterData[] {
  const pool =
    deck === 'mixed'
      ? [...STROKE_CHARACTERS]
      : STROKE_CHARACTERS.filter((c) => c.category === deck);

  const items = [...pool];
  // Deterministic Fisher-Yates if seed is provided, otherwise Math.random
  let s = seed ?? Math.floor(Math.random() * 1_000_000);
  const nextRand = () => {
    if (seed === undefined) return Math.random();
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }

  return items.slice(0, Math.min(count, items.length));
}

export function summarizeWritingQuiz(outcomes: WritingQuizOutcome[]): WritingQuizSummary {
  const total = outcomes.length;
  const cleanCount = outcomes.filter((o) => o.status === 'clean').length;
  const assistedCount = outcomes.filter((o) => o.status === 'assisted').length;
  const skippedCount = outcomes.filter((o) => o.status === 'skipped').length;
  // Clean = 100% credit, assisted = 60% credit, skipped = 0%
  const weighted = cleanCount + assistedCount * 0.6;
  const accuracyPercent = total === 0 ? 0 : Math.round((weighted / total) * 100);
  const missedChars = outcomes
    .filter((o) => o.status === 'skipped' || o.mistakes >= 3)
    .map((o) => o.char);

  return {
    total,
    cleanCount,
    assistedCount,
    skippedCount,
    accuracyPercent,
    missedChars,
  };
}
