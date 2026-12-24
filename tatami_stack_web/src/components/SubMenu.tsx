import { useState } from 'react';
import { motion } from 'motion/react';
import { MasteryMap, Phase, StudyGroup } from '../types';
import {
  ChevronRight,
  LayoutGrid,
  Trophy,
  Shuffle,
  ListOrdered,
  BookOpen,
  RotateCcw,
  Star,
} from 'lucide-react';
import { computeMasteryStats, getGroupItems, PHASE_META } from '../utils/studyEngine';

interface SubMenuProps {
  phase: Phase;
  mastery: MasteryMap;
  starred: string[];
  shuffled: boolean;
  onToggleShuffle: (shuffled: boolean) => void;
  onSelectGroup: (group: StudyGroup | 'all' | 'learning' | 'starred') => void;
  onOpenQuizSetup: () => void;
  onOpenReference: () => void;
  onResetPhaseMastery: () => void;
  onBackToMain: () => void;
}

export default function SubMenu({
  phase,
  mastery,
  starred,
  shuffled,
  onToggleShuffle,
  onSelectGroup,
  onOpenQuizSetup,
  onOpenReference,
  onResetPhaseMastery,
  onBackToMain,
}: SubMenuProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const cat = PHASE_META[phase];
  const phaseStats = computeMasteryStats(phase, cat.data, mastery);
  const phaseStarredCount = getGroupItems(phase, 'starred', mastery, starred).length;

  return (
    <div className="w-full max-w-2xl px-1 sm:px-0">
      <header className="flex justify-between items-center mb-5">
        <button
          type="button"
          onClick={onBackToMain}
          className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-semibold transition-colors text-sm py-2 pr-2"
        >
          <LayoutGrid className="w-4 h-4 mr-2" />
          Main Menu
        </button>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#E2DFD8] tracking-tight">
          {cat.label} <span className="text-[#FF3366]">Stack</span>
        </h1>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="flex flex-col"
      >
        {/* Phase Header Banner */}
        <div className={`p-5 rounded-t-2xl ${cat.color} text-white shadow-md`}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="font-jp text-3xl font-bold leading-none">{cat.symbol}</span>
              <div>
                <h2 className="text-xl font-extrabold tracking-tight leading-tight">
                  {cat.label}
                </h2>
                <div className="text-xs text-white/85 font-medium tabular-nums mt-0.5 flex items-center gap-1.5">
                  <span>
                    {phaseStats.mastered} / {phaseStats.total} mastered
                  </span>
                  {phaseStats.learning > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{phaseStats.learning} learning</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="text-right font-mono font-bold text-lg tabular-nums">
              {phaseStats.percentMastered}%
            </div>
          </div>

          <div className="mt-3.5 h-1.5 w-full rounded-full bg-black/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-white/90 transition-all duration-300"
              style={{ width: `${phaseStats.percentMastered}%` }}
            />
          </div>
        </div>

        {/* Main Panel */}
        <div className="bg-[#131417] rounded-b-2xl border border-t-0 border-[#2A2B31] p-4 shadow-md space-y-3">
          {/* Card Order Segmented Control */}
          <div className="flex items-center justify-between gap-3 pb-1">
            <span className="text-xs font-semibold text-[#9A948F]">Card order</span>
            <div
              className="inline-flex items-center p-1 bg-[#1D1918] rounded-xl border border-[#2A2B31]"
              role="group"
              aria-label="Study card order"
            >
              <button
                type="button"
                onClick={() => onToggleShuffle(false)}
                aria-pressed={!shuffled}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  !shuffled
                    ? 'bg-[#2A2B31] text-[#E2DFD8]'
                    : 'text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                <ListOrdered className="w-3.5 h-3.5" />
                Sequential
              </button>
              <button
                type="button"
                onClick={() => onToggleShuffle(true)}
                aria-pressed={shuffled}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  shuffled
                    ? 'bg-[#FF3366] text-white'
                    : 'text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" />
                Shuffled
              </button>
            </div>
          </div>

          {/* Primary Study Actions */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onSelectGroup('all')}
              className="w-full flex items-center justify-between p-3.5 rounded-xl bg-[#1A1C21] hover:bg-[#24262E] transition-all group font-bold text-base text-[#E2DFD8] border border-[#2A2B31] hover:border-[#6482FF]"
            >
              <div className="flex items-center gap-2">
                <span>Study All</span>
                <span className="text-xs font-mono font-normal text-[#9A948F] tabular-nums">
                  {phaseStats.total} cards
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9A948F] group-hover:text-[#6482FF] group-hover:translate-x-0.5 transition-all" />
            </button>

            {(phaseStats.learning > 0 || phaseStarredCount > 0) && (
              <div
                className={`grid gap-2 ${
                  phaseStats.learning > 0 && phaseStarredCount > 0
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : 'grid-cols-1'
                }`}
              >
                {phaseStats.learning > 0 && (
                  <button
                    type="button"
                    onClick={() => onSelectGroup('learning')}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-[#2A2211] hover:bg-[#362B15] transition-all group font-bold text-sm text-[#E6B84C] border border-[#8C6D23]/70"
                  >
                    <div className="flex items-center gap-2">
                      <RotateCcw className="w-4 h-4" />
                      <span>Still Learning</span>
                      <span className="font-mono text-xs tabular-nums opacity-85">
                        ({phaseStats.learning})
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                )}

                {phaseStarredCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onSelectGroup('starred')}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-[#1A1C21] hover:bg-[#24262E] transition-all group font-bold text-sm text-[#E6B84C] border border-[#8C6D23]/60"
                  >
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 fill-current" />
                      <span>Starred</span>
                      <span className="font-mono text-xs tabular-nums opacity-85">
                        ({phaseStarredCount})
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Quiz & Reference Chart Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenQuizSetup}
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#2D1B8F] text-white hover:bg-[#432ED4] transition-all group font-bold text-sm"
            >
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#E6B84C]" />
                <span>Start Quiz</span>
              </div>
              <ChevronRight className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
            </button>

            <button
              type="button"
              onClick={onOpenReference}
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#1A1C21] text-[#E2DFD8] hover:bg-[#24262E] border border-[#2A2B31] hover:border-[#6482FF] transition-all group font-bold text-sm"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#6482FF]" />
                <span>Reference Chart</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9A948F] group-hover:text-[#6482FF] group-hover:translate-x-0.5 transition-all" />
            </button>
          </div>

          <div className="h-px bg-[#2A2B31]" />

          {/* Subgroup Stacks */}
          <div>
            <div className="text-xs font-semibold text-[#9A948F] mb-2">Study by group</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {cat.groups.map((group) => {
                const items = getGroupItems(phase, group);
                const stats = computeMasteryStats(phase, items, mastery);

                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => onSelectGroup(group)}
                    className="w-full flex flex-col p-3 rounded-xl border border-[#2A2B31] hover:border-[#6482FF] hover:bg-[#1D1F25] transition-all group text-left"
                  >
                    <div className="w-full flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[#E2DFD8] truncate">
                        {group.name}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] font-mono text-[#9A948F] tabular-nums">
                          {stats.mastered}/{stats.total}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#9A948F] group-hover:text-[#6482FF]" />
                      </div>
                    </div>
                    <div className="mt-2 h-1 w-full rounded-full bg-[#2A2B31] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#00B87A] transition-all duration-300"
                        style={{ width: `${stats.percentMastered}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quiet Reset Progress Control */}
          {(phaseStats.mastered > 0 || phaseStats.learning > 0) && (
            <div className="pt-2 border-t border-[#2A2B31]/70 flex items-center justify-end">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-xs text-[#9A948F] hover:text-[#FF3366] transition-colors py-1"
                >
                  Reset {cat.label} progress
                </button>
              ) : (
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-[#9A948F]">Clear progress for {cat.label}?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetPhaseMastery();
                      setConfirmReset(false);
                    }}
                    className="font-bold text-[#FF3366] hover:underline"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="font-semibold text-[#9A948F] hover:text-[#E2DFD8]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
