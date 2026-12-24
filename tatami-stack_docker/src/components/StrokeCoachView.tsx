import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Gauge,
  Hash,
  LayoutGrid,
  Pause,
  PenTool,
  Play,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import {
  evaluateDrawnStroke,
  STROKE_CHARACTERS,
  STROKE_VIEWBOX,
  StrokeCategory,
  StrokeCharacterData,
} from '../data/strokePaths';
import { SpeechRate } from '../types';
import { speakJapanese } from '../utils/speech';

interface StrokeCoachViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

type CoachMode = 'animate' | 'trace';

const CATEGORY_TABS: Array<{ id: StrokeCategory; label: string }> = [
  { id: 'hiragana', label: 'Hiragana (46)' },
  { id: 'katakana', label: 'Katakana (46)' },
  { id: 'kanji', label: 'N5 Kanji' },
];

export default function StrokeCoachView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: StrokeCoachViewProps) {
  const [category, setCategory] = useState<StrokeCategory>('hiragana');
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedChar, setSelectedChar] = useState<string>(STROKE_CHARACTERS[0].char);
  const [mode, setMode] = useState<CoachMode>('animate');
  const [animSpeed, setAnimSpeed] = useState<0.7 | 1.0 | 1.4>(1.0);
  const [showGhost, setShowGhost] = useState(true);
  const [showNumbers, setShowNumbers] = useState(false);

  // Watch Animation state
  const [isPlaying, setIsPlaying] = useState(false);
  const [animStrokeIndex, setAnimStrokeIndex] = useState(0);
  const [animProgress, setAnimProgress] = useState(1); // 0..1 of current stroke
  const rafRef = useRef<number | null>(null);
  const animOriginRef = useRef<number | null>(null);
  const animStartStrokeRef = useRef<number>(0);

  // Guided Trace Coach state
  const [traceStep, setTraceStep] = useState(0);
  const [completedUserStrokes, setCompletedUserStrokes] = useState<
    Array<Array<{ x: number; y: number }>>
  >([]);
  const [traceFeedback, setTraceFeedback] = useState<{
    type: 'idle' | 'pass' | 'retry' | 'done';
    message: string;
    score?: number;
  }>({
    type: 'idle',
    message: 'Start at the glowing dot and trace along the highlighted stroke path.',
  });
  const [tracedChars, setTracedChars] = useState<string[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePointsRef = useRef<Array<{ x: number; y: number }>>([]);
  const isDrawingRef = useRef(false);

  const categoryChars = useMemo(() => {
    const base = STROKE_CHARACTERS.filter((c) => c.category === category);
    const q = searchFilter.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (c) =>
        c.char.includes(q) ||
        c.reading.toLowerCase().includes(q) ||
        (c.meaning?.toLowerCase().includes(q) ?? false)
    );
  }, [category, searchFilter]);

  const currentData: StrokeCharacterData = useMemo(
    () =>
      STROKE_CHARACTERS.find((c) => c.char === selectedChar) ??
      categoryChars[0] ??
      STROKE_CHARACTERS[0],
    [selectedChar, categoryChars]
  );

  const totalStrokes = currentData.strokes.length;

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    animOriginRef.current = null;
    setIsPlaying(false);
  }, []);

  const resetTraceState = useCallback(() => {
    setTraceStep(0);
    setCompletedUserStrokes([]);
    activePointsRef.current = [];
    isDrawingRef.current = false;
    setTraceFeedback({
      type: 'idle',
      message: 'Start at the glowing dot and trace along the highlighted stroke path.',
    });
  }, []);

  const selectCharacter = useCallback(
    (charData: StrokeCharacterData) => {
      stopAnimation();
      setSelectedChar(charData.char);
      setAnimStrokeIndex(charData.strokes.length - 1);
      setAnimProgress(1);
      resetTraceState();
    },
    [stopAnimation, resetTraceState]
  );

  const handleSelectCategory = (nextCat: StrokeCategory) => {
    setCategory(nextCat);
    setSearchFilter('');
    const first = STROKE_CHARACTERS.find((c) => c.category === nextCat);
    if (first) {
      selectCharacter(first);
    }
  };

  // Throttled smooth animation loop via requestAnimationFrame (~30fps)
  useEffect(() => {
    if (!isPlaying || mode !== 'animate') return;

    const strokeDurationMs = 820 / animSpeed;
    const strokePauseMs = 150 / animSpeed;
    const perStrokeTotal = strokeDurationMs + strokePauseMs;
    const startIdx = animStartStrokeRef.current;
    const strokesToPlay = Math.max(1, totalStrokes - startIdx);
    const totalDuration = strokesToPlay * perStrokeTotal;
    let lastCommit = 0;

    const tick = (now: number) => {
      if (animOriginRef.current === null) {
        animOriginRef.current = now;
        lastCommit = now;
      }

      const elapsed = now - animOriginRef.current;
      if (elapsed >= totalDuration) {
        setAnimStrokeIndex(totalStrokes - 1);
        setAnimProgress(1);
        stopAnimation();
        return;
      }

      if (now - lastCommit >= 32) {
        lastCommit = now;
        const offsetIdx = Math.min(strokesToPlay - 1, Math.floor(elapsed / perStrokeTotal));
        const inStrokeMs = elapsed - offsetIdx * perStrokeTotal;
        const progress = Math.min(1, Math.max(0, inStrokeMs / strokeDurationMs));
        setAnimStrokeIndex(startIdx + offsetIdx);
        setAnimProgress(progress);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      animOriginRef.current = null;
    };
  }, [isPlaying, mode, animSpeed, totalStrokes, stopAnimation]);

  const startPlaybackFrom = (startIndex: number) => {
    stopAnimation();
    setMode('animate');
    const safeIdx = Math.max(0, Math.min(totalStrokes - 1, startIndex));
    animStartStrokeRef.current = safeIdx;
    animOriginRef.current = null;
    setAnimStrokeIndex(safeIdx);
    setAnimProgress(0);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (mode !== 'animate') {
      startPlaybackFrom(0);
      return;
    }
    if (isPlaying) {
      stopAnimation();
    } else {
      const restartFromZero = animStrokeIndex >= totalStrokes - 1 && animProgress >= 1;
      startPlaybackFrom(restartFromZero ? 0 : animStrokeIndex);
    }
  };

  const handleStep = (delta: number) => {
    stopAnimation();
    setMode('animate');
    setAnimStrokeIndex((prev) => Math.max(0, Math.min(totalStrokes - 1, prev + delta)));
    setAnimProgress(1);
  };

  // Redraw trace canvas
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
      for (const stroke of completedUserStrokes) {
        drawPath(stroke, '#2CE09B', strokeWidth);
      }
      if (liveStroke && liveStroke.length > 0) {
        drawPath(liveStroke, '#FF3366', strokeWidth);
      }
      ctx.restore();
    },
    [completedUserStrokes]
  );

  // Sync canvas backing size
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
  }, [redrawCanvas, mode, selectedChar]);

  useEffect(() => {
    redrawCanvas();
  }, [completedUserStrokes, redrawCanvas]);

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
    if (mode !== 'trace' || traceStep >= totalStrokes) return;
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
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const drawn = [...activePointsRef.current];
    activePointsRef.current = [];

    const targetStroke = currentData.strokes[traceStep];
    if (!targetStroke) return;

    const evaluation = evaluateDrawnStroke(drawn, targetStroke);
    if (evaluation.passed) {
      const nextCompleted = [...completedUserStrokes, drawn];
      setCompletedUserStrokes(nextCompleted);
      const nextStep = traceStep + 1;
      setTraceStep(nextStep);

      if (nextStep >= totalStrokes) {
        setTraceFeedback({
          type: 'done',
          score: evaluation.score,
          message: `Completed ${currentData.char}! All ${totalStrokes} strokes in proper order.`,
        });
        setTracedChars((prev) =>
          prev.includes(currentData.char) ? prev : [...prev, currentData.char]
        );
        onRecordActivity();
        speakJapanese(currentData.char);
      } else {
        setTraceFeedback({
          type: 'pass',
          score: evaluation.score,
          message: `${evaluation.feedback} Now trace stroke #${nextStep + 1}.`,
        });
      }
    } else {
      redrawCanvas();
      setTraceFeedback({
        type: 'retry',
        score: evaluation.score,
        message: evaluation.feedback,
      });
    }
  };

  const activeTipIndex =
    mode === 'trace'
      ? Math.min(traceStep, totalStrokes - 1)
      : Math.min(animStrokeIndex, totalStrokes - 1);
  const activeStrokeStep = currentData.strokes[activeTipIndex];

  return (
    <div className="w-full max-w-5xl px-2 sm:px-4 pb-10" data-testid="stroke-coach-view">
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

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#131417] border border-[#2A2B31]">
            <button
              type="button"
              onClick={() => {
                setMode('animate');
                resetTraceState();
              }}
              aria-pressed={mode === 'animate'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                mode === 'animate'
                  ? 'bg-[#212438] text-[#E2DFD8]'
                  : 'text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Watch Strokes</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopAnimation();
                setMode('trace');
                resetTraceState();
              }}
              aria-pressed={mode === 'trace'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                mode === 'trace'
                  ? 'bg-[#2B1620] text-[#FF6B91]'
                  : 'text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Guided Trace Coach</span>
            </button>
          </div>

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
      </div>

      {/* Title */}
      <div className="mb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
          Stroke-Order Animator &amp; Tracing Coach
        </h1>
        <p className="text-sm text-[#9A948F] mt-1">
          Watch authentic Japanese calligraphy strokes drawn live, inspect each stroke step-by-step, then trace in order.
        </p>
      </div>

      {/* Two-Zone Educational Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left/Main Interactive Calligraphy Stage */}
        <section
          aria-label="Stroke order stage"
          className="lg:col-span-7 bg-[#131417] border border-[#2A2B31] rounded-2xl p-5 flex flex-col items-center"
        >
          {/* Character Meta Header */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="font-jp text-3xl font-extrabold text-[#E2DFD8]">
                {currentData.char}
              </span>
              <div className="text-xs text-[#9A948F]">
                <div className="font-bold text-[#E2DFD8] text-sm">
                  {currentData.meaning
                    ? `${currentData.meaning} · ${currentData.reading}`
                    : currentData.reading}
                </div>
                <div className="font-mono tabular-nums">
                  {totalStrokes} {totalStrokes === 1 ? 'stroke' : 'strokes'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setShowGhost((g) => !g)}
                aria-pressed={showGhost}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                  showGhost
                    ? 'bg-[#1D2028] border-[#4A4D58] text-[#E2DFD8]'
                    : 'bg-[#131417] border-[#2A2B31] text-[#9A948F]'
                }`}
              >
                Ghost
              </button>
              <button
                type="button"
                onClick={() => setShowNumbers((n) => !n)}
                aria-pressed={showNumbers}
                data-testid="toggle-stroke-numbers-btn"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                  showNumbers
                    ? 'bg-[#1D2028] border-[#4A4D58] text-[#E2DFD8]'
                    : 'bg-[#131417] border-[#2A2B31] text-[#9A948F]'
                }`}
                title="Optionally show stroke start numbers"
              >
                <Hash className="w-3 h-3" />
                <span>Numbers</span>
              </button>
              <button
                type="button"
                onClick={() => speakJapanese(currentData.char)}
                aria-label={`Pronounce ${currentData.char}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#212438] border border-[#6482FF]/60 text-xs font-bold text-[#E2DFD8] hover:bg-[#2B304D] transition-colors whitespace-nowrap"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" />
                <span>Speak</span>
              </button>
            </div>
          </div>

          {/* Square Calligraphy Stage */}
          <div
            data-testid="stroke-coach-stage"
            data-mode={mode}
            data-animating={isPlaying ? 'true' : 'false'}
            data-trace-step={traceStep}
            className="relative w-full max-w-[340px] aspect-square rounded-2xl bg-[#191B20] border border-[#2E3038] overflow-hidden select-none"
          >
            {/* Vector Grid + Authentic Calligraphic Stroke Paths (0..109 KanjiVG viewBox) */}
            <svg
              viewBox={`0 0 ${STROKE_VIEWBOX} ${STROKE_VIEWBOX}`}
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
              aria-hidden="true"
            >
              <defs>
                <marker
                  id="stroke-arrow-active"
                  viewBox="0 0 10 10"
                  refX="6.5"
                  refY="5"
                  markerUnits="userSpaceOnUse"
                  markerWidth="6.8"
                  markerHeight="6.8"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.4 L 8.5 5 L 0 8.6 z" fill="#FF3366" />
                </marker>
                <marker
                  id="stroke-arrow-done"
                  viewBox="0 0 10 10"
                  refX="6.5"
                  refY="5"
                  markerUnits="userSpaceOnUse"
                  markerWidth="5.4"
                  markerHeight="5.4"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.4 L 8.5 5 L 0 8.6 z" fill="#6482FF" />
                </marker>
              </defs>

              {/* 4-quadrant calligraphy alignment crosshairs */}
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

              {/* Authentic calligraphic ghost skeleton (controlled cleanly by Ghost toggle) */}
              {showGhost &&
                currentData.strokes.map((st, idx) => (
                  <path
                    key={`bg-${idx}`}
                    d={st.d}
                    fill="none"
                    stroke="rgba(226,223,216,0.2)"
                    strokeWidth="4.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}

              {/* Mode: Watch Strokes — draws each real calligraphic stroke smoothly */}
              {mode === 'animate' &&
                currentData.strokes.map((st, idx) => {
                  const isCompleted = idx < animStrokeIndex;
                  const isCurrent = idx === animStrokeIndex;
                  if (!isCompleted && !isCurrent) return null;

                  const dashOffset = isCurrent ? Math.max(0, 100 - animProgress * 100) : 0;

                  return (
                    <path
                      key={`anim-${idx}`}
                      d={st.d}
                      pathLength={100}
                      fill="none"
                      stroke={isCurrent ? '#FF3366' : '#6482FF'}
                      strokeWidth={isCurrent ? '5.8' : '4.8'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="100"
                      strokeDashoffset={dashOffset}
                      markerEnd={
                        isCurrent && animProgress > 0.85
                          ? 'url(#stroke-arrow-active)'
                          : isCompleted
                            ? 'url(#stroke-arrow-done)'
                            : undefined
                      }
                    />
                  );
                })}

              {/* Mode: Guided Trace Coach — highlights ONLY the active stroke's true path */}
              {mode === 'trace' &&
                currentData.strokes.map((st, idx) => {
                  const isTarget = idx === traceStep;
                  if (!isTarget) return null;
                  return (
                    <path
                      key={`guide-${idx}`}
                      d={st.d}
                      fill="none"
                      stroke="#FF3366"
                      strokeOpacity="0.72"
                      strokeWidth="3.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="3.8 3.8"
                      markerEnd="url(#stroke-arrow-active)"
                    />
                  );
                })}

              {/* Active Stroke Start Pulse Dot (keeps focus strictly on where the current stroke starts) */}
              {activeStrokeStep && (mode === 'animate' || traceStep < totalStrokes) && (
                <g data-testid="active-stroke-start-dot">
                  <circle
                    cx={activeStrokeStep.startRaw.x}
                    cy={activeStrokeStep.startRaw.y}
                    r="5.6"
                    fill="rgba(255,51,102,0.2)"
                    stroke="#FF3366"
                    strokeWidth="1"
                  />
                  <circle
                    cx={activeStrokeStep.startRaw.x}
                    cy={activeStrokeStep.startRaw.y}
                    r="2.6"
                    fill="#FF3366"
                  />
                </g>
              )}

              {/* Optional Numbered Markers (OFF by default so real strokes shine cleanly) */}
              {showNumbers &&
                currentData.strokes.map((st, idx) => {
                  const activeIdx = mode === 'animate' ? animStrokeIndex : traceStep;
                  const isActive = idx === activeIdx;
                  const isDone = idx < activeIdx;
                  return (
                    <g key={`num-${idx}`}>
                      <circle
                        cx={st.startRaw.x}
                        cy={st.startRaw.y}
                        r={isActive ? '4.4' : '3.4'}
                        fill={isActive ? '#FF3366' : isDone ? '#009966' : '#2A2B31'}
                        stroke="#131417"
                        strokeWidth="0.8"
                      />
                      <text
                        x={st.startRaw.x}
                        y={st.startRaw.y + 1.3}
                        textAnchor="middle"
                        fontSize={isActive ? '4.1' : '3.5'}
                        fontWeight="700"
                        fill="#FFFFFF"
                      >
                        {idx + 1}
                      </text>
                    </g>
                  );
                })}
            </svg>

            {/* Interactive Trace Canvas */}
            <canvas
              ref={canvasRef}
              data-testid="stroke-coach-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`absolute inset-0 w-full h-full touch-none z-20 ${
                mode === 'trace' ? 'cursor-crosshair' : 'pointer-events-none'
              }`}
            />
          </div>

          {/* Visual Step-by-Step Stroke Strip — shows each ACTUAL stroke added at each step */}
          <div className="w-full mt-4" data-testid="stroke-step-strip">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#9A948F] mb-2">
              <span>Step-by-Step Strokes</span>
              <span className="font-normal normal-case tracking-normal">
                Tap any stroke to replay
              </span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {currentData.strokes.map((st, stepIdx) => {
                const isSelectedStep =
                  mode === 'animate' ? animStrokeIndex === stepIdx : traceStep === stepIdx;
                return (
                  <button
                    key={stepIdx}
                    type="button"
                    onClick={() => startPlaybackFrom(stepIdx)}
                    data-testid={`stroke-step-card-${stepIdx + 1}`}
                    aria-label={`Play from stroke ${stepIdx + 1}`}
                    className={`shrink-0 w-14 h-14 rounded-xl border p-1 relative transition-all ${
                      isSelectedStep
                        ? 'bg-[#2B1620] border-[#FF3366] ring-1 ring-[#FF3366]/50'
                        : 'bg-[#191B20] border-[#2A2B31] hover:border-[#6482FF]'
                    }`}
                  >
                    <svg
                      viewBox={`0 0 ${STROKE_VIEWBOX} ${STROKE_VIEWBOX}`}
                      className="w-full h-full"
                      aria-hidden="true"
                    >
                      {/* Ghost remaining strokes */}
                      {currentData.strokes.map((ghostSt, gIdx) =>
                        gIdx > stepIdx ? (
                          <path
                            key={`g-${gIdx}`}
                            d={ghostSt.d}
                            fill="none"
                            stroke="rgba(226,223,216,0.12)"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ) : null
                      )}
                      {/* Prior completed strokes */}
                      {currentData.strokes.slice(0, stepIdx).map((prevSt, pIdx) => (
                        <path
                          key={`p-${pIdx}`}
                          d={prevSt.d}
                          fill="none"
                          stroke="#6482FF"
                          strokeOpacity="0.65"
                          strokeWidth="6.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}
                      {/* This step's ACTUAL highlighted stroke */}
                      <path
                        d={st.d}
                        fill="none"
                        stroke="#FF3366"
                        strokeWidth="8.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx={st.startRaw.x} cy={st.startRaw.y} r="5.5" fill="#FF3366" />
                    </svg>
                    <span className="absolute bottom-0.5 right-1 text-[9px] font-mono font-bold text-[#9A948F]">
                      {stepIdx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contextual Coaching Tip or Trace Feedback */}
          <div className="w-full mt-3.5 rounded-xl bg-[#1A1C22] border border-[#2A2B31] p-3.5 text-sm">
            {mode === 'animate' ? (
              <div>
                <span className="text-xs font-mono font-bold text-[#FF6B91]">
                  Stroke {activeTipIndex + 1} of {totalStrokes}
                </span>
                <p className="text-xs sm:text-sm text-[#E2DFD8] mt-0.5">
                  {activeStrokeStep?.tip}
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-2.5">
                {traceFeedback.type === 'done' || traceFeedback.type === 'pass' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#2CE09B] shrink-0 mt-0.5" />
                ) : (
                  <PenTool className="w-4 h-4 text-[#FF6B91] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p
                    className={`text-xs sm:text-sm font-semibold ${
                      traceFeedback.type === 'done' || traceFeedback.type === 'pass'
                        ? 'text-[#2CE09B]'
                        : traceFeedback.type === 'retry'
                          ? 'text-[#E6B84C]'
                          : 'text-[#E2DFD8]'
                    }`}
                  >
                    {traceFeedback.message}
                  </p>
                  {traceStep < totalStrokes && activeStrokeStep && (
                    <p className="text-xs text-[#9A948F] mt-0.5">
                      Tip #{traceStep + 1}: {activeStrokeStep.tip}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Stage Controls */}
          <div className="w-full mt-4 flex flex-wrap items-center justify-between gap-2">
            {mode === 'animate' ? (
              <>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    data-testid="stroke-play-btn"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF3366] hover:bg-[#FF4D79] text-white font-bold text-xs sm:text-sm transition-colors whitespace-nowrap"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{isPlaying ? 'Pause' : 'Play Strokes'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label="Previous stroke"
                    className="p-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    aria-label="Next stroke"
                    className="p-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopAnimation();
                      setAnimStrokeIndex(0);
                      setAnimProgress(1);
                    }}
                    aria-label="Reset animation"
                    className="p-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  {([0.7, 1.0, 1.4] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setAnimSpeed(sp)}
                      aria-pressed={animSpeed === sp}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-bold transition-colors ${
                        animSpeed === sp
                          ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                          : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                      }`}
                    >
                      {sp}×
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="w-full flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-[#9A948F] tabular-nums">
                  Progress: {Math.min(traceStep, totalStrokes)} / {totalStrokes} strokes
                </span>
                <button
                  type="button"
                  onClick={resetTraceState}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs font-bold text-[#E2DFD8] hover:border-[#FF3366] transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear &amp; Retry</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Right Zone: Full Character Selector Deck */}
        <aside className="lg:col-span-5 bg-[#131417] border border-[#2A2B31] rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center gap-1.5">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectCategory(tab.id)}
                  aria-pressed={active}
                  className={`flex-1 py-2 px-2 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                      : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#9A948F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter by character, reading, or meaning..."
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#1A1C22] border border-[#2A2B31] text-xs text-[#E2DFD8] placeholder-[#9A948F] focus:outline-none focus:border-[#6482FF]"
            />
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 gap-2 max-h-[420px] overflow-y-auto pr-1">
            {categoryChars.map((item) => {
              const active = item.char === currentData.char;
              const traced = tracedChars.includes(item.char);
              return (
                <button
                  key={item.char}
                  type="button"
                  onClick={() => selectCharacter(item)}
                  className={`rounded-xl p-2 border text-center transition-colors relative ${
                    active
                      ? 'bg-[#2B1620] border-[#FF3366] text-[#E2DFD8]'
                      : 'bg-[#1A1C22] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF]'
                  }`}
                >
                  <div className="font-jp text-2xl font-bold leading-none">{item.char}</div>
                  <div className="text-[10px] font-mono text-[#9A948F] mt-1 truncate">
                    {item.meaning ? item.meaning.split(' / ')[0] : item.reading}
                  </div>
                  {traced && (
                    <span
                      aria-label="Traced"
                      className="absolute top-1 right-1 text-[10px] font-bold text-[#2CE09B]"
                    >
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#2A2B31] text-xs text-[#9A948F] space-y-1.5">
            <p className="font-bold text-[#E2DFD8]">3 Golden Stroke-Order Rules</p>
            <p>1. Top to bottom, left to right.</p>
            <p>2. Horizontal strokes usually come before vertical strokes.</p>
            <p>3. Always close the bottom edge of a box (like 日 or 口) last.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
