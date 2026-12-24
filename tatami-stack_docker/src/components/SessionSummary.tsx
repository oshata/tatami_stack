import { motion } from 'motion/react';
import { SessionSummaryData } from '../types';
import { Check, Flame, RotateCcw, Shuffle, Trophy } from 'lucide-react';

interface SessionSummaryProps {
  summary: SessionSummaryData;
  streakDays: number;
  todayReviews: number;
  onQuizStack: () => void;
  onStudyAgain: () => void;
  onBack: () => void;
  backLabel: string;
}

export default function SessionSummary({
  summary,
  streakDays,
  todayReviews,
  onQuizStack,
  onStudyAgain,
  onBack,
  backLabel,
}: SessionSummaryProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.18 }}
      className="bg-[#131417] p-6 sm:p-8 rounded-3xl border border-[#2A2B31] shadow-2xl max-w-md w-full text-center"
      data-testid="session-summary"
    >
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#0B291F] border border-[#009966]/60 text-[#2CE09B] mb-4">
        <Check className="w-7 h-7" />
      </div>

      <h2 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
        Stack Complete
      </h2>
      <p className="text-sm text-[#9A948F] mt-1">{summary.title}</p>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-2.5 mt-6">
        <div className="p-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31]">
          <div className="text-xl font-extrabold text-[#E2DFD8] font-mono tabular-nums">
            {summary.reviewedCount}
          </div>
          <div className="text-[11px] text-[#9A948F] mt-0.5">Reviewed</div>
        </div>
        <div className="p-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31]">
          <div className="text-xl font-extrabold text-[#2CE09B] font-mono tabular-nums">
            {summary.masteredCount}
          </div>
          <div className="text-[11px] text-[#9A948F] mt-0.5">Got It</div>
        </div>
        <div className="p-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31]">
          <div className="text-xl font-extrabold text-[#E6B84C] font-mono tabular-nums">
            {summary.learningCount}
          </div>
          <div className="text-[11px] text-[#9A948F] mt-0.5">Learning</div>
        </div>
      </div>

      {/* Daily Streak Strip */}
      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#9A948F] tabular-nums">
        <span className="inline-flex items-center gap-1 font-semibold text-[#FF6B91]">
          <Flame className="w-3.5 h-3.5" aria-hidden="true" />
          {streakDays} {streakDays === 1 ? 'day' : 'days'} streak
        </span>
        <span aria-hidden="true">·</span>
        <span>{todayReviews} reviewed today</span>
      </div>

      {/* Actions */}
      <div className="mt-6 space-y-2.5">
        <button
          type="button"
          onClick={onQuizStack}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] transition-colors shadow-lg"
        >
          <Trophy className="w-4 h-4 text-[#E6B84C]" />
          <span>Quiz This Stack</span>
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onStudyAgain}
            className="flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#E2DFD8] font-bold text-sm hover:border-[#6482FF] transition-colors"
          >
            <Shuffle className="w-4 h-4" />
            <span>Study Again</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#9A948F] font-bold text-sm hover:text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{backLabel}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
