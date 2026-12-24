import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Gauge,
  HelpCircle,
  LayoutGrid,
  PenLine,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import {
  evaluateDrawnStroke,
  STROKE_CHARACTERS,
  STROKE_VIEWBOX,
  StrokeCharacterData,
} from '../data/strokePaths';
import {
  buildWritingQuizDeck,
  summarizeWritingQuiz,
  WritingQuizDeck,
  WritingQuizOutcome,
} from '../data/writingQuiz';
import { SpeechRate } from '../types';
import { speakJapanese } from '../utils/speech';

interface WritingQuizViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

const DECK_OPTIONS: Array<{ id: WritingQuizDeck; label: string }> = [
  { id: 'hiragana', label: 'Hiragana' },
  { id: 'katakana', label: 'Katakana' },
  { id: 'kanji', label: 'N5 Kanji' },
  { id: 'mixed', label: 'Mixed All' },
];

const ROUND_COUNTS = [5, 8, 12] as const;

export default function WritingQuizView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: WritingQuizViewProps) {
  const [selectedDeck, setSelectedDeck] = useState<WritingQuizDeck>('hiragana');
  const [roundSize, setRoundSize] = useState<number>(5);
  const [questions, setQuestions] = useState<StrokeCharacterData[]>(() =>
    buildWritingQuizDeck('hiragana', 5)
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [outcomes, setOutcomes] = useState<WritingQuizOutcome[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  // Active card drawing state
  const [strokeStep, setStrokeStep] = useState(0);
  const [completedStrokes, setCompletedStrokes] = useState<
    Array<Array<{ x: number; y: number }>>
  >([]);
  const [mistakesOnCard, setMistakesOnCard] = useState(0);
  const [hintsUsedOnCard, setHintsUsedOnCard] = useState(0);
  const [showNextStrokeHint, setShowNextStrokeHint] = useState(false);
  const [isPeeking, setIsPeeking] = useState(false);
  const [cardStatus, setCardStatus] = useState<'drawing' | 'solved' | 'revealed'>('drawing');
  const [feedback, setFeedback] = useState<{
    tone: 'idle' | 'pass' | 'retry' | 'done';
    text: string;
  }>({
    tone: 'idle',
    text: 'Write the character from memory, stroke by stroke.',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePointsRef = useRef<Array<{ x: number; y: number }>>([]);
  const isDrawingRef = useRef(false);
  const peekTimerRef = useRef<number | null>(null);

  const currentChar = questions[currentIdx];
  const totalStrokes = currentChar?.strokes.length ?? 0;

  const resetCardCanvas = useCallback(() => {
    setStrokeStep(0);
    setCompletedStrokes([]);
    setMistakesOnCard(0);
    setHintsUsedOnCard(0);
    setShowNextStrokeHint(false);
    setIsPeeking(false);
    setCardStatus('drawing');
    setFeedback({
      tone: 'idle',
      text: 'Write the character from memory, stroke by stroke.',
    });
    activePointsRef.current = [];
    isDrawingRef.current = false;
    if (peekTimerRef.current !== null) {
      window.clearTimeout(peekTimerRef.current);
      peekTimerRef.current = null;
    }
  }, []);

  const startNewRound = useCallback(
    (deck: WritingQuizDeck, count: number, customChars?: StrokeCharacterData[]) => {
      const nextQuestions = customChars && customChars.length > 0
        ? customChars
        : buildWritingQuizDeck(deck, count);
      setQuestions(nextQuestions);
      setCurrentIdx(0);
      setOutcomes([]);
      setIsComplete(false);
      resetCardCanvas();
    },
    [resetCardCanvas]
  );

  useEffect(() => {
    return () => {
      if (peekTimerRef.current !== null) {
        window.clearTimeout(peekTimerRef.current);
      }
    };
  }, []);

  const redrawCanvas = useCallback(
    (liveStroke?: Array<{ x: number; y: number }>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const drawPath = (
        pts: Array<{ x: number; y: number }>,
        color: string,
        lineWidth: number
      ) => {
        if (pts.length === 0) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        ctx.moveTo((pts[0].x / 100) * w, (pts[0].y / 100) * h);
        if (pts.length === 1) {
          ctx.lineTo((pts[0].x / 100) * w + 0.1, (pts[0].y / 100) * h + 0.1);
        } else {
          for (let i = 1; i < pts.length; i++) {
            ctx.lineTo((pts[i].x / 100) * w, (pts[i].y / 100) * h);
          }
        }
        ctx.stroke();
      };

      const strokeWidth = Math.max(8, Math.min(16, w * 0.044));
      for (const stroke of completedStrokes) {
        drawPath(stroke, '#2CE09B', strokeWidth);
      }
      if (liveStroke && liveStroke.length > 0) {
        drawPath(liveStroke, '#FF3366', strokeWidth);
      }
      ctx.restore();
    },
    [completedStrokes]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w <= 0 || h <= 0) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      redrawCanvas(activePointsRef.current);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [redrawCanvas, currentIdx, isComplete]);

  useEffect(() => {
    redrawCanvas();
  }, [completedStrokes, redrawCanvas]);

  const toCanvasPercent = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (cardStatus !== 'drawing' || !currentChar || strokeStep >= totalStrokes) return;
    const pt = toCanvasPercent(e);
    if (!pt) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    activePointsRef.current = [pt];
    redrawCanvas(activePointsRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const pt = toCanvasPercent(e);
    if (!pt) return;
    activePointsRef.current.push(pt);
    redrawCanvas(activePointsRef.current);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !currentChar) return;
    isDrawingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const drawn = [...activePointsRef.current];
    activePointsRef.current = [];

    const targetStroke = currentChar.strokes[strokeStep];
    if (!targetStroke) return;

    const result = evaluateDrawnStroke(drawn, targetStroke);
    if (result.passed) {
      const nextCompleted = [...completedStrokes, drawn];
      setCompletedStrokes(nextCompleted);
      const nextStep = strokeStep + 1;
      setStrokeStep(nextStep);
      setShowNextStrokeHint(false);

      if (nextStep >= totalStrokes) {
        const finalStatus = hintsUsedOnCard > 0 ? 'assisted' : 'clean';
        setCardStatus('solved');
        setFeedback({
          tone: 'done',
          text:
            finalStatus === 'clean'
              ? `Nailed ${currentChar.char} from memory!`
              : `Completed ${currentChar.char} with hints.`,
        });
        setOutcomes((prev) => [
          ...prev,
          {
            char: currentChar.char,
            reading: currentChar.reading,
            meaning: currentChar.meaning,
            category: currentChar.category,
            status: finalStatus,
            mistakes: mistakesOnCard,
            hintsUsed: hintsUsedOnCard,
          },
        ]);
        onRecordActivity();
        speakJapanese(currentChar.char);
      } else {
        setFeedback({
          tone: 'pass',
          text: `Nice! Stroke ${nextStep} of ${totalStrokes} locked in.`,
        });
      }
    } else {
      redrawCanvas();
      setMistakesOnCard((m) => m + 1);
      setFeedback({
        tone: 'retry',
        text: result.feedback,
      });
    }
  };

  const handleShowNextStrokeHint = () => {
    if (cardStatus !== 'drawing') return;
    setShowNextStrokeHint(true);
    setHintsUsedOnCard((h) => h + 1);
    const tip = currentChar?.strokes[strokeStep]?.tip;
    if (tip) {
      setFeedback({
        tone: 'idle',
        text: `Hint (Stroke ${strokeStep + 1}): ${tip}`,
      });
    }
  };

  const handlePeekCharacter = () => {
    if (cardStatus !== 'drawing') return;
    setIsPeeking(true);
    setHintsUsedOnCard((h) => h + 1);
    if (peekTimerRef.current !== null) {
      window.clearTimeout(peekTimerRef.current);
    }
    peekTimerRef.current = window.setTimeout(() => {
      setIsPeeking(false);
      peekTimerRef.current = null;
    }, 1500);
  };

  const handleRevealAndSkip = () => {
    if (!currentChar || cardStatus !== 'drawing') return;
    setCardStatus('revealed');
    setFeedback({
      tone: 'retry',
      text: `Revealed ${currentChar.char} (${currentChar.reading}). Study the stroke order, then continue.`,
    });
    setOutcomes((prev) => [
      ...prev,
      {
        char: currentChar.char,
        reading: currentChar.reading,
        meaning: currentChar.meaning,
        category: currentChar.category,
        status: 'skipped',
        mistakes: mistakesOnCard,
        hintsUsed: hintsUsedOnCard,
      },
    ]);
    onRecordActivity();
    speakJapanese(currentChar.char);
  };

  const handleNextCard = () => {
    if (currentIdx + 1 >= questions.length) {
      setIsComplete(true);
    } else {
      setCurrentIdx((i) => i + 1);
      resetCardCanvas();
    }
  };

  const summary = summarizeWritingQuiz(outcomes);

  return (
    <div className="w-full max-w-5xl px-2 sm:px-4 pb-10" data-testid="writing-quiz-view">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <button
          type="button"
          onClick={onBackToMain}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors py-1.5"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Main Menu</span>
        </button>

        <button
          type="button"
          onClick={onCycleSpeechRate}
          aria-label={`Change audio speed (currently ${speechRate.toFixed(1)}x)`}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs font-mono font-bold text-[#9A948F] hover:text-[#E2DFD8] transition-colors whitespace-nowrap"
        >
          <Gauge className="w-3.5 h-3.5 text-[#FF6B91]" />
          <span>{speechRate.toFixed(1)}×</span>
        </button>
      </div>

      {/* Title */}
      <div className="mb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
          Draw-from-Memory Writing Quiz
        </h1>
        <p className="text-sm text-[#9A948F] mt-1">
          Test true recall on a blank calligraphy square — see only the reading or meaning, then write each stroke in order.
        </p>
      </div>

      {/* Deck & Length Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#131417] border border-[#2A2B31] mb-5">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Writing deck">
          {DECK_OPTIONS.map((opt) => {
            const active = selectedDeck === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSelectedDeck(opt.id);
                  startNewRound(opt.id, roundSize);
                }}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#2B1620] border-[#FF3366] text-[#FF6B91]'
                    : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Round length">
          <span className="text-[11px] font-semibold text-[#9A948F] mr-1">Cards:</span>
          {ROUND_COUNTS.map((cnt) => (
            <button
              key={cnt}
              type="button"
              onClick={() => {
                setRoundSize(cnt);
                startNewRound(selectedDeck, cnt);
              }}
              aria-pressed={roundSize === cnt}
              className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold transition-colors ${
                roundSize === cnt
                  ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                  : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              {cnt}
            </button>
          ))}
        </div>
      </div>

      {/* Round Summary Screen */}
      {isComplete ? (
        <section
          data-testid="writing-quiz-summary"
          className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-6 sm:p-8 text-center space-y-5"
        >
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#2B1620] border border-[#FF3366]/50 flex items-center justify-center text-[#FF6B91]">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-[#E2DFD8]">Writing Round Complete</h2>
            <p className="text-sm text-[#9A948F] mt-1">
              Recall accuracy:{' '}
              <span className="font-mono font-bold text-[#2CE09B]">
                {summary.accuracyPercent}%
              </span>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="p-3 rounded-xl bg-[#0B291F] border border-[#009966]/40">
              <div className="text-xl font-extrabold font-mono text-[#2CE09B]">
                {summary.cleanCount}
              </div>
              <div className="text-[11px] text-[#9A948F] font-semibold">Clean Recall</div>
            </div>
            <div className="p-3 rounded-xl bg-[#2A2211] border border-[#E6B84C]/40">
              <div className="text-xl font-extrabold font-mono text-[#E6B84C]">
                {summary.assistedCount}
              </div>
              <div className="text-[11px] text-[#9A948F] font-semibold">With Hints</div>
            </div>
            <div className="p-3 rounded-xl bg-[#2B1620] border border-[#FF3366]/40">
              <div className="text-xl font-extrabold font-mono text-[#FF6B91]">
                {summary.skippedCount}
              </div>
              <div className="text-[11px] text-[#9A948F] font-semibold">Revealed</div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {outcomes.map((o, i) => (
              <button
                key={`${o.char}-${i}`}
                type="button"
                onClick={() => speakJapanese(o.char)}
                className={`px-3 py-2 rounded-xl border text-center min-w-[66px] transition-colors ${
                  o.status === 'clean'
                    ? 'bg-[#0B291F] border-[#009966]/60 text-[#2CE09B]'
                    : o.status === 'assisted'
                      ? 'bg-[#2A2211] border-[#E6B84C]/60 text-[#E6B84C]'
                      : 'bg-[#2B1620] border-[#FF3366]/60 text-[#FF6B91]'
                }`}
              >
                <div className="font-jp text-2xl font-bold leading-none">{o.char}</div>
                <div className="text-[10px] font-mono mt-1 opacity-85">{o.reading}</div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {summary.missedChars.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const missedData = STROKE_CHARACTERS.filter((c) =>
                    summary.missedChars.includes(c.char)
                  );
                  startNewRound(selectedDeck, missedData.length, missedData);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2B1620] border border-[#FF3366] text-[#FF6B91] font-bold text-sm hover:bg-[#3A1D2B] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry Missed ({summary.missedChars.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => startNewRound(selectedDeck, roundSize)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF3366] hover:bg-[#FF4D79] text-white font-bold text-sm transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start Fresh Round</span>
            </button>
          </div>
        </section>
      ) : (
        currentChar && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Blank Recall Canvas Stage */}
            <section className="lg:col-span-7 bg-[#131417] border border-[#2A2B31] rounded-2xl p-5 flex flex-col items-center">
              {/* Prompt Header (NEVER spoils the character while drawing!) */}
              <div className="w-full flex items-center justify-between gap-3 mb-4">
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FF6B91]">
                    Card {currentIdx + 1} of {questions.length} · {currentChar.category}
                  </span>
                  <div className="flex items-baseline gap-2.5 mt-0.5" data-testid="writing-quiz-prompt">
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8]">
                      {currentChar.meaning ? currentChar.meaning : currentChar.reading}
                    </span>
                    {currentChar.meaning && (
                      <span className="text-sm font-mono font-semibold text-[#6482FF]">
                        {currentChar.reading}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2.5 py-1 rounded-lg bg-[#1A1C21] border border-[#2A2B31] text-xs font-mono font-bold text-[#9A948F] tabular-nums">
                    {Math.min(strokeStep, totalStrokes)} / {totalStrokes} strokes
                  </span>
                  <button
                    type="button"
                    onClick={() => speakJapanese(currentChar.char)}
                    aria-label="Hear character pronunciation"
                    className="p-2 rounded-xl bg-[#212438] border border-[#6482FF]/60 text-[#6482FF] hover:text-white transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Blank Calligraphy Square */}
              <div
                data-testid="writing-quiz-stage"
                data-status={cardStatus}
                data-stroke-step={strokeStep}
                data-total-strokes={totalStrokes}
                className="relative w-full max-w-[340px] aspect-square rounded-2xl bg-[#191B20] border border-[#2E3038] overflow-hidden select-none"
              >
                <svg
                  viewBox={`0 0 ${STROKE_VIEWBOX} ${STROKE_VIEWBOX}`}
                  className="absolute inset-0 w-full h-full pointer-events-none z-10"
                  aria-hidden="true"
                >
                  <defs>
                    <marker
                      id="wq-arrow-hint"
                      viewBox="0 0 10 10"
                      refX="6.5"
                      refY="5"
                      markerUnits="userSpaceOnUse"
                      markerWidth="6.4"
                      markerHeight="6.4"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1.4 L 8.5 5 L 0 8.6 z" fill="#E6B84C" />
                    </marker>
                  </defs>

                  {/* 4-quadrant alignment grid */}
                  <line
                    x1={STROKE_VIEWBOX / 2}
                    y1="4"
                    x2={STROKE_VIEWBOX / 2}
                    y2={STROKE_VIEWBOX - 4}
                    stroke="rgba(226,223,216,0.12)"
                    strokeWidth="0.65"
                    strokeDasharray="2.5 2.5"
                  />
                  <line
                    x1="4"
                    y1={STROKE_VIEWBOX / 2}
                    x2={STROKE_VIEWBOX - 4}
                    y2={STROKE_VIEWBOX / 2}
                    stroke="rgba(226,223,216,0.12)"
                    strokeWidth="0.65"
                    strokeDasharray="2.5 2.5"
                  />

                  {/* Authentic stroke skeleton ONLY when peeking, solved, or revealed */}
                  {(isPeeking || cardStatus !== 'drawing') &&
                    currentChar.strokes.map((st, idx) => (
                      <path
                        key={`skel-${idx}`}
                        d={st.d}
                        fill="none"
                        stroke={
                          cardStatus === 'revealed'
                            ? '#FF3366'
                            : cardStatus === 'solved'
                              ? 'rgba(100,130,255,0.45)'
                              : 'rgba(226,223,216,0.28)'
                        }
                        strokeWidth={cardStatus === 'revealed' ? '5' : '4.5'}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}

                  {/* Optional single-stroke hint when requested */}
                  {cardStatus === 'drawing' &&
                    showNextStrokeHint &&
                    currentChar.strokes[strokeStep] && (
                      <g data-testid="writing-quiz-stroke-hint">
                        <path
                          d={currentChar.strokes[strokeStep].d}
                          fill="none"
                          stroke="#E6B84C"
                          strokeOpacity="0.82"
                          strokeWidth="3.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="4 3.5"
                          markerEnd="url(#wq-arrow-hint)"
                        />
                        <circle
                          cx={currentChar.strokes[strokeStep].startRaw.x}
                          cy={currentChar.strokes[strokeStep].startRaw.y}
                          r="4.5"
                          fill="rgba(230,184,76,0.25)"
                          stroke="#E6B84C"
                          strokeWidth="1"
                        />
                        <circle
                          cx={currentChar.strokes[strokeStep].startRaw.x}
                          cy={currentChar.strokes[strokeStep].startRaw.y}
                          r="2.2"
                          fill="#E6B84C"
                        />
                      </g>
                    )}
                </svg>

                <canvas
                  ref={canvasRef}
                  data-testid="writing-quiz-canvas"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className={`absolute inset-0 w-full h-full touch-none z-20 ${
                    cardStatus === 'drawing' ? 'cursor-crosshair' : 'pointer-events-none'
                  }`}
                />
              </div>

              {/* Feedback Strip */}
              <div className="w-full mt-4 rounded-xl bg-[#1A1C22] border border-[#2A2B31] p-3.5 flex items-center gap-2.5">
                {feedback.tone === 'done' || feedback.tone === 'pass' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#2CE09B] shrink-0" />
                ) : (
                  <PenLine className="w-4 h-4 text-[#FF6B91] shrink-0" />
                )}
                <p
                  className={`text-xs sm:text-sm font-semibold ${
                    feedback.tone === 'done' || feedback.tone === 'pass'
                      ? 'text-[#2CE09B]'
                      : feedback.tone === 'retry'
                        ? 'text-[#E6B84C]'
                        : 'text-[#E2DFD8]'
                  }`}
                >
                  {feedback.text}
                </p>
              </div>

              {/* Action Controls */}
              <div className="w-full mt-4 flex flex-wrap items-center justify-between gap-2">
                {cardStatus === 'drawing' ? (
                  <>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleShowNextStrokeHint}
                        data-testid="writing-hint-stroke-btn"
                        className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#2A2211] border border-[#E6B84C]/60 text-xs font-bold text-[#E6B84C] hover:bg-[#382D16] transition-colors whitespace-nowrap"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Next Stroke</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePeekCharacter}
                        data-testid="writing-peek-btn"
                        className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs font-bold text-[#E2DFD8] hover:border-[#6482FF] transition-colors whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Peek (1.5s)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setStrokeStep(0);
                          setCompletedStrokes([]);
                          redrawCanvas();
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleRevealAndSkip}
                      data-testid="writing-reveal-btn"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs font-bold text-[#9A948F] hover:text-[#FF6B91] hover:border-[#FF3366]/60 transition-colors whitespace-nowrap"
                    >
                      <span>Reveal Answer</span>
                    </button>
                  </>
                ) : (
                  <div className="w-full flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-jp text-3xl font-extrabold text-[#E2DFD8]">
                        {currentChar.char}
                      </span>
                      <span className="text-xs text-[#9A948F]">
                        {currentChar.reading}
                        {currentChar.meaning ? ` · ${currentChar.meaning}` : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleNextCard}
                      data-testid="writing-next-btn"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#FF3366] hover:bg-[#FF4D79] text-white font-bold text-sm transition-colors whitespace-nowrap"
                    >
                      <span>{currentIdx + 1 >= questions.length ? 'View Summary' : 'Next Character'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Right: Round Progress & Recall Tips */}
            <aside className="lg:col-span-5 bg-[#131417] border border-[#2A2B31] rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-[#E2DFD8]">Round Progress</h2>
                <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                  {questions.map((q, idx) => {
                    const out = outcomes[idx];
                    const isCurrent = idx === currentIdx;
                    return (
                      <div
                        key={`${q.char}-${idx}`}
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center text-xs font-bold ${
                          out?.status === 'clean'
                            ? 'bg-[#0B291F] border-[#009966] text-[#2CE09B] font-jp text-base'
                            : out?.status === 'assisted'
                              ? 'bg-[#2A2211] border-[#E6B84C] text-[#E6B84C] font-jp text-base'
                              : out?.status === 'skipped'
                                ? 'bg-[#2B1620] border-[#FF3366] text-[#FF6B91] font-jp text-base'
                                : isCurrent
                                  ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8] font-mono'
                                  : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F] font-mono'
                        }`}
                      >
                        {out ? out.char : idx + 1}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-[#2A2B31] space-y-2 text-xs text-[#9A948F]">
                <h3 className="font-bold text-[#E2DFD8]">How Recall Grading Works</h3>
                <p>
                  • <strong className="text-[#2CE09B]">Clean Recall:</strong> Write every stroke in order with zero hints.
                </p>
                <p>
                  • <strong className="text-[#E6B84C]">Hint Assist:</strong> Tap <em>Hint: Next Stroke</em> to preview only the stroke you are stuck on without spoiling the whole glyph.
                </p>
                <p>
                  • <strong className="text-[#FF6B91]">Retry Missed:</strong> At the end of the round, drill only the characters that gave you trouble.
                </p>
              </div>
            </aside>
          </div>
        )
      )}
    </div>
  );
}
