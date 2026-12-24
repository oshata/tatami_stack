import React, {
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useState,
  useCallback,
  useMemo,
} from 'react';
import { BrushColor, BrushSize, FlashcardItem } from '../types';
import { KANJIVG_VIEWBOX } from '../data/kanjivgStrokes';
import { getAuthenticStrokesForGlyph } from '../utils/strokeVectors';

interface NormalizedPoint {
  x: number;
  y: number;
}

interface DrawnStroke {
  points: NormalizedPoint[];
  color: BrushColor;
  size: BrushSize;
}

interface CharacterCanvasProps {
  character: FlashcardItem;
  showStrokeOrder?: boolean;
  showGrid?: boolean;
  brushSize?: BrushSize;
  brushColor?: BrushColor;
  onStrokeCountChange?: (count: number) => void;
  onAnimatingChange?: (animating: boolean) => void;
}

export interface CharacterCanvasHandle {
  clear: () => void;
  undo: () => void;
  playAnimation: () => void;
  stopAnimation: () => void;
}

const BRUSH_WIDTH_RATIO: Record<BrushSize, number> = {
  fine: 0.018,
  medium: 0.032,
  bold: 0.052,
};

const STROKE_ANIM_MS = 740;
const STROKE_PAUSE_MS = 140;

const CharacterCanvas = forwardRef<CharacterCanvasHandle, CharacterCanvasProps>(
  (
    {
      character,
      showStrokeOrder = true,
      showGrid = true,
      brushSize = 'medium' as BrushSize,
      brushColor = '#FF3366' as BrushColor,
      onStrokeCountChange,
      onAnimatingChange,
    },
    ref
  ) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const isDrawing = useRef(false);
    const strokesRef = useRef<DrawnStroke[]>([]);
    const activeStrokeRef = useRef<DrawnStroke | null>(null);
    const rafRef = useRef<number | null>(null);
    const animStartRef = useRef<number | null>(null);

    const [strokeCount, setStrokeCount] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);
    const [activeAnimStep, setActiveAnimStep] = useState(0);
    const [activeStrokeProgress, setActiveStrokeProgress] = useState(0); // 0..1

    const glyph = character.char || character.word || '';
    const authenticStrokes = useMemo(() => getAuthenticStrokesForGlyph(glyph), [glyph]);

    const notifyStrokeCount = useCallback(
      (count: number) => {
        setStrokeCount(count);
        onStrokeCountChange?.(count);
      },
      [onStrokeCountChange]
    );

    const stopAnimation = useCallback(() => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      animStartRef.current = null;
      setIsAnimating(false);
      setActiveAnimStep(0);
      setActiveStrokeProgress(0);
      onAnimatingChange?.(false);
    }, [onAnimatingChange]);

    const playAnimation = useCallback(() => {
      if (authenticStrokes.length === 0) return;

      if (isAnimating) {
        stopAnimation();
        return;
      }

      setIsAnimating(true);
      setActiveAnimStep(0);
      setActiveStrokeProgress(0);
      animStartRef.current = null;
      onAnimatingChange?.(true);

      const perStrokeTotal = STROKE_ANIM_MS + STROKE_PAUSE_MS;
      const totalDuration = authenticStrokes.length * perStrokeTotal + 350;
      let lastCommit = 0;

      const tick = (now: number) => {
        if (animStartRef.current === null) {
          animStartRef.current = now;
          lastCommit = now;
        }
        const elapsed = now - animStartRef.current;

        if (elapsed >= totalDuration) {
          stopAnimation();
          return;
        }

        if (now - lastCommit >= 32) {
          lastCommit = now;
          const stepIdx = Math.min(
            authenticStrokes.length - 1,
            Math.floor(elapsed / perStrokeTotal)
          );
          const inStrokeElapsed = elapsed - stepIdx * perStrokeTotal;
          const progress = Math.min(1, Math.max(0, inStrokeElapsed / STROKE_ANIM_MS));
          setActiveAnimStep(stepIdx);
          setActiveStrokeProgress(progress);
        }

        rafRef.current = window.requestAnimationFrame(tick);
      };

      rafRef.current = window.requestAnimationFrame(tick);
    }, [authenticStrokes.length, isAnimating, onAnimatingChange, stopAnimation]);

    const redraw = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (const stroke of strokesRef.current) {
        if (stroke.points.length === 0) continue;
        ctx.strokeStyle = stroke.color;
        const ratio = BRUSH_WIDTH_RATIO[stroke.size] ?? BRUSH_WIDTH_RATIO.medium;
        ctx.lineWidth = Math.max(3, Math.min(18, width * ratio));

        ctx.beginPath();
        const first = stroke.points[0];
        ctx.moveTo(first.x * width, first.y * height);

        if (stroke.points.length === 1) {
          ctx.lineTo(first.x * width + 0.1, first.y * height + 0.1);
        } else {
          for (let i = 1; i < stroke.points.length; i++) {
            const pt = stroke.points[i];
            ctx.lineTo(pt.x * width, pt.y * height);
          }
        }
        ctx.stroke();
      }
      ctx.restore();
    }, []);

    const clear = useCallback(() => {
      strokesRef.current = [];
      activeStrokeRef.current = null;
      isDrawing.current = false;
      notifyStrokeCount(0);
      redraw();
    }, [notifyStrokeCount, redraw]);

    const undo = useCallback(() => {
      if (strokesRef.current.length === 0) return;
      strokesRef.current = strokesRef.current.slice(0, -1);
      notifyStrokeCount(strokesRef.current.length);
      redraw();
    }, [notifyStrokeCount, redraw]);

    useImperativeHandle(
      ref,
      () => ({
        clear,
        undo,
        playAnimation,
        stopAnimation,
      }),
      [clear, undo, playAnimation, stopAnimation]
    );

    useEffect(() => {
      stopAnimation();
      clear();
      return () => stopAnimation();
    }, [character.char, character.word, character.id, clear, stopAnimation]);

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
        redraw();
      };

      resize();
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }, [redraw]);

    const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): NormalizedPoint | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
      };
    };

    const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const pt = getNormalizedPoint(e);
      if (!pt) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      isDrawing.current = true;
      const newStroke: DrawnStroke = {
        points: [pt],
        color: brushColor,
        size: brushSize,
      };
      activeStrokeRef.current = newStroke;
      strokesRef.current.push(newStroke);
      notifyStrokeCount(strokesRef.current.length);
      redraw();
    };

    const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDrawing.current || !activeStrokeRef.current) return;
      const pt = getNormalizedPoint(e);
      if (!pt) return;
      activeStrokeRef.current.points.push(pt);
      redraw();
    };

    const stopDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDrawing.current) return;
      isDrawing.current = false;
      activeStrokeRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    };

    const isMultiChar = glyph.length > 1;
    const baseStrokeWidth = isMultiChar ? 5.6 : 4.2;

    return (
      <div className="relative w-full h-full">
        {/* Calligraphy 4-quadrant guide grid */}
        {showGrid && (
          <svg
            aria-hidden="true"
            data-testid="calligraphy-grid"
            className="absolute inset-0 w-full h-full pointer-events-none z-0"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <rect
              x="1"
              y="1"
              width="98"
              height="98"
              rx="6"
              fill="none"
              stroke="rgba(226, 223, 216, 0.14)"
              strokeWidth="0.7"
            />
            <line
              x1="50"
              y1="2"
              x2="50"
              y2="98"
              stroke="rgba(226, 223, 216, 0.14)"
              strokeWidth="0.6"
              strokeDasharray="2.5 2.5"
            />
            <line
              x1="2"
              y1="50"
              x2="98"
              y2="50"
              stroke="rgba(226, 223, 216, 0.14)"
              strokeWidth="0.6"
              strokeDasharray="2.5 2.5"
            />
            <line
              x1="4"
              y1="4"
              x2="96"
              y2="96"
              stroke="rgba(226, 223, 216, 0.05)"
              strokeWidth="0.5"
              strokeDasharray="2 3"
            />
            <line
              x1="96"
              y1="4"
              x2="4"
              y2="96"
              stroke="rgba(226, 223, 216, 0.05)"
              strokeWidth="0.5"
              strokeDasharray="2 3"
            />
          </svg>
        )}

        {/* Authentic Calligraphic Stroke Guide & Real Stroke Animation Layer */}
        {(showStrokeOrder || isAnimating) && authenticStrokes.length > 0 && (
          <svg
            aria-hidden="true"
            data-testid={isAnimating ? 'stroke-animation-layer' : 'stroke-guide-layer'}
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            viewBox={`0 0 ${KANJIVG_VIEWBOX} ${KANJIVG_VIEWBOX}`}
          >
            <defs>
              <marker
                id="fc-stroke-arrow-guide"
                viewBox="0 0 10 10"
                refX="6.5"
                refY="5"
                markerUnits="userSpaceOnUse"
                markerWidth="5.8"
                markerHeight="5.8"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.4 L 8.5 5 L 0 8.6 z" fill="rgba(255, 51, 102, 0.78)" />
              </marker>
              <marker
                id="fc-stroke-arrow-active"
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
            </defs>

            {/* Static stroke guide mode: crisp authentic skeleton + real directional stroke paths */}
            {!isAnimating &&
              authenticStrokes.map((st, idx) => (
                <g key={`guide-skel-${idx}`} transform={st.transform}>
                  <path
                    d={st.d}
                    fill="none"
                    stroke="rgba(226, 223, 216, 0.2)"
                    strokeWidth={baseStrokeWidth + 1.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              ))}

            {!isAnimating &&
              authenticStrokes.map((st, idx) => (
                <g key={`guide-${idx}`} transform={st.transform}>
                  <path
                    d={st.d}
                    fill="none"
                    stroke="rgba(255, 51, 102, 0.56)"
                    strokeWidth={Math.max(2.6, baseStrokeWidth - 0.8)}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    markerEnd="url(#fc-stroke-arrow-guide)"
                  />
                </g>
              ))}

            {/* Clean start dots at each stroke entry point (no number clutter) */}
            {!isAnimating &&
              authenticStrokes.map((st, idx) => (
                <circle
                  key={`dot-${idx}`}
                  cx={st.startRaw.x}
                  cy={st.startRaw.y}
                  r={isMultiChar ? 1.7 : 2.0}
                  fill="#FF3366"
                  fillOpacity="0.92"
                  stroke="#131417"
                  strokeWidth="0.6"
                />
              ))}

            {/* Animated Real Stroke Playback: draws each true stroke path sequentially */}
            {isAnimating && (
              <>
                {/* Faint full skeleton so the learner sees context */}
                {authenticStrokes.map((st, idx) => (
                  <g key={`skel-${idx}`} transform={st.transform}>
                    <path
                      d={st.d}
                      fill="none"
                      stroke="rgba(226, 223, 216, 0.16)"
                      strokeWidth={baseStrokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                ))}

                {/* Completed strokes + active stroke drawing itself smoothly */}
                {authenticStrokes.map((st, idx) => {
                  const isDone = idx < activeAnimStep;
                  const isCurrent = idx === activeAnimStep;
                  if (!isDone && !isCurrent) return null;

                  const dashOffset = isCurrent
                    ? Math.max(0, 100 - activeStrokeProgress * 100)
                    : 0;

                  return (
                    <g key={`anim-${idx}`} transform={st.transform}>
                      <path
                        d={st.d}
                        pathLength={100}
                        fill="none"
                        stroke={isCurrent ? '#FF3366' : '#6482FF'}
                        strokeWidth={isCurrent ? baseStrokeWidth + 1.4 : baseStrokeWidth + 0.4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="100"
                        strokeDashoffset={dashOffset}
                        markerEnd={
                          isCurrent && activeStrokeProgress > 0.85
                            ? 'url(#fc-stroke-arrow-active)'
                            : undefined
                        }
                      />
                    </g>
                  );
                })}

                {/* Glowing start ring ONLY on the currently drawing stroke */}
                {authenticStrokes[activeAnimStep] && (
                  <g>
                    <circle
                      cx={authenticStrokes[activeAnimStep].startRaw.x}
                      cy={authenticStrokes[activeAnimStep].startRaw.y}
                      r={isMultiChar ? 4.2 : 5.2}
                      fill="rgba(255, 51, 102, 0.22)"
                      stroke="#FF3366"
                      strokeWidth="1"
                    />
                    <circle
                      cx={authenticStrokes[activeAnimStep].startRaw.x}
                      cy={authenticStrokes[activeAnimStep].startRaw.y}
                      r={isMultiChar ? 2.4 : 2.9}
                      fill="#FF3366"
                    />
                  </g>
                )}
              </>
            )}
          </svg>
        )}

        <canvas
          ref={canvasRef}
          data-testid="character-canvas"
          data-strokes={strokeCount}
          data-animating={isAnimating ? 'true' : 'false'}
          data-authentic-stroke-count={authenticStrokes.length}
          onPointerDown={startDrawing}
          onPointerMove={draw}
          onPointerUp={stopDrawing}
          onPointerCancel={stopDrawing}
          className="absolute inset-0 w-full h-full touch-none cursor-crosshair z-20"
        />
      </div>
    );
  }
);

CharacterCanvas.displayName = 'CharacterCanvas';

export default CharacterCanvas;
