import { useState } from 'react';
import { motion } from 'motion/react';
import { MasteryMap, Phase, QuizConfig, QuizDirection, StudyGroup } from '../types';
import {
  ArrowLeftRight,
  ChevronRight,
  Headphones,
  Keyboard,
  List,
  PenTool,
  Star,
  Timer,
  Trophy,
} from 'lucide-react';
import { getGroupItems, PHASE_META } from '../utils/studyEngine';

interface QuizSetupProps {
  phase: Phase;
  mastery: MasteryMap;
  starred: string[];
  sprintBestScore?: number;
  onStartQuiz: (config: QuizConfig) => void;
  onBack: () => void;
}

const QUESTION_COUNTS: (number | 'all')[] = [5, 10, 20, 'all'];

export default function QuizSetup({
  phase,
  mastery,
  starred,
  sprintBestScore = 0,
  onStartQuiz,
  onBack,
}: QuizSetupProps) {
  const cat = PHASE_META[phase];
  const learningItems = getGroupItems(phase, 'learning', mastery, starred);
  const starredItems = getGroupItems(phase, 'starred', mastery, starred);

  const [selectedGroup, setSelectedGroup] = useState<StudyGroup | 'all' | 'learning' | 'starred'>(
    'all'
  );
  const [direction, setDirection] = useState<QuizDirection>('standard');
  const [questionCount, setQuestionCount] = useState<number | 'all'>(10);
  const [timedSprint, setTimedSprint] = useState(false);

  const availablePool = getGroupItems(phase, selectedGroup, mastery, starred);
  const effectiveCount =
    questionCount === 'all'
      ? availablePool.length
      : Math.min(questionCount, availablePool.length);

  const isSprintAllowed = direction !== 'writing';
  const activeSprint = isSprintAllowed && timedSprint;

  const handleSelectDirection = (next: QuizDirection) => {
    setDirection(next);
    if (next === 'writing') {
      setTimedSprint(false);
    }
  };

  const handleLaunch = () => {
    if (availablePool.length === 0) return;
    onStartQuiz({
      group: selectedGroup,
      direction,
      questionCount: activeSprint ? 'all' : questionCount,
      timedSprint: activeSprint,
    });
  };

  return (
    <div className="w-full max-w-2xl px-1 sm:px-0">
      <header className="flex justify-between items-center mb-5">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-semibold transition-colors text-sm py-2 pr-2"
        >
          <List className="w-4 h-4 mr-2" />
          Sub Menu
        </button>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#E2DFD8] tracking-tight">
          {cat.label} <span className="text-[#FF3366]">Quiz Setup</span>
        </h1>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className="bg-[#131417] rounded-2xl border border-[#2A2B31] p-5 shadow-xl space-y-6"
      >
        {/* 1. Scope Selection */}
        <div>
          <h2 className="text-sm font-bold text-[#E2DFD8] mb-2.5">1. Choose characters</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedGroup('all')}
              aria-pressed={selectedGroup === 'all'}
              className={`flex items-center justify-between p-3 rounded-xl border text-left transition-colors ${
                selectedGroup === 'all'
                  ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                  : 'bg-[#191B20] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              <span className="font-bold text-sm">All {cat.label}</span>
              <span className="text-xs font-mono tabular-nums">{cat.data.length}</span>
            </button>

            {learningItems.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedGroup('learning')}
                aria-pressed={selectedGroup === 'learning'}
                className={`flex items-center justify-between p-3 rounded-xl border text-left transition-colors ${
                  selectedGroup === 'learning'
                    ? 'bg-[#2A2211] border-[#E6B84C] text-[#E6B84C]'
                    : 'bg-[#191B20] border-[#2A2B31] text-[#E6B84C]/80 hover:border-[#8C6D23]'
                }`}
              >
                <span className="font-bold text-sm">Still Learning</span>
                <span className="text-xs font-mono tabular-nums">{learningItems.length}</span>
              </button>
            )}

            {starredItems.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedGroup('starred')}
                aria-pressed={selectedGroup === 'starred'}
                className={`flex items-center justify-between p-3 rounded-xl border text-left transition-colors ${
                  selectedGroup === 'starred'
                    ? 'bg-[#2A2211] border-[#E6B84C] text-[#E6B84C]'
                    : 'bg-[#191B20] border-[#2A2B31] text-[#E6B84C]/80 hover:border-[#8C6D23]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 font-bold text-sm">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  Starred
                </span>
                <span className="text-xs font-mono tabular-nums">{starredItems.length}</span>
              </button>
            )}

            {cat.groups.map((group) => {
              const count = group.range[1] - group.range[0];
              const isSelected =
                typeof selectedGroup === 'object' && selectedGroup.id === group.id;

              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setSelectedGroup(group)}
                  aria-pressed={isSelected}
                  className={`flex items-center justify-between p-3 rounded-xl border text-left transition-colors ${
                    isSelected
                      ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                      : 'bg-[#191B20] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  <span className="font-semibold text-sm truncate">{group.name}</span>
                  <span className="text-xs font-mono tabular-nums shrink-0 ml-2">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Quiz Mode */}
        <div>
          <h2 className="text-sm font-bold text-[#E2DFD8] mb-2.5">2. Quiz mode</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleSelectDirection('standard')}
              aria-pressed={direction === 'standard'}
              className={`p-3.5 rounded-xl border text-left transition-colors ${
                direction === 'standard'
                  ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                  : 'bg-[#191B20] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              <div className="font-bold text-sm mb-0.5">Standard</div>
              <div className="text-xs text-[#9A948F]">
                See {cat.symbol} → pick {cat.isKanji ? 'meaning' : 'romaji'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDirection('reverse')}
              aria-pressed={direction === 'reverse'}
              className={`p-3.5 rounded-xl border text-left transition-colors ${
                direction === 'reverse'
                  ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                  : 'bg-[#191B20] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-sm mb-0.5">
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#FF3366]" />
                <span>Reverse</span>
              </div>
              <div className="text-xs text-[#9A948F]">
                See {cat.isKanji ? 'meaning' : 'romaji'} → pick character
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDirection('typing')}
              aria-pressed={direction === 'typing'}
              className={`p-3.5 rounded-xl border text-left transition-colors ${
                direction === 'typing'
                  ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                  : 'bg-[#191B20] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-sm mb-0.5">
                <Keyboard className="w-3.5 h-3.5 text-[#2CE09B]" />
                <span>Typing</span>
              </div>
              <div className="text-xs text-[#9A948F]">
                Type the {cat.isKanji ? 'meaning or reading' : 'romaji'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDirection('listening')}
              aria-pressed={direction === 'listening'}
              className={`p-3.5 rounded-xl border text-left transition-colors ${
                direction === 'listening'
                  ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                  : 'bg-[#191B20] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-sm mb-0.5">
                <Headphones className="w-3.5 h-3.5 text-[#6482FF]" />
                <span>Listening</span>
              </div>
              <div className="text-xs text-[#9A948F]">Hear Japanese audio → pick character</div>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDirection('writing')}
              aria-pressed={direction === 'writing'}
              className={`p-3.5 rounded-xl border text-left transition-colors sm:col-span-2 lg:col-span-2 ${
                direction === 'writing'
                  ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                  : 'bg-[#191B20] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-sm mb-0.5">
                <PenTool className="w-3.5 h-3.5 text-[#E6B84C]" />
                <span>Blind Writing</span>
              </div>
              <div className="text-xs text-[#9A948F]">
                Draw from memory on a blank canvas, then overlay the stroke guide to self-grade
              </div>
            </button>
          </div>
        </div>

        {/* 3. Length & Timed Sprint */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-sm font-bold text-[#E2DFD8]">3. Session length</h2>
            {isSprintAllowed && (
              <button
                type="button"
                onClick={() => setTimedSprint((prev) => !prev)}
                aria-pressed={activeSprint}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                  activeSprint
                    ? 'bg-[#2B121B] border-[#FF3366] text-[#FF6B91]'
                    : 'bg-[#191B20] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#FF3366]/60'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                <span>60s Timed Sprint</span>
                {sprintBestScore > 0 && (
                  <span className="font-mono text-[11px] opacity-85 tabular-nums">
                    · Best {sprintBestScore}
                  </span>
                )}
              </button>
            )}
          </div>

          {activeSprint ? (
            <div className="p-3.5 rounded-xl bg-[#2B121B]/50 border border-[#FF3366]/40 text-xs text-[#E2DFD8]">
              Answer as many characters as you can in <strong className="text-[#FF6B91]">60 seconds</strong>.
              Cards loop continuously until time runs out.
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {QUESTION_COUNTS.map((cnt) => {
                const isSelected = questionCount === cnt;
                return (
                  <button
                    key={String(cnt)}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    aria-pressed={isSelected}
                    className={`py-2.5 px-3 rounded-xl border font-bold text-sm font-mono tabular-nums transition-colors ${
                      isSelected
                        ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                        : 'bg-[#191B20] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                    }`}
                  >
                    {cnt === 'all' ? `All (${availablePool.length})` : cnt}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Primary Launch CTA */}
        <button
          type="button"
          onClick={handleLaunch}
          disabled={availablePool.length === 0}
          className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-[#2D1B8F] text-white font-bold text-base hover:bg-[#432ED4] active:scale-[0.99] transition-all shadow-lg disabled:opacity-40"
        >
          {activeSprint ? (
            <>
              <Timer className="w-4 h-4 text-[#FF6B91]" />
              <span>Begin 60-Second Sprint</span>
            </>
          ) : (
            <>
              <Trophy className="w-4 h-4 text-[#E6B84C]" />
              <span>
                Begin Quiz ({effectiveCount} {effectiveCount === 1 ? 'Question' : 'Questions'})
              </span>
            </>
          )}
          <ChevronRight className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  );
}
