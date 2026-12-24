import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  NotebookText,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  GRAMMAR_CATEGORIES,
  GRAMMAR_PATTERNS,
  GRAMMAR_QUIZ_QUESTIONS,
  GrammarCategoryId,
  GrammarQuizQuestion,
} from '../data/grammarPatterns';
import { speakJapanese } from '../utils/speech';

interface GrammarPatternsViewProps {
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

function buildTenQuestionQuiz(): GrammarQuizQuestion[] {
  const pool = [...GRAMMAR_QUIZ_QUESTIONS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 10);
}

export default function GrammarPatternsView({
  onRecordActivity,
  onBackToMain,
}: GrammarPatternsViewProps) {
  const [mode, setMode] = useState<'study' | 'quiz'>('study');
  const [category, setCategory] = useState<GrammarCategoryId | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(GRAMMAR_PATTERNS[0].id);
  const [showKana, setShowKana] = useState(true);

  // Quiz state
  const [quizItems, setQuizItems] = useState<GrammarQuizQuestion[]>(() => buildTenQuestionQuiz());
  const [quizIndex, setQuizIndex] = useState(0);
  const [chosenOption, setChosenOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const visiblePatterns = useMemo(() => {
    if (category === 'all') return GRAMMAR_PATTERNS;
    return GRAMMAR_PATTERNS.filter((p) => p.category === category);
  }, [category]);

  const activePattern =
    visiblePatterns.find((p) => p.id === selectedId) ?? visiblePatterns[0] ?? GRAMMAR_PATTERNS[0];

  const currentQuestion = quizItems[quizIndex];

  const handleStartNewQuiz = () => {
    setQuizItems(buildTenQuestionQuiz());
    setQuizIndex(0);
    setChosenOption(null);
    setScore(0);
    setQuizDone(false);
    setMode('quiz');
  };

  const handleAnswer = (optIdx: number) => {
    if (chosenOption !== null || !currentQuestion) return;
    setChosenOption(optIdx);
    if (optIdx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
    onRecordActivity();
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 >= quizItems.length) {
      setQuizDone(true);
    } else {
      setQuizIndex((prev) => prev + 1);
      setChosenOption(null);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pb-12" data-testid="grammar-patterns-view">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToMain}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1A1B1F] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#3A3C44] text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#E2DFD8] flex items-center gap-2">
              <NotebookText className="w-5 h-5 text-[#6482FF]" />
              <span>N5 Grammar Patterns Studio</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#9A948F]">
              16 essential JLPT N5 structures with formulas, natural examples &amp; fill-in-the-blank drill.
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex items-center p-1 rounded-2xl bg-[#1A1B1F] border border-[#2A2B31]">
          <button
            type="button"
            onClick={() => setMode('study')}
            data-testid="grammar-mode-study"
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors ${
              mode === 'study'
                ? 'bg-[#6482FF] text-white'
                : 'text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Pattern Guide (16)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('quiz')}
            data-testid="grammar-mode-quiz"
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors ${
              mode === 'quiz'
                ? 'bg-[#FF3366] text-white'
                : 'text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>10-Question Drill</span>
          </button>
        </div>
      </div>

      {mode === 'study' ? (
        <>
          {/* Category Filter + Furigana Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  category === 'all'
                    ? 'bg-[#6482FF]/15 border-[#6482FF]/50 text-[#E2DFD8]'
                    : 'bg-[#1A1B1F] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                All ({GRAMMAR_PATTERNS.length})
              </button>
              {GRAMMAR_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    category === cat.id
                      ? 'bg-[#6482FF]/15 border-[#6482FF]/50 text-[#E2DFD8]'
                      : 'bg-[#1A1B1F] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowKana((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1B1F] border border-[#2A2B31] text-xs font-bold text-[#9A948F] hover:text-[#E2DFD8]"
            >
              {showKana ? <Eye className="w-3.5 h-3.5 text-[#38B48B]" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{showKana ? 'Kana & Romaji On' : 'Kanji Only'}</span>
            </button>
          </div>

          {/* Split Layout: Pattern List + Detail Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {visiblePatterns.map((p) => {
                const selected = p.id === activePattern.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    data-testid={`grammar-item-${p.id}`}
                    className={`text-left rounded-2xl border p-3.5 transition-all ${
                      selected
                        ? 'bg-[#6482FF]/14 border-[#6482FF]/60 shadow-sm'
                        : 'bg-[#1A1B1F] border-[#2A2B31] hover:border-[#3A3C44]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-jp font-extrabold text-base sm:text-lg text-[#E2DFD8]">
                        {p.pattern}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#6482FF] px-2 py-0.5 rounded-lg bg-[#6482FF]/12">
                        N5
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#9A948F] mt-1">{p.meaning}</div>
                  </button>
                );
              })}
            </div>

            {/* Active Pattern Detail */}
            <div
              data-testid="grammar-detail-card"
              className="lg:col-span-7 bg-[#1A1B1F] border border-[#2A2B31] rounded-3xl p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#2A2B31]">
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#6482FF]">
                    {GRAMMAR_CATEGORIES.find((c) => c.id === activePattern.category)?.label}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-jp font-extrabold text-[#E2DFD8] mt-1">
                    {activePattern.pattern}
                  </h2>
                  <p className="text-base font-bold text-[#E6B84C] mt-1">{activePattern.meaning}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    speakJapanese(activePattern.examples[0].kana);
                    onRecordActivity();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25262C] hover:bg-[#6482FF] text-xs font-bold text-[#E2DFD8] hover:text-white transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Hear Example</span>
                </button>
              </div>

              {/* Formula Box */}
              <div className="mt-4 rounded-2xl bg-[#131417] border border-[#2A2B31] p-4">
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9A948F]">
                  Structure Formula
                </div>
                <div className="text-sm sm:text-base font-jp font-extrabold text-[#38B48B] mt-1">
                  {activePattern.formula}
                </div>
                <p className="text-xs sm:text-sm text-[#9A948F] mt-2 leading-relaxed">
                  {activePattern.nuance}
                </p>
              </div>

              {/* 3 Examples */}
              <div className="mt-5">
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#9A948F] mb-3">
                  Natural Examples
                </div>
                <div className="space-y-3">
                  {activePattern.examples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-[#131417] border border-[#2A2B31] p-4 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-base sm:text-lg font-jp font-bold text-[#E2DFD8] leading-snug">
                          {ex.japanese}
                        </div>
                        {showKana && (
                          <>
                            <div className="text-xs font-jp text-[#9A948F] mt-1">{ex.kana}</div>
                            <div className="text-xs font-mono text-[#6482FF] mt-0.5">{ex.romaji}</div>
                          </>
                        )}
                        <div className="text-sm font-semibold text-[#E2DFD8]/90 mt-2">
                          {ex.english}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          speakJapanese(ex.kana);
                          onRecordActivity();
                        }}
                        className="p-2 rounded-xl bg-[#25262C] text-[#E2DFD8] hover:bg-[#FF3366] hover:text-white transition-colors shrink-0"
                        title="Play example sentence"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* 10-Question Interactive Pattern Quiz */
        <div
          data-testid="grammar-quiz-panel"
          className="max-w-2xl mx-auto bg-[#1A1B1F] border border-[#2A2B31] rounded-3xl p-5 sm:p-8"
        >
          {quizDone ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-2xl bg-[#38B48B]/15 border border-[#38B48B]/40 flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-7 h-7 text-[#38B48B]" />
              </div>
              <h2 className="text-2xl font-extrabold text-[#E2DFD8]">Grammar Drill Complete!</h2>
              <p className="text-sm text-[#9A948F] mt-1">
                You scored{' '}
                <span className="font-extrabold text-[#38B48B]">
                  {score} / {quizItems.length}
                </span>{' '}
                on N5 fill-in-the-blank patterns.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleStartNewQuiz}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#FF3366] hover:bg-[#e52a59] text-white font-extrabold text-sm transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>New 10-Question Drill</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('study')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#25262C] hover:bg-[#2F3139] text-[#E2DFD8] font-bold text-sm transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Review Patterns</span>
                </button>
              </div>
            </div>
          ) : currentQuestion ? (
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[#9A948F] mb-3">
                <span>
                  Question {quizIndex + 1} of {quizItems.length}
                </span>
                <span className="text-[#38B48B]">Score: {score}</span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1.5 rounded-full bg-[#25262C] overflow-hidden mb-6">
                <div
                  className="h-full bg-[#FF3366] transition-all duration-300"
                  style={{ width: `${((quizIndex + 1) / quizItems.length) * 100}%` }}
                />
              </div>

              <div className="rounded-2xl bg-[#131417] border border-[#2A2B31] p-5 text-center mb-5">
                <div className="text-xl sm:text-2xl font-jp font-extrabold text-[#E2DFD8] leading-relaxed">
                  {chosenOption !== null ? currentQuestion.completedSentence : currentQuestion.prompt}
                </div>
                <div className="text-sm font-semibold text-[#9A948F] mt-2">
                  {currentQuestion.english}
                </div>
                {chosenOption !== null && (
                  <button
                    type="button"
                    onClick={() => speakJapanese(currentQuestion.kana)}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25262C] text-xs font-bold text-[#E2DFD8] hover:bg-[#6482FF] hover:text-white transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Hear Completed Sentence</span>
                  </button>
                )}
              </div>

              {/* 4 Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const answered = chosenOption !== null;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const isChosen = idx === chosenOption;
                  let cls =
                    'bg-[#131417] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF]/60';
                  if (answered) {
                    if (isCorrect) {
                      cls = 'bg-[#38B48B]/15 border-[#38B48B] text-[#38B48B]';
                    } else if (isChosen) {
                      cls = 'bg-[#FF3366]/15 border-[#FF3366] text-[#FF3366]';
                    } else {
                      cls = 'bg-[#131417] border-[#2A2B31] text-[#9A948F] opacity-60';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answered}
                      onClick={() => handleAnswer(idx)}
                      data-testid={`grammar-quiz-opt-${idx}`}
                      className={`px-4 py-3.5 rounded-2xl border font-jp font-extrabold text-base text-left flex items-center justify-between transition-all ${cls}`}
                    >
                      <span>{opt}</span>
                      {answered && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      {answered && isChosen && !isCorrect && (
                        <XCircle className="w-4 h-4 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Next */}
              {chosenOption !== null && (
                <div
                  data-testid="grammar-quiz-feedback"
                  className="mt-5 rounded-2xl bg-[#131417] border border-[#2A2B31] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#6482FF]">
                      Pattern: {currentQuestion.patternLabel}
                    </div>
                    <p className="text-xs sm:text-sm text-[#E2DFD8] mt-1">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    data-testid="grammar-quiz-next-btn"
                    className="px-4 py-2.5 rounded-xl bg-[#FF3366] hover:bg-[#e52a59] text-white font-extrabold text-xs sm:text-sm shrink-0 transition-colors"
                  >
                    {quizIndex + 1 >= quizItems.length ? 'See Results' : 'Next Question'}
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
