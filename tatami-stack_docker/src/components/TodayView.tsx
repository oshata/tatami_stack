import { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Pin,
  Target,
  Trophy,
} from 'lucide-react';
import { MasteryMap, Phase, RecentDestination, SrsMap, StudyStats } from '../types';
import {
  computeMasteryStats,
  getEffectiveStreak,
  getEffectiveTodayReviews,
  PHASE_META,
  PHASE_ORDER,
} from '../utils/studyEngine';
import { getLast7DaysActivity, getNextUpcomingReviewDays } from '../utils/srs';
import {
  computeTodayPlan,
  getStudioById,
  NavSection,
  STUDIO_CATALOG,
  StudioCategory,
  TodayPlan,
} from '../utils/navigation';
import { getStudioAccentClasses, getStudioIcon } from './studioIcons';

interface TodayViewProps {
  mastery: MasteryMap;
  srs: SrsMap;
  stats: StudyStats;
  dailyGoal: number;
  starredCount: number;
  notesCount: number;
  customDecksCount: number;
  pinnedStudios: string[];
  recentDestinations: RecentDestination[];
  onUpdateDailyGoal: (goal: number) => void;
  onSelectPhase: (phase: Phase) => void;
  onOpenStudio: (studioId: string) => void;
  onOpenPracticeCategory: (category: StudioCategory) => void;
  onStudyDueSrs: () => void;
  onQuizDueSrs: () => void;
  onNavigateSection: (section: NavSection) => void;
}

const GOAL_PRESETS = [10, 15, 25, 40] as const;

interface StudyAreaStackCard {
  id: string;
  symbol: string;
  title: string;
  subtitle: string;
  statText: string;
  progressPercent?: number;
  faceBg: string;
  midCardBg: string;
  backCardBg: string;
  onClick: () => void;
}

export default function TodayView({
  mastery,
  srs,
  stats,
  dailyGoal,
  starredCount,
  notesCount,
  customDecksCount,
  pinnedStudios,
  recentDestinations,
  onUpdateDailyGoal,
  onSelectPhase,
  onOpenStudio,
  onOpenPracticeCategory,
  onStudyDueSrs,
  onQuizDueSrs,
  onNavigateSection,
}: TodayViewProps) {
  const [editingGoal, setEditingGoal] = useState(false);

  const plan = computeTodayPlan({
    mastery,
    srs,
    stats,
    dailyGoal,
    recentDestinations,
  });

  const phaseStatsMap = Object.fromEntries(
    PHASE_ORDER.map((id) => [id, computeMasteryStats(id, PHASE_META[id].data, mastery)])
  ) as Record<Phase, ReturnType<typeof computeMasteryStats>>;

  const kanaTotal = phaseStatsMap.hiragana.total + phaseStatsMap.katakana.total;
  const kanaMastered = phaseStatsMap.hiragana.mastered + phaseStatsMap.katakana.mastered;
  const kanaPercent = Math.round((kanaMastered / Math.max(1, kanaTotal)) * 100);

  const kanjiPhases: Phase[] = ['kanji1', 'kanji2', 'kanji3', 'kanji4'];
  const kanjiTotal = kanjiPhases.reduce((sum, id) => sum + phaseStatsMap[id].total, 0);
  const kanjiMastered = kanjiPhases.reduce((sum, id) => sum + phaseStatsMap[id].mastered, 0);
  const kanjiPercent = Math.round((kanjiMastered / Math.max(1, kanjiTotal)) * 100);

  const totalCharacters = kanaTotal + kanjiTotal;
  const totalMastered = kanaMastered + kanjiMastered;
  const streakDays = getEffectiveStreak(stats);
  const todayReviews = getEffectiveTodayReviews(stats);
  const goalPercent = Math.min(100, Math.round((todayReviews / Math.max(1, dailyGoal)) * 100));
  const goalReached = todayReviews >= dailyGoal;
  const last7Days = getLast7DaysActivity(stats);
  const nextReviewDays = getNextUpcomingReviewDays(srs);

  const runAction = (action: TodayPlan['heroAction']) => {
    if (action.type === 'srs') {
      onStudyDueSrs();
    } else if (action.type === 'phase') {
      onSelectPhase(action.phase);
    } else {
      onOpenStudio(action.studioId);
    }
  };

  const speakingCount = STUDIO_CATALOG.filter((s) => s.category === 'speaking').length;
  const grammarCount = STUDIO_CATALOG.filter((s) => s.category === 'grammar').length;
  const writingCount = STUDIO_CATALOG.filter((s) => s.category === 'writing').length;

  const studyAreaStacks: StudyAreaStackCard[] = [
    {
      id: 'kana',
      symbol: 'あ',
      title: 'Hiragana & Katakana',
      subtitle: 'Core phonetic decks, sound groups & audio charts',
      statText: `${kanaMastered}/${kanaTotal} mastered`,
      progressPercent: kanaPercent,
      faceBg: 'bg-[#B3003B]',
      midCardBg: 'bg-[#8A002D]',
      backCardBg: 'bg-[#5E001F]',
      onClick: () => onNavigateSection('learn'),
    },
    {
      id: 'kanji',
      symbol: '漢',
      title: 'Kanji Mastery (N5)',
      subtitle: 'Kanji 1–4 decks, mnemonics & 6-stage roadmap',
      statText: `${kanjiMastered}/${kanjiTotal} mastered`,
      progressPercent: kanjiPercent,
      faceBg: 'bg-[#3B0086]',
      midCardBg: 'bg-[#2C0066]',
      backCardBg: 'bg-[#1E0047]',
      onClick: () => onNavigateSection('learn'),
    },
    {
      id: 'speaking',
      symbol: '話',
      title: 'Speaking & Reading',
      subtitle: 'Listening Lab, Short Stories, Phrasebook, Dialogues & Pitch',
      statText: `${speakingCount} interactive labs`,
      faceBg: 'bg-[#009966]',
      midCardBg: 'bg-[#00734D]',
      backCardBg: 'bg-[#004F35]',
      onClick: () => onOpenPracticeCategory('speaking'),
    },
    {
      id: 'grammar',
      symbol: '文',
      title: 'Grammar & Drills',
      subtitle: 'Counters Lab, IME Typing, N5 Patterns, Sentence Builder & Match',
      statText: `${grammarCount} interactive labs`,
      faceBg: 'bg-[#D97700]',
      midCardBg: 'bg-[#A85C00]',
      backCardBg: 'bg-[#754000]',
      onClick: () => onOpenPracticeCategory('grammar'),
    },
    {
      id: 'writing',
      symbol: '書',
      title: 'Writing & Stroke Lab',
      subtitle: 'Writing Quiz, Stroke Coach, Kanji Radicals, Kana Bridge & Print',
      statText: `${writingCount} interactive labs`,
      faceBg: 'bg-[#0033A0]',
      midCardBg: 'bg-[#002678]',
      backCardBg: 'bg-[#001A54]',
      onClick: () => onOpenPracticeCategory('writing'),
    },
    {
      id: 'library',
      symbol: '星',
      title: 'My Library & Review',
      subtitle: 'Starred deck, personal notes, trouble spots & heatmap',
      statText: `${starredCount} starred · ${notesCount} notes · ${customDecksCount} decks`,
      faceBg: 'bg-[#0088B3]',
      midCardBg: 'bg-[#006687]',
      backCardBg: 'bg-[#00475E]',
      onClick: () => onNavigateSection('library'),
    },
  ];

  const pinnedItems = pinnedStudios
    .map((id) => getStudioById(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="w-full max-w-5xl space-y-6" data-testid="today-view">
      {/* Header + Compact Continue / Recommended Strip */}
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
              Today&apos;s Study Stacks
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#9A948F] font-medium tabular-nums">
              <span>
                <strong className="text-[#E2DFD8] font-semibold">{totalMastered}</strong> of{' '}
                {totalCharacters} mastered
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#FF6B91] font-semibold">
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                {streakDays} {streakDays === 1 ? 'day' : 'days'} streak
              </span>
              <span aria-hidden="true">·</span>
              <span>{todayReviews} reviewed today</span>
              {plan.dueCount === 0 && nextReviewDays !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#2CE09B]">Next SRS in {nextReviewDays}d</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Focused Continue / Recommended Next Banner */}
        <section
          aria-label="Recommended next study session"
          data-testid="today-hero-card"
          className="relative overflow-hidden rounded-2xl bg-[#131417] border border-[#2A2B31] px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B91]">
              {plan.heroKicker}
            </div>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 mt-0.5">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#E2DFD8] tracking-tight">
                {plan.heroTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#9A948F]">{plan.heroSubtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => runAction(plan.heroAction)}
              data-testid="today-hero-cta"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF3366] hover:bg-[#E02857] text-white font-bold text-xs sm:text-sm transition-colors whitespace-nowrap"
            >
              <span>{plan.heroCta}</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            {plan.dueCount > 0 && plan.heroAction.type === 'srs' && (
              <button
                type="button"
                onClick={onQuizDueSrs}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] text-[#E2DFD8] font-bold text-xs sm:text-sm transition-colors whitespace-nowrap"
              >
                <Trophy className="w-4 h-4 text-[#E6B84C]" />
                <span>Quiz Due</span>
              </button>
            )}
          </div>
        </section>
      </header>

      {/* Tactile Study Area Card Stacks (3x2 Physical Layered Decks) */}
      <section aria-label="Study area card stacks" data-testid="study-area-stacks">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#9A948F]">
            Choose a Study Stack
          </h2>
          <span className="text-xs text-[#9A948F]">Tap any stack to enter</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-5">
          {studyAreaStacks.map((card, idx) => (
            <motion.button
              key={card.id}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, delay: idx * 0.025 }}
              onClick={card.onClick}
              data-testid={`study-stack-${card.id}`}
              className="relative pb-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3366] rounded-2xl"
            >
              {/* Back-most stacked card layer */}
              <div
                aria-hidden="true"
                className={`absolute inset-x-4 bottom-0 top-3 rounded-2xl ${card.backCardBg} border border-white/10 transition-transform duration-200 group-hover:translate-y-1`}
              />
              {/* Middle stacked card layer */}
              <div
                aria-hidden="true"
                className={`absolute inset-x-2 bottom-1 top-1.5 rounded-2xl ${card.midCardBg} border border-white/10 transition-transform duration-200 group-hover:translate-y-0.5`}
              />
              {/* Front tactile deck face */}
              <div
                className={`relative z-10 w-full h-full p-5 rounded-2xl ${card.faceBg} text-white border border-white/15 shadow-lg overflow-hidden transition-transform duration-200 group-hover:-translate-y-1 flex flex-col justify-between min-h-[148px]`}
              >
                {/* Oversized Japanese watermark */}
                <div
                  aria-hidden="true"
                  className="font-jp absolute -right-2 -bottom-5 opacity-14 group-hover:opacity-22 transition-opacity select-none pointer-events-none"
                >
                  <span className="text-[6rem] font-bold leading-none">{card.symbol}</span>
                </div>

                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <span className="font-jp text-3xl font-bold leading-none">{card.symbol}</span>
                    <ChevronRight className="w-4 h-4 text-white/75 group-hover:translate-x-0.5 transition-transform shrink-0 mt-1" />
                  </div>
                  <h3 className="text-lg font-extrabold tracking-tight leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-xs text-white/85 mt-1 leading-relaxed line-clamp-2">
                    {card.subtitle}
                  </p>
                </div>

                <div className="relative z-10 mt-4 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-white/90 tabular-nums truncate">
                    {card.statText}
                  </div>
                  {typeof card.progressPercent === 'number' && (
                    <div className="h-1.5 w-full rounded-full bg-black/25 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-white/90 transition-all duration-300"
                        style={{ width: `${card.progressPercent}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Daily Goal & 7-Day Activity Strip */}
      <section
        aria-label="Daily review goal and 7-day study activity"
        data-testid="daily-goal-strip"
        className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#E2DFD8]">
              <Target
                className={`w-4 h-4 shrink-0 ${goalReached ? 'text-[#2CE09B]' : 'text-[#6482FF]'}`}
              />
              <span>Daily Goal</span>
              <span className="font-mono font-semibold text-[#9A948F] tabular-nums">
                {todayReviews} / {dailyGoal}
              </span>
              {goalReached && <span className="text-xs font-bold text-[#2CE09B]">Done</span>}
            </div>

            <button
              type="button"
              onClick={() => setEditingGoal((prev) => !prev)}
              aria-expanded={editingGoal}
              className="text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors"
            >
              {editingGoal ? 'Close' : 'Edit goal'}
            </button>
          </div>

          <div className="h-2 w-full rounded-full bg-[#22242A] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                goalReached ? 'bg-[#009966]' : 'bg-[#6482FF]'
              }`}
              style={{ width: `${goalPercent}%` }}
            />
          </div>

          {editingGoal && (
            <div
              className="mt-2.5 flex items-center gap-1.5 flex-wrap"
              data-testid="daily-goal-presets"
            >
              <span className="text-[11px] text-[#9A948F] mr-1">Cards / day:</span>
              {GOAL_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    onUpdateDailyGoal(preset);
                    setEditingGoal(false);
                  }}
                  aria-pressed={dailyGoal === preset}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold tabular-nums transition-colors ${
                    dailyGoal === preset
                      ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                      : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          )}
        </div>

        <div
          className="flex items-center justify-between md:justify-end gap-1.5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#2A2B31]"
          data-testid="seven-day-strip"
        >
          {last7Days.map((day) => {
            const hitGoal = day.count >= dailyGoal;
            const hasActivity = day.count > 0;
            const cellStyle = hitGoal
              ? 'bg-[#0B291F] border-[#009966] text-[#2CE09B]'
              : hasActivity
                ? 'bg-[#212438] border-[#6482FF]/80 text-[#E2DFD8]'
                : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F]/60';

            return (
              <div
                key={day.dateKey}
                title={`${day.dateKey}: ${day.count} reviews`}
                className="flex flex-col items-center gap-1 min-w-[2.4rem]"
              >
                <div
                  className={`w-9 h-8 rounded-lg border flex items-center justify-center font-mono text-xs font-bold tabular-nums ${cellStyle} ${
                    day.isToday ? 'ring-1 ring-[#FF3366]/70' : ''
                  }`}
                >
                  {day.count}
                </div>
                <span
                  className={`text-[10px] font-semibold ${
                    day.isToday ? 'text-[#E2DFD8]' : 'text-[#9A948F]'
                  }`}
                >
                  {day.dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3-Step Daily Routine */}
      <section
        aria-label="3-step daily routine"
        data-testid="today-routine"
        className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-5"
      >
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div>
            <h2 className="text-base font-extrabold text-[#E2DFD8]">3-Step Daily Routine</h2>
            <p className="text-xs text-[#9A948F]">
              A balanced 10-minute loop: refresh memory, learn characters, and apply them.
            </p>
          </div>
          <span className="text-xs font-mono text-[#9A948F] tabular-nums shrink-0">
            {plan.routineSteps.filter((s) => s.done).length} / 3 done
          </span>
        </div>

        <div className="divide-y divide-[#2A2B31]">
          {plan.routineSteps.map((step) => (
            <div
              key={step.id}
              className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-7 h-7 rounded-lg border flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5 ${
                    step.done
                      ? 'bg-[#0B291F] border-[#009966] text-[#2CE09B]'
                      : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F]'
                  }`}
                >
                  {step.done ? <CheckCircle2 className="w-4 h-4" /> : step.stepNumber}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#E2DFD8]">{step.title}</div>
                  <p className="text-xs text-[#9A948F] mt-0.5 line-clamp-1">{step.subtitle}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => runAction(step.action)}
                className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] text-xs font-bold text-[#E2DFD8] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <span>{step.ctaLabel}</span>
                <ChevronRight className="w-3.5 h-3.5 text-[#9A948F]" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Pinned Studios & Recently Used Shelf */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pinned Favorites */}
        <section
          aria-label="Pinned favorite studios"
          data-testid="today-pinned-shelf"
          className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-5"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-extrabold text-[#E2DFD8] inline-flex items-center gap-2">
              <Pin className="w-4 h-4 text-[#FF6B91]" />
              <span>Pinned Studios</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('practice')}
              className="text-xs font-semibold text-[#6482FF] hover:text-[#8CA3FF]"
            >
              Manage pins
            </button>
          </div>

          {pinnedItems.length === 0 ? (
            <p className="text-xs text-[#9A948F] py-2">
              Pin your go-to studios from the Practice hub for one-click launch here and in your
              sidebar.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {pinnedItems.map((studio) => {
                const Icon = getStudioIcon(studio.id);
                const accent = getStudioAccentClasses(studio.accent);
                return (
                  <button
                    key={studio.id}
                    type="button"
                    onClick={() => onOpenStudio(studio.id)}
                    className={`p-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31] ${accent.hoverBorder} text-left flex items-center gap-2.5 transition-colors`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${accent.iconBox}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#E2DFD8] truncate">
                        {studio.shortTitle}
                      </div>
                      <div className="text-[11px] text-[#9A948F] truncate">{studio.cta}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Recently Used */}
        <section
          aria-label="Recently visited destinations"
          data-testid="today-recent-shelf"
          className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-5"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-extrabold text-[#E2DFD8] inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#6482FF]" />
              <span>Recently Used</span>
            </h2>
            <span className="text-[11px] text-[#9A948F]">Jump right back in</span>
          </div>

          {recentDestinations.length === 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-[#9A948F]">
                Levels and studios you visit appear here automatically. Quick starters:
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectPhase('hiragana')}
                  className="px-3 py-1.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#FF3366]/70 text-xs font-bold text-[#E2DFD8] transition-colors"
                >
                  Hiragana
                </button>
                <button
                  type="button"
                  onClick={() => onOpenStudio('dialogues')}
                  className="px-3 py-1.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#FF3366]/70 text-xs font-bold text-[#E2DFD8] transition-colors"
                >
                  Travel Dialogues
                </button>
                <button
                  type="button"
                  onClick={() => onOpenStudio('stroke-coach')}
                  className="px-3 py-1.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#FF3366]/70 text-xs font-bold text-[#E2DFD8] transition-colors"
                >
                  Stroke Coach
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {recentDestinations.map((dest) => (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => {
                    if (dest.kind === 'phase') {
                      onSelectPhase(dest.target as Phase);
                    } else {
                      onOpenStudio(dest.target);
                    }
                  }}
                  className="p-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF]/70 text-left flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#E2DFD8] truncate">{dest.label}</div>
                    <div className="text-[11px] text-[#9A948F] capitalize">{dest.kind}</div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[#9A948F] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
