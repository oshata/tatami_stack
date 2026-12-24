import {
  AlertTriangle,
  BarChart3,
  ChevronRight,
  Flame,
  LayoutGrid,
  Trophy,
  Volume2,
} from 'lucide-react';
import {
  MasteryMap,
  PerformanceMap,
  StudyDeckEntry,
  StudyStats,
} from '../types';
import {
  computePhaseInsights,
  computeReadinessSummary,
  getLast30DaysHeatmap,
  getTroubleSpots,
} from '../utils/analytics';
import { getEffectiveStreak, PHASE_META } from '../utils/studyEngine';
import { getSpeechTextForItem, speakJapanese } from '../utils/speech';

interface InsightsViewProps {
  mastery: MasteryMap;
  performance: PerformanceMap;
  stats: StudyStats;
  dailyGoal: number;
  embedded?: boolean;
  onDrillTroubleSpots: (entries: StudyDeckEntry[]) => void;
  onQuizTroubleSpots: (entries: StudyDeckEntry[]) => void;
  onBackToMain: () => void;
}

export default function InsightsView({
  mastery,
  performance,
  stats,
  dailyGoal,
  embedded = false,
  onDrillTroubleSpots,
  onQuizTroubleSpots,
  onBackToMain,
}: InsightsViewProps) {
  const readiness = computeReadinessSummary(mastery, performance);
  const phaseInsights = computePhaseInsights(mastery, performance);
  const heatmap = getLast30DaysHeatmap(stats, dailyGoal);
  const troubleSpots = getTroubleSpots(mastery, performance, 16);
  const streakDays = getEffectiveStreak(stats);
  const activeDaysIn30 = heatmap.filter((d) => d.count > 0).length;
  const goalDaysIn30 = heatmap.filter((d) => d.level === 3).length;

  const troubleEntries = troubleSpots.map((t) => t.entry);

  return (
    <div className={embedded ? 'w-full' : 'w-full max-w-5xl px-2 sm:px-4'} data-testid="insights-view">
      {/* Top Bar */}
      {!embedded && (
        <div className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={onBackToMain}
            className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-semibold transition-colors text-sm py-2 pr-2"
          >
            <LayoutGrid className="w-4 h-4 mr-1.5" />
            <span>Main Menu</span>
          </button>

          <span className="text-xs font-mono text-[#9A948F] tabular-nums">
            {stats.totalReviews} total reviews
          </span>
        </div>
      )}

      {/* Header */}
      <header className="mb-6 flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[#102920] border border-[#009966]/50 text-[#2CE09B] flex items-center justify-center shrink-0">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
            Progress &amp; Weak-Spot Insights
          </h1>
          <p className="text-xs sm:text-sm text-[#9A948F]">
            Track your JLPT N5 readiness, 30-day consistency, and characters that need extra drill.
          </p>
        </div>
      </header>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <div className="p-4 rounded-2xl bg-[#131417] border border-[#2A2B31]">
          <div className="text-xs text-[#9A948F] font-medium">JLPT N5 Readiness</div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[#2CE09B] mt-1 tabular-nums">
            {readiness.readinessPercent}%
          </div>
          <div className="text-[11px] text-[#9A948F] mt-1 tabular-nums">
            {readiness.masteredCharacters} / {readiness.totalCharacters} mastered
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#131417] border border-[#2A2B31]">
          <div className="text-xs text-[#9A948F] font-medium">Overall Accuracy</div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[#6482FF] mt-1 tabular-nums">
            {readiness.overallAccuracy !== null ? `${readiness.overallAccuracy}%` : '—'}
          </div>
          <div className="text-[11px] text-[#9A948F] mt-1 tabular-nums">
            {readiness.totalCorrect + readiness.totalWrong > 0
              ? `${readiness.totalCorrect} right · ${readiness.totalWrong} missed`
              : 'Complete quizzes or cards to track'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#131417] border border-[#2A2B31]">
          <div className="text-xs text-[#9A948F] font-medium">Active Streak</div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[#FF6B91] mt-1 tabular-nums inline-flex items-center gap-1.5">
            <Flame className="w-5 h-5" aria-hidden="true" />
            <span>{streakDays}d</span>
          </div>
          <div className="text-[11px] text-[#9A948F] mt-1 tabular-nums">
            {activeDaysIn30} active days in last 30
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#131417] border border-[#2A2B31]">
          <div className="text-xs text-[#9A948F] font-medium">Daily Goal Hits (30d)</div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[#E6B84C] mt-1 tabular-nums">
            {goalDaysIn30}
          </div>
          <div className="text-[11px] text-[#9A948F] mt-1 tabular-nums">
            Goal: {dailyGoal} cards / day
          </div>
        </div>
      </div>

      {/* 30-Day Activity Heatmap */}
      <section
        aria-label="30-day study activity heatmap"
        data-testid="thirty-day-heatmap"
        className="mb-5 bg-[#131417] border border-[#2A2B31] rounded-2xl p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-extrabold text-[#E2DFD8]">30-Day Activity Heatmap</h2>
            <p className="text-xs text-[#9A948F]">
              Daily review volume across the past 30 days (bright green = daily goal reached)
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#9A948F]">
            <span>Less</span>
            <span className="w-3.5 h-3.5 rounded bg-[#1A1C21] border border-[#2A2B31]" />
            <span className="w-3.5 h-3.5 rounded bg-[#1E2542] border border-[#6482FF]/50" />
            <span className="w-3.5 h-3.5 rounded bg-[#27386E] border border-[#6482FF]" />
            <span className="w-3.5 h-3.5 rounded bg-[#0B291F] border border-[#009966]" />
            <span>Goal</span>
          </div>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {heatmap.map((day) => {
            const cellClass =
              day.level === 3
                ? 'bg-[#0B291F] border-[#009966] text-[#2CE09B]'
                : day.level === 2
                  ? 'bg-[#27386E] border-[#6482FF] text-white'
                  : day.level === 1
                    ? 'bg-[#1E2542] border-[#6482FF]/50 text-[#E2DFD8]'
                    : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F]/60';

            return (
              <div
                key={day.dateKey}
                title={`${day.shortLabel} (${day.dateKey}): ${day.count} reviews`}
                className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center ${cellClass} ${
                  day.isToday ? 'ring-1 ring-[#FF3366]' : ''
                }`}
              >
                <span className="font-mono text-sm font-bold tabular-nums leading-none">
                  {day.count}
                </span>
                <span className="text-[10px] mt-1 opacity-80 whitespace-nowrap">
                  {day.shortLabel}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Two-Column Split: Per-Phase Breakdown + Trouble Spots */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Phase Breakdown */}
        <section className="lg:col-span-5 bg-[#131417] border border-[#2A2B31] rounded-2xl p-5">
          <h2 className="text-base font-extrabold text-[#E2DFD8] mb-3.5">
            Mastery &amp; Accuracy by Phase
          </h2>
          <div className="space-y-3.5">
            {phaseInsights.map((p) => (
              <div key={p.phase}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <div className="flex items-center gap-2 font-bold text-[#E2DFD8]">
                    <span className="font-jp text-base">{p.symbol}</span>
                    <span>{p.label}</span>
                  </div>
                  <div className="font-mono text-[#9A948F] tabular-nums">
                    <span className="text-[#E2DFD8] font-semibold">
                      {p.mastered}/{p.total}
                    </span>
                    {' · '}
                    <span>
                      {p.accuracyPercent !== null ? `${p.accuracyPercent}% acc` : 'no quiz yet'}
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-[#22242A] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${p.percentMastered}%`,
                      backgroundColor: p.accentHex,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Trouble Spots */}
        <section
          className="lg:col-span-7 bg-[#131417] border border-[#2A2B31] rounded-2xl p-5"
          data-testid="trouble-spots-section"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#2B1620] border border-[#FF3366]/50 text-[#FF6B91] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-[#E2DFD8]">
                  Trouble Spots ({troubleSpots.length})
                </h2>
                <p className="text-xs text-[#9A948F]">
                  Characters with missed answers or marked &ldquo;Still Learning&rdquo;
                </p>
              </div>
            </div>

            {troubleEntries.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onDrillTroubleSpots(troubleEntries)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF3366] text-white font-bold text-xs hover:bg-[#E02857] transition-colors whitespace-nowrap"
                >
                  <span>Drill Trouble Spots</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onQuizTroubleSpots(troubleEntries)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#E2DFD8] font-bold text-xs hover:border-[#6482FF] transition-colors whitespace-nowrap"
                >
                  <Trophy className="w-3.5 h-3.5 text-[#E6B84C]" />
                  <span>Quiz These</span>
                </button>
              </div>
            )}
          </div>

          {troubleSpots.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#1A1C21] border border-[#2A2B31] text-center">
              <p className="text-sm font-semibold text-[#E2DFD8]">No trouble spots detected yet</p>
              <p className="text-xs text-[#9A948F] mt-1">
                As you take quizzes and rate flashcards as &ldquo;Still Learning&rdquo;, your
                trickiest characters will gather here for one-tap review.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {troubleSpots.map((spot) => {
                const meta = PHASE_META[spot.entry.phase];
                const kanjiMeaning =
                  meta.isKanji && 'meaning' in spot.entry.item ? spot.entry.item.meaning : null;

                return (
                  <div
                    key={spot.key}
                    className="p-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31] flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-jp text-2xl font-bold text-[#E2DFD8] w-9 text-center shrink-0">
                        {spot.entry.item.char}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#E2DFD8] truncate">
                          {kanjiMeaning ?? spot.entry.item.romaji}
                        </div>
                        <div className="text-[11px] text-[#9A948F] font-mono tabular-nums truncate">
                          {meta.label}
                          {' · '}
                          {spot.wrong > 0 ? (
                            <span className="text-[#FF6B91]">{spot.wrong}× miss</span>
                          ) : (
                            <span className="text-[#E6B84C]">Learning</span>
                          )}
                          {spot.accuracyPercent !== null ? ` · ${spot.accuracyPercent}%` : ''}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        speakJapanese(getSpeechTextForItem(spot.entry.item, meta.isKanji))
                      }
                      aria-label={`Play pronunciation for ${spot.entry.item.char}`}
                      className="w-8 h-8 rounded-lg border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] flex items-center justify-center shrink-0 transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
