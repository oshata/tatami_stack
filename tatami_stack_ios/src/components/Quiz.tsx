import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
import {
  BrushColor,
  BrushSize,
  MissedQuizItem,
  Phase,
  QuizDirection,
  QuizQuestion,
  StudyDeckEntry,
} from '../types';
import {
  Check,
  X,
  Trophy,
  Volume2,
  RotateCcw,
  SlidersHorizontal,
  Star,
  CornerDownLeft,
  Timer,
  Eye,
  Undo2,
  Trash2,
} from 'lucide-react';
import {
  generateMixedQuizQuestions,
  getMasteryKey,
  isKanjiItem,
  isTypingAnswerCorrect,
  PHASE_META,
} from '../utils/studyEngine';
import { getSpeechTextForItem, speakJapanese, stopSpeech } from '../utils/speech';
import CharacterCanvas, { CharacterCanvasHandle } from './CharacterCanvas';

interface QuizProps {
  sessionId: number;
  entries: StudyDeckEntry[];
  direction: QuizDirection;
  questionCount: number | 'all';
  timedSprint?: boolean;
  sprintBestScore?: number;
  scopeLabel: string;
  starred: string[];
  brushSize?: BrushSize;
  brushColor?: BrushColor;
  onToggleStar: (phase: Phase, char: string) => void;
  onRecordAnswer: (phase: Phase, char: string, isCorrect: boolean) => void;
  onSprintComplete?: (score: number) => void;
  onOpenSetup?: () => void;
  onExit: () => void;
}

const SPRINT_DURATION_SEC = 60;

export default function Quiz({
  sessionId,
  entries,
  direction,
  questionCount,
  timedSprint = false,
  sprintBestScore = 0,
  scopeLabel,
  starred,
  brushSize = 'medium',
  brushColor = '#FF3366',
  onToggleStar,
  onRecordAnswer,
  onSprintComplete,
  onOpenSetup,
  onExit,
}: QuizProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typingInput, setTypingInput] = useState('');
  const [typingVerdict, setTypingVerdict] = useState<'correct' | 'wrong' | null>(null);
  const [writingRevealed, setWritingRevealed] = useState(false);
  const [writingStrokeCount, setWritingStrokeCount] = useState(0);
  const [missedItems, setMissedItems] = useState<MissedQuizItem[]>([]);
  const [timeLeft, setTimeLeft] = useState(SPRINT_DURATION_SEC);
  const [isNewBest, setIsNewBest] = useState(false);

  const typingInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<CharacterCanvasHandle>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const scoreRef = useRef(0);
  const showResultRef = useRef(false);

  scoreRef.current = score;
  showResultRef.current = showResult;

  const clearPendingAdvance = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const startSession = useCallback(
    (items: StudyDeckEntry[], count: number | 'all') => {
      clearPendingAdvance();
      const built = generateMixedQuizQuestions(items, {
        direction,
        count: timedSprint ? 'all' : count,
      });
      setQuestions(built);
      setCurrentIndex(0);
      setScore(0);
      setAnsweredCount(0);
      setShowResult(false);
      setSelectedOption(null);
      setTypingInput('');
      setTypingVerdict(null);
      setWritingRevealed(false);
      setWritingStrokeCount(0);
      setMissedItems([]);
      setTimeLeft(SPRINT_DURATION_SEC);
      setIsNewBest(false);
    },
    [direction, timedSprint, clearPendingAdvance]
  );

  useEffect(() => {
    startSession(entries, questionCount);
    return () => {
      clearPendingAdvance();
      stopSpeech();
    };
  }, [sessionId, entries, questionCount, startSession, clearPendingAdvance]);

  // 60-second sprint countdown timer
  useEffect(() => {
    if (!timedSprint || showResult || questions.length === 0) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          clearPendingAdvance();
          const finalScore = scoreRef.current;
          if (finalScore > sprintBestScore) {
            setIsNewBest(true);
          }
          onSprintComplete?.(finalScore);
          setShowResult(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [timedSprint, showResult, questions.length, sprintBestScore, onSprintComplete, clearPendingAdvance]);

  // Auto-focus typing input
  useEffect(() => {
    if (direction === 'typing' && !showResult && typingVerdict === null) {
      typingInputRef.current?.focus();
    }
  }, [direction, currentIndex, showResult, typingVerdict]);

  // Auto-play Japanese audio in Listening mode on each new question
  const currentQuestion = questions[currentIndex];
  useEffect(() => {
    if (direction !== 'listening' || showResult || !currentQuestion) return;
    const isKanji = PHASE_META[currentQuestion.itemPhase].isKanji;
    speakJapanese(getSpeechTextForItem(currentQuestion.item, isKanji));
  }, [direction, currentIndex, showResult, currentQuestion]);

  // Keyboard shortcut R to replay audio in Listening mode
  useEffect(() => {
    if (direction !== 'listening' || showResult || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        const isKanji = PHASE_META[currentQuestion.itemPhase].isKanji;
        speakJapanese(getSpeechTextForItem(currentQuestion.item, isKanji));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [direction, showResult, currentQuestion]);

  const advanceToNext = useCallback(() => {
    if (showResultRef.current) return;

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setTypingInput('');
      setTypingVerdict(null);
      setWritingRevealed(false);
      setWritingStrokeCount(0);
    } else if (timedSprint && entries.length > 0) {
      // Loop seamlessly with a fresh shuffled batch during 60s Sprint
      const nextWave = generateMixedQuizQuestions(entries, {
        direction,
        count: 'all',
      });
      setQuestions((prev) => [...prev, ...nextWave]);
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setTypingInput('');
      setTypingVerdict(null);
      setWritingRevealed(false);
      setWritingStrokeCount(0);
    } else {
      setShowResult(true);
    }
  }, [currentIndex, questions.length, timedSprint, entries, direction]);

  const advanceAfterDelay = useCallback(
    (delayMs: number) => {
      clearPendingAdvance();
      advanceTimerRef.current = window.setTimeout(() => {
        advanceToNext();
      }, delayMs);
    },
    [clearPendingAdvance, advanceToNext]
  );

  const handleAnswer = (option: string) => {
    if (selectedOption || !currentQuestion) return;

    const isCorrect = option === currentQuestion.correctAnswer;

    setSelectedOption(option);
    setAnsweredCount((c) => c + 1);
    onRecordAnswer(currentQuestion.itemPhase, currentQuestion.item.char, isCorrect);

    if (isCorrect) {
      setScore((s) => s + 1);
    } else {
      setMissedItems((prev) => [
        ...prev,
        {
          item: currentQuestion.item,
          itemPhase: currentQuestion.itemPhase,
          prompt: currentQuestion.prompt,
          selectedAnswer: option,
          correctAnswer: currentQuestion.correctAnswer,
          direction: currentQuestion.direction,
        },
      ]);
    }

    advanceAfterDelay(timedSprint ? 420 : 820);
  };

  const handleTypingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (typingVerdict !== null || !currentQuestion) return;
    const trimmed = typingInput.trim();
    if (!trimmed) return;

    const isKanji = PHASE_META[currentQuestion.itemPhase].isKanji;
    const isCorrect = isTypingAnswerCorrect(trimmed, currentQuestion.item, isKanji);

    setTypingVerdict(isCorrect ? 'correct' : 'wrong');
    setSelectedOption(trimmed);
    setAnsweredCount((c) => c + 1);
    onRecordAnswer(currentQuestion.itemPhase, currentQuestion.item.char, isCorrect);

    if (isCorrect) {
      setScore((s) => s + 1);
    } else {
      setMissedItems((prev) => [
        ...prev,
        {
          item: currentQuestion.item,
          itemPhase: currentQuestion.itemPhase,
          prompt: currentQuestion.prompt,
          selectedAnswer: trimmed,
          correctAnswer: currentQuestion.correctAnswer,
          direction: currentQuestion.direction,
        },
      ]);
    }

    advanceAfterDelay(timedSprint ? 450 : isCorrect ? 720 : 1200);
  };

  const handleWritingGrade = (isCorrect: boolean) => {
    if (!currentQuestion || !writingRevealed) return;

    setAnsweredCount((c) => c + 1);
    onRecordAnswer(currentQuestion.itemPhase, currentQuestion.item.char, isCorrect);

    if (isCorrect) {
      setScore((s) => s + 1);
    } else {
      setMissedItems((prev) => [
        ...prev,
        {
          item: currentQuestion.item,
          itemPhase: currentQuestion.itemPhase,
          prompt: currentQuestion.prompt,
          selectedAnswer: 'Needs stroke practice',
          correctAnswer: currentQuestion.correctAnswer,
          direction: currentQuestion.direction,
        },
      ]);
    }

    canvasRef.current?.clear();
    advanceToNext();
  };

  const handleRetryMissed = () => {
    const missedEntries: StudyDeckEntry[] = missedItems.map((m) => ({
      phase: m.itemPhase,
      item: m.item,
    }));
    if (missedEntries.length === 0) return;
    startSession(missedEntries, 'all');
  };

  if (questions.length === 0) return null;

  const starredSet = new Set(starred);

  if (showResult) {
    const denominator = timedSprint ? Math.max(1, answeredCount) : questions.length;
    const accuracy = answeredCount === 0 && timedSprint ? 0 : Math.round((score / denominator) * 100);
    const displayBest = Math.max(sprintBestScore, score);

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.18 }}
        className="bg-[#131417] p-6 sm:p-7 rounded-3xl shadow-2xl max-w-xl w-full border border-[#2A2B31]"
      >
        <div className="text-center">
          {timedSprint ? (
            <Timer className="w-14 h-14 text-[#FF6B91] mx-auto mb-3" />
          ) : (
            <Trophy className="w-14 h-14 text-[#E6B84C] mx-auto mb-3" />
          )}
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8]">
            {timedSprint ? '60s Sprint Complete' : 'Quiz Complete'}
          </h2>
          <p className="text-[#9A948F] mt-1 font-mono tabular-nums text-sm">
            {timedSprint
              ? `${score} correct out of ${answeredCount} answered · ${accuracy}% accuracy · Best ${displayBest}`
              : `${score} / ${questions.length} correct · ${accuracy}% accuracy`}
          </p>
          {timedSprint && isNewBest && score > 0 && (
            <p className="mt-2 text-xs font-bold text-[#2CE09B]">New personal sprint best!</p>
          )}
        </div>

        {/* Missed Items Review */}
        {missedItems.length > 0 ? (
          <div className="mt-6">
            <h3 className="text-xs font-bold text-[#9A948F] mb-2.5">
              Missed characters ({missedItems.length})
            </h3>
            <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
              {missedItems.map((miss, idx) => {
                const kanji = isKanjiItem(miss.item) ? miss.item : null;
                const isKanjiPhase = PHASE_META[miss.itemPhase].isKanji;
                const isStarred = starredSet.has(getMasteryKey(miss.itemPhase, miss.item.char));

                return (
                  <div
                    key={`${miss.itemPhase}-${miss.item.char}-${idx}`}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-jp font-bold text-[#E2DFD8] w-12 text-center shrink-0 ${
                          miss.item.char.length > 1 ? 'text-xl' : 'text-3xl'
                        }`}
                      >
                        {miss.item.char}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#E2DFD8] truncate">
                          {kanji ? `${kanji.meaning} · ${kanji.romaji}` : miss.item.romaji}
                        </div>
                        <div className="text-xs text-[#9A948F] flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="text-[#FF6B91]">You answered: {miss.selectedAnswer}</span>
                          {kanji && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-jp">
                                {kanji.kunyomi} / {kanji.onyomi}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleStar(miss.itemPhase, miss.item.char)}
                        aria-pressed={isStarred}
                        aria-label={isStarred ? `Unstar ${miss.item.char}` : `Star ${miss.item.char}`}
                        className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors ${
                          isStarred
                            ? 'bg-[#2A2211] border-[#E6B84C]/70 text-[#E6B84C]'
                            : 'border-[#2A2B31] text-[#9A948F] hover:text-[#E6B84C]'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${isStarred ? 'fill-current' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          speakJapanese(getSpeechTextForItem(miss.item, isKanjiPhase))
                        }
                        aria-label={`Play pronunciation for ${miss.item.char}`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF] hover:bg-[#24262E] transition-colors"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-5 p-4 rounded-xl bg-[#0B291F] border border-[#009966]/50 text-center text-sm font-semibold text-[#2CE09B]">
            {timedSprint && answeredCount === 0
              ? 'Time is up — try answering quickly to set your personal best!'
              : 'Perfect score — every character answered correctly.'}
          </div>
        )}

        <div className="mt-6 space-y-2.5">
          {missedItems.length > 0 && !timedSprint && (
            <button
              type="button"
              onClick={handleRetryMissed}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#FF3366] text-white rounded-xl font-bold hover:bg-[#E02857] transition-colors shadow-lg"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry Missed ({missedItems.length})</span>
            </button>
          )}

          <div className={`grid gap-2.5 ${onOpenSetup ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {onOpenSetup && (
              <button
                type="button"
                onClick={onOpenSetup}
                className="flex items-center justify-center gap-1.5 py-3 bg-[#1A1C21] border border-[#2A2B31] text-[#E2DFD8] rounded-xl font-bold text-sm hover:border-[#6482FF] transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>New Quiz</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="py-3 bg-[#2D1B8F] text-white rounded-xl font-bold text-sm hover:bg-[#432ED4] transition-colors"
            >
              Back to Menu
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  const currentMeta = PHASE_META[currentQuestion.itemPhase];
  const progressPercent = timedSprint
    ? Math.round((timeLeft / SPRINT_DURATION_SEC) * 100)
    : Math.round(((currentIndex + 1) / questions.length) * 100);

  const canSpeakPrompt =
    (currentQuestion.direction !== 'reverse' && currentQuestion.direction !== 'writing') ||
    Boolean(selectedOption) ||
    writingRevealed;

  const modeLabelMap: Record<QuizDirection, string> = {
    standard: 'Standard',
    reverse: 'Reverse',
    typing: 'Typing',
    listening: 'Listening',
    writing: 'Blind Writing',
  };
  const modeLabel = modeLabelMap[direction];

  return (
    <div className="w-full max-w-lg" data-testid={`quiz-mode-${direction}`}>
      {/* Progress & Meta Header */}
      <div className="mb-4 px-1">
        <div className="flex items-center justify-between text-xs text-[#9A948F] mb-2">
          <span className="truncate font-medium">
            {scopeLabel} · {modeLabel}
            {timedSprint ? ' Sprint' : ''}
          </span>
          {timedSprint ? (
            <span
              data-testid="sprint-timer"
              className={`font-mono font-bold tabular-nums shrink-0 ml-2 inline-flex items-center gap-1.5 ${
                timeLeft <= 5
                  ? 'text-[#FF3366]'
                  : timeLeft <= 15
                    ? 'text-[#E6B84C]'
                    : 'text-[#E2DFD8]'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>{timeLeft}s</span>
              <span className="text-[#9A948F]">· Score {score}</span>
            </span>
          ) : (
            <span className="font-mono tabular-nums shrink-0 ml-2">
              {currentIndex + 1} / {questions.length} · Score {score}
            </span>
          )}
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#2A2B31] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              timedSprint
                ? timeLeft <= 5
                  ? 'bg-[#FF3366]'
                  : timeLeft <= 15
                    ? 'bg-[#E6B84C]'
                    : 'bg-[#2CE09B]'
                : 'bg-[#6482FF]'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Blind Writing Quiz View */}
      {currentQuestion.direction === 'writing' ? (
        <div className="bg-[#131417] p-5 sm:p-6 rounded-3xl shadow-xl border border-[#2A2B31]">
          <div className="text-center mb-4">
            <div className="text-xs font-medium text-[#9A948F] mb-1">
              Draw {currentMeta.label} from memory
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold text-[#E2DFD8] leading-tight">
              {currentQuestion.prompt}
            </div>
            {currentQuestion.promptSubtext && (
              <div className="text-xs font-mono text-[#6482FF] mt-1">
                {currentQuestion.promptSubtext}
              </div>
            )}
          </div>

          <div className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto flex items-center justify-center">
            <div
              data-testid="writing-template-overlay"
              data-hidden={writingRevealed ? 'false' : 'true'}
              className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-200 ${
                writingRevealed ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <span
                className={`font-jp font-medium text-[#E2DFD8] opacity-25 select-none leading-none whitespace-nowrap ${
                  currentQuestion.item.char.length > 1
                    ? 'text-[6.25rem] sm:text-[7.25rem] tracking-tighter'
                    : 'text-[10.5rem] sm:text-[11.5rem]'
                }`}
              >
                {currentQuestion.item.char}
              </span>
            </div>

            <div className="absolute inset-0 z-10">
              <CharacterCanvas
                ref={canvasRef}
                character={currentQuestion.item}
                showStrokeOrder={writingRevealed}
                showGrid={true}
                brushSize={brushSize}
                brushColor={brushColor}
                onStrokeCountChange={setWritingStrokeCount}
              />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => canvasRef.current?.undo()}
              disabled={writingStrokeCount === 0}
              aria-label="Undo last stroke"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#2A2B31] bg-[#1A1C21] text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] disabled:opacity-35 transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() => canvasRef.current?.clear()}
              disabled={writingStrokeCount === 0}
              aria-label="Clear drawing"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#2A2B31] bg-[#1A1C21] text-xs font-semibold text-[#9A948F] hover:text-[#FF6B91] disabled:opacity-35 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
            {writingRevealed && (
              <button
                type="button"
                onClick={() =>
                  speakJapanese(getSpeechTextForItem(currentQuestion.item, currentMeta.isKanji))
                }
                aria-label="Play Japanese pronunciation"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#2A2B31] bg-[#1A1C21] text-xs font-semibold text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" />
                <span>Listen</span>
              </button>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-[#2A2B31]">
            {!writingRevealed ? (
              <button
                type="button"
                onClick={() => setWritingRevealed(true)}
                className="w-full py-3.5 px-5 rounded-xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] transition-colors flex items-center justify-center gap-2 shadow-lg"
              >
                <Eye className="w-4 h-4" />
                <span>Reveal Template &amp; Compare</span>
              </button>
            ) : (
              <div className="space-y-3" data-testid="writing-grade-panel">
                <div className="text-center text-xs text-[#9A948F]">
                  Compare your strokes with{' '}
                  <strong className="font-jp text-base text-[#E2DFD8] mx-1">
                    {currentQuestion.item.char}
                  </strong>{' '}
                  and grade yourself:
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleWritingGrade(false)}
                    className="py-3 px-4 rounded-xl bg-[#2A2211] border border-[#8C6D23] text-[#E6B84C] font-bold text-sm hover:bg-[#382D16] transition-colors flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Needs Practice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWritingGrade(true)}
                    className="py-3 px-4 rounded-xl bg-[#0B291F] border border-[#009966] text-[#2CE09B] font-bold text-sm hover:bg-[#113B2C] transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>I Got It</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Question Prompt Card (Standard, Reverse, Typing, Listening) */}
          <motion.div
            key={`${currentIndex}-${currentQuestion.item.char}`}
            initial={{ x: 16, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.16 }}
            className="relative bg-[#131417] px-6 py-9 rounded-3xl shadow-xl text-center mb-5 border border-[#2A2B31]"
          >
            <div className="text-xs font-medium text-[#9A948F] mb-3">
              {currentQuestion.direction === 'listening'
                ? 'Listen closely and pick the matching character'
                : currentQuestion.direction === 'typing'
                  ? currentMeta.isKanji
                    ? `Type the English meaning or romaji (${currentMeta.label})`
                    : `Type the romaji reading (${currentMeta.label})`
                  : currentQuestion.direction === 'reverse'
                    ? 'Select the matching Japanese character'
                    : currentMeta.isKanji
                      ? 'Select the English meaning'
                      : 'Select the romaji reading'}
            </div>

            {currentQuestion.direction === 'listening' ? (
              <div className="flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(
                      getSpeechTextForItem(currentQuestion.item, currentMeta.isKanji)
                    )
                  }
                  aria-label="Play Japanese audio prompt"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-[#212438] border-2 border-[#6482FF] text-[#E2DFD8] font-bold text-base hover:bg-[#2A2E47] transition-colors shadow-lg"
                >
                  <Volume2 className="w-6 h-6 text-[#6482FF]" />
                  <span>Play Sound</span>
                </button>
                {selectedOption ? (
                  <div className="text-sm font-mono text-[#9A948F]">
                    <span className="font-jp text-lg font-bold text-[#E2DFD8] mr-1.5">
                      {currentQuestion.item.char}
                    </span>
                    ({currentQuestion.item.romaji})
                  </div>
                ) : (
                  <div className="text-[11px] text-[#9A948F]">
                    Press <kbd className="font-mono text-[#E2DFD8]">R</kbd> to replay
                  </div>
                )}
              </div>
            ) : (
              <>
                <div
                  className={
                    currentQuestion.direction === 'reverse'
                      ? 'text-4xl sm:text-5xl font-extrabold text-[#E2DFD8] leading-tight'
                      : currentQuestion.prompt.length > 1
                        ? 'font-jp text-6xl sm:text-7xl font-bold text-[#E2DFD8] leading-none'
                        : 'font-jp text-7xl sm:text-8xl font-bold text-[#E2DFD8] leading-none'
                  }
                >
                  {currentQuestion.prompt}
                </div>

                {currentQuestion.promptSubtext && (
                  <div className="mt-2.5 text-sm font-mono text-[#6482FF]">
                    {currentQuestion.promptSubtext}
                  </div>
                )}

                {canSpeakPrompt && (
                  <button
                    type="button"
                    onClick={() =>
                      speakJapanese(
                        getSpeechTextForItem(currentQuestion.item, currentMeta.isKanji)
                      )
                    }
                    aria-label="Play Japanese pronunciation"
                    className="absolute top-4 right-4 inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] hover:bg-[#1D1F25] transition-colors"
                    title="Listen"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                )}
              </>
            )}
          </motion.div>

          {/* Typing Input OR Multiple Choice Grid */}
          {currentQuestion.direction === 'typing' ? (
            <form onSubmit={handleTypingSubmit} className="space-y-3">
              <div className="flex gap-2">
                <input
                  ref={typingInputRef}
                  type="text"
                  value={typingInput}
                  onChange={(e) => setTypingInput(e.target.value)}
                  disabled={typingVerdict !== null}
                  placeholder={
                    currentMeta.isKanji
                      ? 'Type meaning or romaji...'
                      : 'Type romaji (e.g. ka, shi)...'
                  }
                  aria-label="Type your answer"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className={`flex-1 px-4 py-4 rounded-2xl border-2 bg-[#131417] text-lg font-bold text-[#E2DFD8] placeholder:text-[#9A948F]/60 focus:outline-none transition-colors ${
                    typingVerdict === 'correct'
                      ? 'border-[#009966] bg-[#0B291F] text-[#2CE09B]'
                      : typingVerdict === 'wrong'
                        ? 'border-[#FF3366] bg-[#2B121B] text-[#FF6B91]'
                        : 'border-[#2A2B31] focus:border-[#6482FF]'
                  }`}
                />
                <button
                  type="submit"
                  disabled={typingVerdict !== null || !typingInput.trim()}
                  className="px-5 py-4 rounded-2xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] disabled:opacity-40 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>Check</span>
                  <CornerDownLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="min-h-[2.5rem] flex items-center justify-center">
                {typingVerdict === 'correct' && (
                  <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2CE09B]">
                    <Check className="w-4 h-4" />
                    <span>
                      Correct! ({currentQuestion.correctAnswer}
                      {currentMeta.isKanji ? ` · ${currentQuestion.item.romaji}` : ''})
                    </span>
                  </div>
                )}
                {typingVerdict === 'wrong' && (
                  <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6B91]">
                    <X className="w-4 h-4" />
                    <span>
                      Answer: {currentQuestion.correctAnswer}
                      {currentMeta.isKanji ? ` (${currentQuestion.item.romaji})` : ''}
                    </span>
                  </div>
                )}
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOption === option;
                const isCorrectOption = option === currentQuestion.correctAnswer;
                const isCharOption =
                  currentQuestion.direction === 'reverse' ||
                  currentQuestion.direction === 'listening';

                let bgColor = 'bg-[#131417] hover:bg-[#1D1F25]';
                let borderColor = 'border-[#2A2B31] hover:border-[#6482FF]';
                let textColor = 'text-[#E2DFD8]';

                if (selectedOption) {
                  if (isCorrectOption) {
                    bgColor = 'bg-[#0B291F]';
                    borderColor = 'border-[#009966]';
                    textColor = 'text-[#2CE09B]';
                  } else if (isSelected) {
                    bgColor = 'bg-[#2B121B]';
                    borderColor = 'border-[#FF3366]';
                    textColor = 'text-[#FF6B91]';
                  } else {
                    bgColor = 'bg-[#131417] opacity-40';
                    borderColor = 'border-[#2A2B31]';
                  }
                }

                return (
                  <button
                    key={`${option}-${idx}`}
                    type="button"
                    disabled={!!selectedOption}
                    onClick={() => handleAnswer(option)}
                    className={`p-5 rounded-2xl border-2 font-bold transition-all duration-150 flex items-center justify-center relative ${bgColor} ${borderColor} ${textColor} ${
                      isCharOption
                        ? option.length > 1
                          ? 'font-jp text-2xl sm:text-3xl'
                          : 'font-jp text-3xl sm:text-4xl'
                        : 'text-lg sm:text-xl'
                    }`}
                  >
                    <span className="truncate">{option}</span>
                    {selectedOption && isCorrectOption && (
                      <Check className="w-5 h-5 absolute right-3.5 text-[#2CE09B]" />
                    )}
                    {selectedOption && isSelected && !isCorrectOption && (
                      <X className="w-5 h-5 absolute right-3.5 text-[#FF6B91]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
