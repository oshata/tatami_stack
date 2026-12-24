import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Gauge,
  LayoutGrid,
  RotateCcw,
  Shuffle,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { SpeechRate } from '../types';
import {
  BridgeFilter,
  BridgeQuizDirection,
  BridgeQuizQuestion,
  generateBridgeQuiz,
  getFilteredBridgePairs,
  KanaBridgePair,
} from '../utils/kanaBridge';
import { speakJapanese } from '../utils/speech';

interface KanaBridgeViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

type BridgeTab = 'study' | 'quiz';
type HideMode = 'none' | 'hide-katakana' | 'hide-hiragana';

const FILTER_OPTIONS: { id: BridgeFilter; label: string }[] = [
  { id: 'tricky', label: 'Tricky Pairs (16)' },
  { id: 'basic', label: 'Basic (46)' },
  { id: 'extended', label: 'Dakuten & Combo (58)' },
  { id: 'all', label: 'All (104)' },
];

export default function KanaBridgeView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: KanaBridgeViewProps) {
  const [tab, setTab] = useState<BridgeTab>('study');
  const [filter, setFilter] = useState<BridgeFilter>('tricky');

  // Study state
  const [pairs, setPairs] = useState<KanaBridgePair[]>(() => getFilteredBridgePairs('tricky'));
  const [index, setIndex] = useState(0);
  const [hideMode, setHideMode] = useState<HideMode>('hide-katakana');
  const [revealed, setRevealed] = useState(false);

  // Quiz state
  const [quizDirection, setQuizDirection] = useState<BridgeQuizDirection>('h-to-k');
  const [questions, setQuestions] = useState<BridgeQuizQuestion[]>(() =>
    generateBridgeQuiz('tricky', 'h-to-k', 10)
  );
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [missedPairs, setMissedPairs] = useState<KanaBridgePair[]>([]);
  const [quizComplete, setQuizComplete] = useState(false);

  const currentPair = pairs[index] ?? null;
  const currentQuestion = questions[quizIndex] ?? null;

  const applyFilter = (nextFilter: BridgeFilter) => {
    setFilter(nextFilter);
    setPairs(getFilteredBridgePairs(nextFilter));
    setIndex(0);
    setRevealed(false);

    setQuestions(generateBridgeQuiz(nextFilter, quizDirection, 10));
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setMissedPairs([]);
    setQuizComplete(false);
  };

  const shuffleStudyPairs = () => {
    setPairs((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = next[i];
        next[i] = next[j];
        next[j] = tmp;
      }
      return next;
    });
    setIndex(0);
    setRevealed(false);
  };

  const startBridgeQuiz = (nextDir: BridgeQuizDirection = quizDirection) => {
    setQuizDirection(nextDir);
    setQuestions(generateBridgeQuiz(filter, nextDir, 10));
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setMissedPairs([]);
    setQuizComplete(false);
  };

  const handleNextCard = useCallback(() => {
    setIndex((prev) => (prev < pairs.length - 1 ? prev + 1 : 0));
    setRevealed(false);
  }, [pairs.length]);

  const handlePrevCard = useCallback(() => {
    setIndex((prev) => (prev > 0 ? prev - 1 : pairs.length - 1));
    setRevealed(false);
  }, [pairs.length]);

  const handleQuizAnswer = (option: string) => {
    if (!currentQuestion || selectedOption) return;
    setSelectedOption(option);
    const isCorrect = option === currentQuestion.correctAnswer;
    onRecordActivity();
    speakJapanese(currentQuestion.pair.hiragana);

    if (isCorrect) {
      setQuizScore((s) => s + 1);
    } else {
      setMissedPairs((prev) => [...prev, currentQuestion.pair]);
    }

    window.setTimeout(() => {
      if (quizIndex < questions.length - 1) {
        setQuizIndex((q) => q + 1);
        setSelectedOption(null);
      } else {
        setQuizComplete(true);
      }
    }, 850);
  };

  useEffect(() => {
    if (tab !== 'study' || !currentPair) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (hideMode !== 'none' && !revealed) {
          setRevealed(true);
          onRecordActivity();
        } else {
          handleNextCard();
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextCard();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevCard();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        speakJapanese(currentPair.hiragana);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, currentPair, hideMode, revealed, handleNextCard, handlePrevCard, onRecordActivity]);

  const hideHiraganaNow = hideMode === 'hide-hiragana' && !revealed;
  const hideKatakanaNow = hideMode === 'hide-katakana' && !revealed;

  return (
    <div className="w-full max-w-2xl px-2 sm:px-4" data-testid="kana-bridge-view">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={onBackToMain}
          className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-semibold transition-colors text-sm py-2 pr-2"
        >
          <LayoutGrid className="w-4 h-4 mr-1.5" />
          <span>Main Menu</span>
        </button>

        <button
          type="button"
          onClick={onCycleSpeechRate}
          aria-label={`Change audio speed (currently ${speechRate}x)`}
          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-colors ${
            speechRate === 0.7
              ? 'bg-[#2B1620] border-[#FF3366]/70 text-[#FF6B91]'
              : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
          }`}
        >
          <Gauge className="w-3.5 h-3.5" />
          <span>{speechRate.toFixed(1)}×</span>
        </button>
      </div>

      {/* Header */}
      <header className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#1D233A] border border-[#6482FF]/50 text-[#6482FF] flex items-center justify-center shrink-0">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#E2DFD8] tracking-tight">
              Hiragana ↔ Katakana Bridge
            </h1>
            <p className="text-xs sm:text-sm text-[#9A948F]">
              Link matching kana side-by-side to lock in Katakana recall.
            </p>
          </div>
        </div>

        {/* Study / Quiz Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#131417] border border-[#2A2B31] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('study')}
            aria-pressed={tab === 'study'}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              tab === 'study'
                ? 'bg-[#2D1B8F] text-white'
                : 'text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            Side-by-Side
          </button>
          <button
            type="button"
            onClick={() => setTab('quiz')}
            aria-pressed={tab === 'quiz'}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              tab === 'quiz'
                ? 'bg-[#2D1B8F] text-white'
                : 'text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            Bridge Quiz
          </button>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => applyFilter(opt.id)}
            aria-pressed={filter === opt.id}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === opt.id
                ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {tab === 'study' && currentPair && (
        <div data-testid="bridge-study-panel">
          {/* Recall Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#131417] border border-[#2A2B31]">
              {(
                [
                  { id: 'hide-katakana', label: 'Test Katakana' },
                  { id: 'hide-hiragana', label: 'Test Hiragana' },
                  { id: 'none', label: 'Show Both' },
                ] as { id: HideMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setHideMode(m.id);
                    setRevealed(false);
                  }}
                  aria-pressed={hideMode === m.id}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    hideMode === m.id
                      ? 'bg-[#212438] text-[#E2DFD8]'
                      : 'text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-[#9A948F] tabular-nums">
                {index + 1} / {pairs.length}
              </span>
              <button
                type="button"
                onClick={shuffleStudyPairs}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#2A2B31] bg-[#131417] text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Shuffle</span>
              </button>
            </div>
          </div>

          {/* Side-by-Side Card */}
          <div className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-mono font-bold text-[#6482FF]">
                Sound: &ldquo;{currentPair.romaji}&rdquo;
              </span>
              <button
                type="button"
                onClick={() => speakJapanese(currentPair.hiragana)}
                aria-label={`Listen to ${currentPair.romaji}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#2A2B31] bg-[#1A1C21] text-xs font-semibold text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" />
                <span>Listen</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {/* Hiragana Half */}
              <div className="rounded-2xl bg-[#1A1C21] border border-[#B3003B]/40 p-5 text-center flex flex-col items-center justify-center min-h-[11rem]">
                <span className="text-xs font-bold text-[#FF6B91] mb-2">Hiragana</span>
                {hideHiraganaNow ? (
                  <button
                    type="button"
                    onClick={() => {
                      setRevealed(true);
                      onRecordActivity();
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#2B1620] border border-[#FF3366]/60 text-xs font-bold text-[#FF6B91] hover:bg-[#3A1B29] transition-colors inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Reveal</span>
                  </button>
                ) : (
                  <span className="font-jp text-6xl sm:text-7xl font-bold text-[#E2DFD8] leading-none">
                    {currentPair.hiragana}
                  </span>
                )}
              </div>

              {/* Katakana Half */}
              <div className="rounded-2xl bg-[#1A1C21] border border-[#0033A0]/50 p-5 text-center flex flex-col items-center justify-center min-h-[11rem]">
                <span className="text-xs font-bold text-[#6482FF] mb-2">Katakana</span>
                {hideKatakanaNow ? (
                  <button
                    type="button"
                    onClick={() => {
                      setRevealed(true);
                      onRecordActivity();
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#212438] border border-[#6482FF]/70 text-xs font-bold text-[#E2DFD8] hover:bg-[#2B304D] transition-colors inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Reveal</span>
                  </button>
                ) : (
                  <span className="font-jp text-6xl sm:text-7xl font-bold text-[#E2DFD8] leading-none">
                    {currentPair.katakana}
                  </span>
                )}
              </div>
            </div>

            {!hideHiraganaNow && !hideKatakanaNow && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#9A948F]">
                <div className="p-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31]">
                  <strong className="text-[#FF6B91] block mb-0.5">Hiragana cue</strong>
                  {currentPair.hiraganaHint}
                </div>
                <div className="p-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31]">
                  <strong className="text-[#6482FF] block mb-0.5">Katakana cue</strong>
                  {currentPair.katakanaHint}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3">
            <button
              type="button"
              onClick={handlePrevCard}
              className="py-3 px-4 rounded-xl bg-[#131417] border border-[#2A2B31] text-[#E2DFD8] font-bold text-sm hover:border-[#6482FF] transition-colors flex items-center justify-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={handleNextCard}
              className="py-3 px-4 rounded-xl bg-[#131417] border border-[#2A2B31] text-[#E2DFD8] font-bold text-sm hover:border-[#6482FF] transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Next Pair</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <div data-testid="bridge-quiz-panel">
          {/* Direction Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#131417] border border-[#2A2B31]">
              <button
                type="button"
                onClick={() => startBridgeQuiz('h-to-k')}
                aria-pressed={quizDirection === 'h-to-k'}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  quizDirection === 'h-to-k'
                    ? 'bg-[#212438] text-[#E2DFD8]'
                    : 'text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                Hiragana → Katakana
              </button>
              <button
                type="button"
                onClick={() => startBridgeQuiz('k-to-h')}
                aria-pressed={quizDirection === 'k-to-h'}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  quizDirection === 'k-to-h'
                    ? 'bg-[#212438] text-[#E2DFD8]'
                    : 'text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                Katakana → Hiragana
              </button>
            </div>

            {!quizComplete && (
              <span className="text-xs font-mono text-[#9A948F] tabular-nums">
                {quizIndex + 1} / {questions.length} · Score {quizScore}
              </span>
            )}
          </div>

          {quizComplete ? (
            <div
              data-testid="bridge-quiz-complete"
              className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-6 text-center shadow-2xl"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#0B291F] border border-[#009966]/60 text-[#2CE09B] mb-3">
                <Trophy className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-extrabold text-[#E2DFD8]">Bridge Quiz Complete</h2>
              <p className="text-sm text-[#9A948F] mt-1 font-mono tabular-nums">
                Score {quizScore} / {questions.length} (
                {Math.round((quizScore / Math.max(1, questions.length)) * 100)}%)
              </p>

              {missedPairs.length > 0 && (
                <div className="mt-4 text-left space-y-2">
                  <div className="text-xs font-bold text-[#FF6B91]">Pairs to review</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {missedPairs.map((p, idx) => (
                      <button
                        key={`${p.id}-${idx}`}
                        type="button"
                        onClick={() => speakJapanese(p.hiragana)}
                        className="p-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] flex items-center justify-between"
                      >
                        <span className="font-jp text-lg font-bold text-[#E2DFD8]">
                          {p.hiragana} ↔ {p.katakana}
                        </span>
                        <span className="text-xs font-mono text-[#9A948F]">{p.romaji}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => startBridgeQuiz()}
                className="mt-5 px-6 py-3 rounded-xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] transition-colors inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </div>
          ) : (
            currentQuestion && (
              <div className="space-y-4">
                <div className="relative bg-[#131417] border border-[#2A2B31] rounded-3xl p-8 text-center shadow-xl">
                  <div className="text-xs font-medium text-[#9A948F] mb-3">
                    Pick the matching {currentQuestion.targetScript} for this{' '}
                    {currentQuestion.promptScript}
                  </div>
                  <div className="font-jp text-7xl sm:text-8xl font-bold text-[#E2DFD8] leading-none">
                    {currentQuestion.promptChar}
                  </div>
                  {selectedOption && (
                    <div className="mt-3 text-sm font-mono text-[#6482FF]">
                      {currentQuestion.pair.hiragana} ↔ {currentQuestion.pair.katakana} (
                      {currentQuestion.pair.romaji})
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => speakJapanese(currentQuestion.pair.hiragana)}
                    aria-label="Listen to character"
                    className="absolute top-4 right-4 w-10 h-10 rounded-xl border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] flex items-center justify-center transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOption === opt;
                    const isCorrect = opt === currentQuestion.correctAnswer;
                    let cls =
                      'bg-[#131417] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF] hover:bg-[#1A1C21]';
                    if (selectedOption) {
                      if (isCorrect) {
                        cls = 'bg-[#0B291F] border-[#009966] text-[#2CE09B]';
                      } else if (isSelected) {
                        cls = 'bg-[#2B121B] border-[#FF3366] text-[#FF6B91]';
                      } else {
                        cls = 'bg-[#131417] border-[#2A2B31] text-[#9A948F] opacity-40';
                      }
                    }

                    return (
                      <button
                        key={`${opt}-${idx}`}
                        type="button"
                        disabled={Boolean(selectedOption)}
                        onClick={() => handleQuizAnswer(opt)}
                        className={`relative p-5 rounded-2xl border-2 font-jp text-4xl font-bold transition-all flex items-center justify-center ${cls}`}
                      >
                        <span>{opt}</span>
                        {selectedOption && isCorrect && (
                          <Check className="w-5 h-5 absolute right-3.5 text-[#2CE09B]" />
                        )}
                        {selectedOption && isSelected && !isCorrect && (
                          <X className="w-5 h-5 absolute right-3.5 text-[#FF6B91]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
