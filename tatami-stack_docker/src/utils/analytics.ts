import {
  MasteryMap,
  PerformanceMap,
  Phase,
  StudyDeckEntry,
  StudyStats,
} from '../types';
import { addDaysToDateKey } from './srs';
import {
  computeMasteryStats,
  getLocalDateKey,
  getMasteryKey,
  PHASE_META,
  PHASE_ORDER,
} from './studyEngine';

export interface HeatmapDay {
  dateKey: string;
  shortLabel: string;
  count: number;
  level: 0 | 1 | 2 | 3;
  isToday: boolean;
}

export interface PhaseInsight {
  phase: Phase;
  label: string;
  symbol: string;
  accentHex: string;
  total: number;
  mastered: number;
  learning: number;
  percentMastered: number;
  correct: number;
  wrong: number;
  accuracyPercent: number | null;
}

export interface TroubleSpotItem {
  key: string;
  entry: StudyDeckEntry;
  wrong: number;
  correct: number;
  accuracyPercent: number | null;
  status: 'learning' | 'mastered' | 'unseen';
}

export interface ReadinessSummary {
  totalCharacters: number;
  masteredCharacters: number;
  learningCharacters: number;
  readinessPercent: number;
  totalCorrect: number;
  totalWrong: number;
  overallAccuracy: number | null;
}

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function recordCharacterOutcome(
  performance: PerformanceMap,
  phase: Phase,
  char: string,
  isCorrect: boolean,
  todayKey: string = getLocalDateKey()
): PerformanceMap {
  const key = getMasteryKey(phase, char);
  const existing = performance[key] ?? { correct: 0, wrong: 0 };

  return {
    ...performance,
    [key]: {
      correct: existing.correct + (isCorrect ? 1 : 0),
      wrong: existing.wrong + (isCorrect ? 0 : 1),
      lastMissedAt: isCorrect ? existing.lastMissedAt : todayKey,
    },
  };
}

export function getLast30DaysHeatmap(
  stats: StudyStats,
  dailyGoal: number,
  todayKey: string = getLocalDateKey()
): HeatmapDay[] {
  const history = stats.dailyHistory ?? {};
  const goal = Math.max(1, dailyGoal);
  const days: HeatmapDay[] = [];

  for (let offset = -29; offset <= 0; offset++) {
    const dateKey = addDaysToDateKey(todayKey, offset);
    const [, m, d] = dateKey.split('-').map(Number);
    const isToday = offset === 0;
    const fromHistory = history[dateKey] ?? 0;
    const count =
      isToday && stats.todayDate === todayKey
        ? Math.max(fromHistory, stats.todayReviews)
        : fromHistory;

    let level: 0 | 1 | 2 | 3 = 0;
    if (count >= goal) level = 3;
    else if (count >= Math.ceil(goal * 0.45)) level = 2;
    else if (count > 0) level = 1;

    days.push({
      dateKey,
      shortLabel: `${MONTH_SHORT[(m - 1) % 12]} ${d}`,
      count,
      level,
      isToday,
    });
  }

  return days;
}

export function computePhaseInsights(
  mastery: MasteryMap,
  performance: PerformanceMap
): PhaseInsight[] {
  return PHASE_ORDER.map((phase) => {
    const meta = PHASE_META[phase];
    const mStats = computeMasteryStats(phase, meta.data, mastery);

    let correct = 0;
    let wrong = 0;
    const prefix = `${phase}:`;
    for (const key of Object.keys(performance)) {
      if (!key.startsWith(prefix)) continue;
      const p = performance[key];
      if (!p) continue;
      correct += p.correct;
      wrong += p.wrong;
    }

    const attempts = correct + wrong;
    const accuracyPercent = attempts > 0 ? Math.round((correct / attempts) * 100) : null;

    return {
      phase,
      label: meta.label,
      symbol: meta.symbol,
      accentHex: meta.accentHex,
      total: mStats.total,
      mastered: mStats.mastered,
      learning: mStats.learning,
      percentMastered: mStats.percentMastered,
      correct,
      wrong,
      accuracyPercent,
    };
  });
}

export function computeReadinessSummary(
  mastery: MasteryMap,
  performance: PerformanceMap
): ReadinessSummary {
  const phases = computePhaseInsights(mastery, performance);
  const totalCharacters = phases.reduce((sum, p) => sum + p.total, 0);
  const masteredCharacters = phases.reduce((sum, p) => sum + p.mastered, 0);
  const learningCharacters = phases.reduce((sum, p) => sum + p.learning, 0);
  const totalCorrect = phases.reduce((sum, p) => sum + p.correct, 0);
  const totalWrong = phases.reduce((sum, p) => sum + p.wrong, 0);
  const attempts = totalCorrect + totalWrong;

  const readinessPercent =
    totalCharacters > 0 ? Math.round((masteredCharacters / totalCharacters) * 100) : 0;
  const overallAccuracy = attempts > 0 ? Math.round((totalCorrect / attempts) * 100) : null;

  return {
    totalCharacters,
    masteredCharacters,
    learningCharacters,
    readinessPercent,
    totalCorrect,
    totalWrong,
    overallAccuracy,
  };
}

export function getTroubleSpots(
  mastery: MasteryMap,
  performance: PerformanceMap,
  limit = 16
): TroubleSpotItem[] {
  const candidates = new Map<string, TroubleSpotItem>();

  for (const phase of PHASE_ORDER) {
    const meta = PHASE_META[phase];
    for (const item of meta.data) {
      const key = getMasteryKey(phase, item.char);
      const perf = performance[key];
      const status = mastery[key] ?? 'unseen';
      const wrong = perf?.wrong ?? 0;
      const correct = perf?.correct ?? 0;

      if (wrong > 0 || status === 'learning') {
        const attempts = correct + wrong;
        candidates.set(key, {
          key,
          entry: { phase, item },
          wrong,
          correct,
          accuracyPercent: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
          status,
        });
      }
    }
  }

  return Array.from(candidates.values())
    .sort((a, b) => {
      // Learning items with wrong attempts float to the top
      const aScore = a.wrong * 3 + (a.status === 'learning' ? 2 : 0);
      const bScore = b.wrong * 3 + (b.status === 'learning' ? 2 : 0);
      if (bScore !== aScore) return bScore - aScore;
      const aAcc = a.accuracyPercent ?? 50;
      const bAcc = b.accuracyPercent ?? 50;
      return aAcc - bAcc;
    })
    .slice(0, limit);
}
