import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Gauge,
  LayoutGrid,
  RotateCcw,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { SpeechRate } from '../types';
import { speakJapanese } from '../utils/speech';
import {
  buildConjugationDrill,
  CONJUGATION_WORDS,
  ConjugationFormId,
  conjugateWord,
  DrillFilter,
} from '../utils/conjugation';

interface ConjugationViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

const FORM_ORDER: ConjugationFormId[] = [
  'polite-present',
  'polite-negative',
  'polite-past',
  'polite-past-negative',
  'te-form',
];

export default function ConjugationView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: ConjugationViewProps) {
  const [mode, setMode] = useState<'explorer' | 'drill'>('explorer');
  const [classFilter, setClassFilter] = useState<'all' | 'verbs' | 'adjectives'>('all');
  const [selectedId, setSelectedId] = useState<string>(CONJUGATION_WORDS[0].id);

  // Drill state
  const [drillFilter, setDrillFilter] = useState<DrillFilter>('all');
  const [drillSeed, setDrillSeed] = useState(0);
  const [drillIndex, setDrillIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [completed, setCompleted] = useState(false);

  const filteredWords = useMemo(() => {
    return CONJUGATION_WORDS.filter((w) => {
      if (classFilter === 'verbs') {
        return w.wordClass === 'ichidan' || w.wordClass === 'godan' || w.wordClass === 'irregular';
      }
      if (classFilter === 'adjectives') {
        return w.wordClass === 'i-adj' || w.wordClass === 'na-adj';
      }
      return true;
    });
  }, [classFilter]);

  const activeWord = useMemo(
    () =>
      filteredWords.find((w) => w.id === selectedId) ??
      filteredWords[0] ??
      CONJUGATION_WORDS[0],
    [filteredWords, selectedId]
  );

  const conjugated = useMemo(() => conjugateWord(activeWord), [activeWord]);

  const drillQuestions = useMemo(
    () => buildConjugationDrill(drillFilter, 10),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [drillFilter, drillSeed]
  );

  const currentQuestion = drillQuestions[drillIndex];

  const handleRestartDrill = (nextFilter: DrillFilter = drillFilter) => {
    setDrillFilter(nextFilter);
    setDrillSeed((s) => s + 1);
    setDrillIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setStreak(0);
    setCompleted(false);
  };

  const handlePickDrillAnswer = (kana: string) => {
    if (selectedAnswer || !currentQuestion) return;
    setSelectedAnswer(kana);
    const isCorrect = kana === currentQuestion.targetForm.kana;
    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
    onRecordActivity();
    speakJapanese(currentQuestion.targetForm.kana);
  };

  const handleNextQuestion = () => {
    if (drillIndex < drillQuestions.length - 1) {
      setDrillIndex((i) => i + 1);
      setSelectedAnswer(null);
    } else {
      setCompleted(true);
    }
  };

  return (
    <div className="w-full max-w-5xl px-2 sm:px-4 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToMain}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors py-1.5"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Main Menu</span>
        </button>

        <h1 className="text-lg sm:text-xl font-extrabold text-[#E2DFD8] tracking-tight text-center">
          Verb &amp; Adjective Conjugation Lab
        </h1>

        <button
          type="button"
          onClick={onCycleSpeechRate}
          aria-label={`Change audio speed (currently ${speechRate.toFixed(1)}x)`}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs font-mono font-bold text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] transition-colors whitespace-nowrap"
        >
          <Gauge className="w-3.5 h-3.5 text-[#FF6B91]" />
          <span>{speechRate.toFixed(1)}×</span>
        </button>
      </div>

      {/* Mode Switch */}
      <div
        role="tablist"
        aria-label="Conjugation lab mode"
        className="flex items-center gap-1.5 p-1.5 bg-[#131417] border border-[#2A2B31] rounded-2xl max-w-md mx-auto"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'explorer'}
          onClick={() => setMode('explorer')}
          className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
            mode === 'explorer'
              ? 'bg-[#212438] text-[#E2DFD8] border border-[#6482FF]/60'
              : 'text-[#9A948F] hover:text-[#E2DFD8]'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Rule Explorer</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'drill'}
          onClick={() => setMode('drill')}
          className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
            mode === 'drill'
              ? 'bg-[#FF3366] text-white'
              : 'text-[#9A948F] hover:text-[#E2DFD8]'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Conjugation Drill</span>
        </button>
      </div>

      {/* EXPLORER MODE */}
      {mode === 'explorer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Word Picker Sidebar */}
          <aside className="lg:col-span-4 bg-[#131417] border border-[#2A2B31] rounded-3xl p-4 space-y-3">
            <div className="flex items-center gap-1 p-1 bg-[#1A1C21] rounded-xl border border-[#2A2B31]">
              {(
                [
                  { id: 'all', label: 'All (25)' },
                  { id: 'verbs', label: 'Verbs' },
                  { id: 'adjectives', label: 'Adj.' },
                ] as const
              ).map((tabItem) => (
                <button
                  key={tabItem.id}
                  type="button"
                  onClick={() => setClassFilter(tabItem.id)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    classFilter === tabItem.id
                      ? 'bg-[#2A2B31] text-[#E2DFD8]'
                      : 'text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  {tabItem.label}
                </button>
              ))}
            </div>

            <div className="max-h-[430px] overflow-y-auto space-y-1.5 pr-1">
              {filteredWords.map((word) => {
                const isSelected = word.id === activeWord.id;
                return (
                  <button
                    key={word.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(word.id);
                      speakJapanese(word.kana);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                        : 'bg-[#1A1C21] border-[#2A2B31] text-[#E2DFD8] hover:border-[#55524F]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="font-jp text-base font-extrabold">{word.dictionary}</span>
                        <span className="font-jp text-xs text-[#FF6B91]">{word.kana}</span>
                      </div>
                      <div className="text-[11px] text-[#9A948F] truncate">
                        {word.meaning} · {word.classLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Conjugation Table Stage */}
          <section className="lg:col-span-8 bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#2A2B31]">
              <div>
                <div className="text-xs font-semibold text-[#6482FF]">{activeWord.classLabel}</div>
                <div className="flex items-baseline gap-3 mt-0.5">
                  <h2
                    className="font-jp text-3xl sm:text-4xl font-black text-[#E2DFD8]"
                    data-testid="conjugation-active-word"
                  >
                    {activeWord.dictionary}
                  </h2>
                  <span className="font-jp text-lg font-bold text-[#FF6B91]">
                    {activeWord.kana}
                  </span>
                  <span className="font-mono text-xs text-[#9A948F]">{activeWord.romaji}</span>
                </div>
                <p className="text-sm text-[#E2DFD8] font-semibold mt-1">
                  to {activeWord.meaning}
                </p>
              </div>

              <button
                type="button"
                onClick={() => speakJapanese(activeWord.kana)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] text-xs sm:text-sm font-bold text-[#E2DFD8] transition-colors self-start"
              >
                <Volume2 className="w-4 h-4 text-[#6482FF]" />
                <span>Hear Base Form</span>
              </button>
            </div>

            <div className="bg-[#2A2211]/50 border border-[#8C6D23]/60 rounded-2xl px-4 py-3 text-xs sm:text-sm text-[#E2DFD8]">
              <strong className="text-[#E6B84C] mr-1.5">Pattern:</strong>
              {activeWord.stemNote}
            </div>

            <div className="space-y-2.5" data-testid="conjugation-forms-list">
              {FORM_ORDER.map((formId) => {
                const res = conjugated[formId];
                return (
                  <button
                    key={formId}
                    type="button"
                    onClick={() => speakJapanese(res.kana)}
                    className="w-full text-left p-4 rounded-2xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-[#9A948F]">{res.formLabel}</div>
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <span className="font-jp text-xl font-black text-[#E2DFD8]">
                          {res.japanese}
                        </span>
                        <span className="font-jp text-sm font-bold text-[#FF6B91]">{res.kana}</span>
                        <span className="font-mono text-xs text-[#6482FF]">{res.romaji}</span>
                      </div>
                      <div className="text-xs text-[#9A948F]">
                        {res.english} · <span className="text-[#2CE09B]">{res.rule}</span>
                      </div>
                    </div>
                    <Volume2 className="w-4 h-4 text-[#6482FF] shrink-0 hidden sm:block" />
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* DRILL MODE */}
      {mode === 'drill' && (
        <section className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 sm:p-6 space-y-5 max-w-2xl mx-auto">
          {/* Drill Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Forms' },
                  { id: 'verbs', label: 'Verbs Only' },
                  { id: 'adjectives', label: 'Adjectives' },
                  { id: 'te-form', label: 'Te-Form Focus' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handleRestartDrill(f.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${
                    drillFilter === f.id
                      ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                      : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="text-xs font-mono text-[#9A948F] tabular-nums">
              <span className="text-[#2CE09B] font-bold" data-testid="conjugation-drill-score">
                Score {score}
              </span>
              {' · '}
              <span>Streak {streak}</span>
            </div>
          </div>

          {completed ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#2A2211] border border-[#8C6D23] text-[#E6B84C] flex items-center justify-center mx-auto">
                <Trophy className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-extrabold text-[#E2DFD8]">Conjugation Drill Complete!</h2>
              <p className="text-sm text-[#9A948F] tabular-nums">
                You got{' '}
                <strong className="text-[#2CE09B]">
                  {score} / {drillQuestions.length}
                </strong>{' '}
                correct.
              </p>
              <button
                type="button"
                onClick={() => handleRestartDrill()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF3366] text-white font-bold text-sm hover:bg-[#E02857] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>New 10-Card Drill</span>
              </button>
            </div>
          ) : currentQuestion ? (
            <>
              <div className="bg-[#1A1C21] border border-[#2A2B31] rounded-2xl p-6 text-center space-y-2">
                <div className="text-xs font-mono text-[#9A948F] tabular-nums">
                  {drillIndex + 1} / {drillQuestions.length} · {currentQuestion.entry.classLabel}
                </div>
                <div className="font-jp text-4xl font-black text-[#E2DFD8]">
                  {currentQuestion.entry.dictionary}
                </div>
                <div className="text-xs sm:text-sm text-[#9A948F]">
                  <span className="font-jp text-[#FF6B91] mr-1.5">
                    {currentQuestion.entry.kana}
                  </span>
                  ({currentQuestion.entry.meaning})
                </div>
                <div className="pt-2 text-sm sm:text-base font-extrabold text-[#6482FF]">
                  Convert to: {currentQuestion.targetForm.formLabel}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt) => {
                  const isSelected = selectedAnswer === opt.kana;
                  const isCorrect = opt.kana === currentQuestion.targetForm.kana;
                  let style =
                    'bg-[#1A1C21] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF]';
                  if (selectedAnswer) {
                    if (isCorrect) {
                      style = 'bg-[#0B291F] border-[#009966] text-[#2CE09B]';
                    } else if (isSelected) {
                      style = 'bg-[#2B121B] border-[#FF3366] text-[#FF6B91]';
                    } else {
                      style = 'bg-[#1A1C21]/50 border-[#2A2B31] text-[#9A948F]/60';
                    }
                  }

                  return (
                    <button
                      key={`${opt.formId}-${opt.kana}`}
                      type="button"
                      disabled={Boolean(selectedAnswer)}
                      onClick={() => handlePickDrillAnswer(opt.kana)}
                      className={`p-4 rounded-2xl border text-left transition-colors flex items-center justify-between gap-2 ${style}`}
                    >
                      <div>
                        <div className="font-jp text-lg font-extrabold">{opt.japanese}</div>
                        <div className="font-jp text-xs opacity-85">{opt.kana}</div>
                        <div className="font-mono text-[11px] opacity-75">{opt.romaji}</div>
                      </div>
                      {selectedAnswer && isCorrect && <Check className="w-5 h-5 shrink-0" />}
                      {selectedAnswer && isSelected && !isCorrect && (
                        <X className="w-5 h-5 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#1A1C21] border border-[#2A2B31]">
                  <div className="text-xs sm:text-sm text-[#E2DFD8]">
                    <span className="font-bold text-[#2CE09B] mr-1.5">Rule:</span>
                    {currentQuestion.targetForm.rule}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="px-4 py-2 rounded-xl bg-[#2D1B8F] text-white font-bold text-xs sm:text-sm hover:bg-[#432ED4] transition-colors whitespace-nowrap shrink-0"
                  >
                    {drillIndex < drillQuestions.length - 1 ? 'Next Word' : 'Finish Drill'}
                  </button>
                </div>
              )}
            </>
          ) : null}
        </section>
      )}
    </div>
  );
}
