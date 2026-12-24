import { MasteryMap, Phase, SrsCardState, SrsMap, StudyDeckEntry, StudyStats } from '../types';
import { getLocalDateKey, PHASE_META } from './studyEngine';

export const SRS_INTERVALS = [1, 3, 7, 14, 30] as const;

export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return getLocalDateKey();
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function diffDateKeys(fromKey: string, toKey: string): number {
  const [y1, m1, d1] = fromKey.split('-').map(Number);
  const [y2, m2, d2] = toKey.split('-').map(Number);
  if (!y1 || !m1 || !d1 || !y2 || !m2 || !d2) return 0;
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

/**
 * Advances or resets a card's spaced repetition interval.
 * Mastered: 0 -> 1 -> 3 -> 7 -> 14 -> 30 days.
 * Learning: resets to 0 days (due today).
 */
export function updateSrsCard(
  current: SrsCardState | undefined,
  outcome: 'mastered' | 'learning',
  todayKey: string = getLocalDateKey()
): SrsCardState {
  const prevReviews = current?.reviews ?? 0;

  if (outcome === 'learning') {
    return {
      intervalDays: 0,
      nextReviewDate: todayKey,
      reviews: prevReviews + 1,
    };
  }

  const prevInterval = current?.intervalDays ?? 0;
  let nextInterval: number = SRS_INTERVALS[0];
  for (const step of SRS_INTERVALS) {
    if (step > prevInterval) {
      nextInterval = step;
      break;
    }
    nextInterval = SRS_INTERVALS[SRS_INTERVALS.length - 1];
  }

  return {
    intervalDays: nextInterval,
    nextReviewDate: addDaysToDateKey(todayKey, nextInterval),
    reviews: prevReviews + 1,
  };
}

/**
 * Returns all characters currently due for SRS review (nextReviewDate <= todayKey),
 * ordered most-overdue first.
 */
export function getDueSrsEntries(
  srs: SrsMap,
  mastery: MasteryMap,
  todayKey: string = getLocalDateKey()
): StudyDeckEntry[] {
  const dueList: { entry: StudyDeckEntry; nextReviewDate: string; intervalDays: number }[] = [];

  for (const key of Object.keys(srs)) {
    const state = srs[key];
    if (!state || !state.nextReviewDate) continue;
    if (state.nextReviewDate > todayKey) continue;

    // Only keep items that are actively studied (learning or mastered)
    const mStatus = mastery[key];
    if (mStatus === 'unseen') continue;

    const sepIdx = key.indexOf(':');
    if (sepIdx <= 0) continue;
    const phase = key.slice(0, sepIdx) as Phase;
    const char = key.slice(sepIdx + 1);
    const meta = PHASE_META[phase];
    if (!meta) continue;

    const found = meta.data.find((c) => c.char === char);
    if (!found) continue;

    dueList.push({
      entry: { phase, item: found },
      nextReviewDate: state.nextReviewDate,
      intervalDays: state.intervalDays,
    });
  }

  dueList.sort((a, b) => {
    if (a.nextReviewDate !== b.nextReviewDate) {
      return a.nextReviewDate.localeCompare(b.nextReviewDate);
    }
    return a.intervalDays - b.intervalDays;
  });

  return dueList.map((d) => d.entry);
}

/**
 * Returns the number of days until the earliest future scheduled SRS card,
 * or null if no future cards are scheduled.
 */
export function getNextUpcomingReviewDays(
  srs: SrsMap,
  todayKey: string = getLocalDateKey()
): number | null {
  let minDays: number | null = null;

  for (const key of Object.keys(srs)) {
    const state = srs[key];
    if (!state || !state.nextReviewDate) continue;
    const diff = diffDateKeys(todayKey, state.nextReviewDate);
    if (diff > 0 && (minDays === null || diff < minDays)) {
      minDays = diff;
    }
  }

  return minDays;
}

export interface DayActivityPoint {
  dateKey: string;
  dayLabel: string;
  count: number;
  isToday: boolean;
}

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function getLast7DaysActivity(
  stats: StudyStats,
  todayKey: string = getLocalDateKey()
): DayActivityPoint[] {
  const history = stats.dailyHistory ?? {};
  const result: DayActivityPoint[] = [];

  for (let offset = -6; offset <= 0; offset++) {
    const dateKey = addDaysToDateKey(todayKey, offset);
    const [y, m, d] = dateKey.split('-').map(Number);
    const weekdayIdx = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const isToday = offset === 0;
    const fromHistory = history[dateKey] ?? 0;
    const count =
      isToday && stats.todayDate === todayKey
        ? Math.max(fromHistory, stats.todayReviews)
        : fromHistory;

    result.push({
      dateKey,
      dayLabel: WEEKDAY_SHORT[weekdayIdx],
      count,
      isToday,
    });
  }

  return result;
}
