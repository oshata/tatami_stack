import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  BrushColor,
  BrushSize,
  FlashcardItem,
  MasteryStatus,
  StudyPreferences,
} from '../types';
import CharacterCanvas, { CharacterCanvasHandle } from './CharacterCanvas';
import {
  Trash2,
  Eye,
  EyeOff,
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  Undo2,
  Grid2X2,
  Brain,
  Volume2,
  Check,
  RotateCcw,
  Star,
  Play,
  Square,
  Paintbrush,
  StickyNote,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getSpeechTextForItem, speakJapanese, stopSpeech } from '../utils/speech';
import { getKanjiExamples } from '../data/kanjiExamples';
import { getAuthenticStrokesForGlyph } from '../utils/strokeVectors';

interface FlashcardProps {
  item: FlashcardItem;
  phaseLabel?: string;
  onNext: () => void;
  onBack: () => void;
  onRate: (status: 'learning' | 'mastered') => void;
  masteryStatus: MasteryStatus;
  srsIntervalDays?: number;
  isStarred: boolean;
  onToggleStar: () => void;
  customNote?: string;
  onSaveNote?: (note: string) => void;
  preferences: StudyPreferences;
  onUpdatePreferences: (patch: Partial<StudyPreferences>) => void;
  isKanji?: boolean;
  isFirst?: boolean;
  requeuedNotice?: boolean;
}

const BRUSH_SIZES: { id: BrushSize; label: string }[] = [
  { id: 'fine', label: 'Fine' },
  { id: 'medium', label: 'Medium' },
  { id: 'bold', label: 'Bold' },
];

const BRUSH_COLORS: { hex: BrushColor; label: string }[] = [
  { hex: '#FF3366', label: 'Crimson ink' },
  { hex: '#E2DFD8', label: 'Chalk ink' },
  { hex: '#6482FF', label: 'Indigo ink' },
  { hex: '#E6B84C', label: 'Gold ink' },
];

const Flashcard: React.FC<FlashcardProps> = ({
  item,
  phaseLabel,
  onNext,
  onBack,
  onRate,
  masteryStatus,
  srsIntervalDays,
  isStarred,
  onToggleStar,
  customNote = '',
  onSaveNote,
  preferences,
  onUpdatePreferences,
  isKanji = false,
  isFirst = false,
  requeuedNotice = false,
}) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [noteDraft, setNoteDraft] = useState(customNote);
  const [showBrushBar, setShowBrushBar] = useState(false);
  const [drawnStrokeCount, setDrawnStrokeCount] = useState(0);
  const [isAnimatingStrokes, setIsAnimatingStrokes] = useState(false);
  const canvasRef = useRef<CharacterCanvasHandle>(null);

  const handleSpeak = useCallback(() => {
    const text = getSpeechTextForItem(item, isKanji);
    if (text) {
      speakJapanese(text);
    }
  }, [item, isKanji]);

  const handleReveal = useCallback(() => {
    setIsRevealed(true);
    if (preferences.autoPlayAudio) {
      const text = getSpeechTextForItem(item, isKanji);
      if (text) speakJapanese(text);
    }
  }, [preferences.autoPlayAudio, item, isKanji]);

  useEffect(() => {
    setIsRevealed(false);
    setShowHint(false);
    setShowNoteEditor(false);
    setNoteDraft(customNote);
    setDrawnStrokeCount(0);
    setIsAnimatingStrokes(false);
    canvasRef.current?.clear();
    return () => stopSpeech();
  }, [item.char, item.word, item.question, item.id, customNote]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault();
          onNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (!isFirst) onBack();
          break;
        case 'ArrowUp':
        case ' ':
          e.preventDefault();
          if (!isRevealed) handleReveal();
          break;
        case 'ArrowDown':
          e.preventDefault();
          setShowHint((prev) => !prev);
          break;
        case '1':
          if (isRevealed) {
            e.preventDefault();
            onRate('learning');
          }
          break;
        case '2':
          if (isRevealed) {
            e.preventDefault();
            onRate('mastered');
          }
          break;
        case 's':
        case 'S':
        case 'r':
        case 'R':
          e.preventDefault();
          handleSpeak();
          break;
        case 'n':
        case 'N':
          if (onSaveNote) {
            e.preventDefault();
            setShowNoteEditor((prev) => !prev);
            setShowHint(false);
          }
          break;
        case 'z':
        case 'Z':
          if (e.metaKey || e.ctrlKey) {
            e.preventDefault();
            canvasRef.current?.undo();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNext, onBack, onRate, handleReveal, handleSpeak, isFirst, isRevealed, onSaveNote]);

  const isGrammar = item.type === 'grammar';
  const hideGuideForMemory = preferences.memoryMode && !isRevealed;
  const displayGlyph = item.char || item.word || '';
  const authenticStrokeCount = getAuthenticStrokesForGlyph(displayGlyph).length;
  const strokeCount = authenticStrokeCount || item.strokeCount || item.strokeOrder?.length || 0;
  const isMultiChar = displayGlyph.length > 1;
  const examples = isKanji ? getKanjiExamples(item.char) : [];

  return (
    <div className="flex flex-col w-full bg-[#131417] rounded-3xl overflow-hidden border border-[#2A2B31] shadow-xl">
      {/* Top Meta Strip */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2 text-xs text-[#9A948F]">
        <div className="flex items-center gap-2 min-w-0">
          {phaseLabel && (
            <>
              <span className="font-semibold text-[#6482FF]">{phaseLabel}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          {masteryStatus === 'mastered' && (
            <span className="inline-flex items-center gap-1 font-semibold text-[#00B87A]">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Mastered
              {srsIntervalDays && srsIntervalDays > 0 ? (
                <span className="text-[#9A948F] font-mono font-normal ml-1 tabular-nums">
                  · {srsIntervalDays}d
                </span>
              ) : null}
            </span>
          )}
          {masteryStatus === 'learning' && (
            <span className="inline-flex items-center gap-1 font-semibold text-[#D4A336]">
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Still learning
            </span>
          )}
          {masteryStatus === 'unseen' && (
            <span className="font-medium text-[#9A948F]">New card</span>
          )}
          {requeuedNotice && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#D4A336] font-medium">Queued ahead</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {strokeCount > 0 && (
            <span className="font-mono tabular-nums text-[11px]">
              {strokeCount} {strokeCount === 1 ? 'stroke' : 'strokes'}
            </span>
          )}
          <button
            type="button"
            onClick={onToggleStar}
            aria-pressed={isStarred}
            aria-label={isStarred ? 'Remove from starred deck' : 'Add to starred deck'}
            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors ${
              isStarred
                ? 'bg-[#2A2211] border-[#E6B84C]/70 text-[#E6B84C]'
                : 'border-[#2A2B31] text-[#9A948F] hover:text-[#E6B84C] hover:border-[#8C6D23]'
            }`}
            title={isStarred ? 'Unstar character' : 'Star character for review'}
          >
            <Star size={15} className={isStarred ? 'fill-current' : ''} />
          </button>
        </div>
      </div>

      {/* Interactive Drawing Stage */}
      <div className="relative px-5 pb-4 flex flex-col items-center justify-center border-b border-[#2A2B31]">
        {/* Memory Mode Prompt Cue */}
        <div className="h-7 flex items-center justify-center mb-1">
          {hideGuideForMemory ? (
            <div className="flex items-center gap-2 text-sm text-[#E2DFD8]" data-testid="memory-prompt">
              <span className="text-[#9A948F] text-xs font-medium">Write:</span>
              <span className="font-bold text-[#FF3366]">
                {isKanji && item.meaning ? item.meaning : item.romaji}
              </span>
              {isKanji && item.romaji && (
                <span className="text-xs text-[#9A948F] font-mono">({item.romaji})</span>
              )}
            </div>
          ) : preferences.memoryMode && isRevealed ? (
            <span className="text-xs font-medium text-[#00B87A]">
              Guide revealed — compare your strokes
            </span>
          ) : (
            <span className="text-xs text-[#9A948F]/70">Trace or write inside the square</span>
          )}
        </div>

        {!isGrammar && (
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            <div
              className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-200 ${
                hideGuideForMemory ||
                (authenticStrokeCount > 0 && (preferences.showStrokeOrder || isAnimatingStrokes))
                  ? 'opacity-0'
                  : 'opacity-100'
              }`}
              data-testid="ghost-guide"
              data-hidden={hideGuideForMemory ? 'true' : 'false'}
            >
              <span
                className={`font-jp font-medium text-[#E2DFD8] select-none leading-none whitespace-nowrap opacity-20 ${
                  isMultiChar
                    ? 'text-[6.25rem] sm:text-[7.25rem] tracking-tighter'
                    : 'text-[10.5rem] sm:text-[11.5rem]'
                }`}
              >
                {displayGlyph}
              </span>
            </div>

            <div className="absolute inset-0 z-10">
              <CharacterCanvas
                ref={canvasRef}
                character={item}
                showStrokeOrder={preferences.showStrokeOrder && !hideGuideForMemory}
                showGrid={preferences.showGrid}
                brushSize={preferences.brushSize}
                brushColor={preferences.brushColor}
                onStrokeCountChange={setDrawnStrokeCount}
                onAnimatingChange={setIsAnimatingStrokes}
              />
            </div>
          </div>
        )}

        {/* Canvas Utility Bar */}
        {!isGrammar && (
          <div className="w-full mt-4 pt-3 border-t border-[#2A2B31]/70 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePreferences({ showStrokeOrder: !preferences.showStrokeOrder })
                  }
                  aria-pressed={preferences.showStrokeOrder}
                  aria-label={
                    preferences.showStrokeOrder ? 'Hide stroke paths' : 'Show stroke paths'
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    preferences.showStrokeOrder
                      ? 'bg-[#22242A] border-[#6482FF]/60 text-[#E2DFD8]'
                      : 'bg-transparent border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  {preferences.showStrokeOrder ? <Eye size={14} /> : <EyeOff size={14} />}
                  <span>Strokes</span>
                </button>

                <button
                  type="button"
                  onClick={() => onUpdatePreferences({ memoryMode: !preferences.memoryMode })}
                  aria-pressed={preferences.memoryMode}
                  aria-label="Toggle memory mode"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    preferences.memoryMode
                      ? 'bg-[#2B1620] border-[#FF3366]/70 text-[#FF6B91]'
                      : 'bg-transparent border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  <Brain size={14} />
                  <span>Memory</span>
                </button>

                <button
                  type="button"
                  onClick={() => onUpdatePreferences({ showGrid: !preferences.showGrid })}
                  aria-pressed={preferences.showGrid}
                  aria-label="Toggle calligraphy grid"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    preferences.showGrid
                      ? 'bg-[#22242A] border-[#6482FF]/60 text-[#E2DFD8]'
                      : 'bg-transparent border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  <Grid2X2 size={14} />
                  <span>Grid</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowBrushBar((prev) => !prev)}
                  aria-expanded={showBrushBar}
                  aria-label="Brush options"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    showBrushBar
                      ? 'bg-[#22242A] border-[#6482FF]/60 text-[#E2DFD8]'
                      : 'bg-transparent border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  <Paintbrush size={14} style={{ color: preferences.brushColor }} />
                  <span>Brush</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {strokeCount > 0 && (
                  <button
                    type="button"
                    onClick={() => canvasRef.current?.playAnimation()}
                    disabled={hideGuideForMemory}
                    aria-label={isAnimatingStrokes ? 'Stop stroke animation' : 'Play stroke animation'}
                    className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-colors ${
                      hideGuideForMemory
                        ? 'border-[#2A2B31]/60 text-[#4A4947] cursor-not-allowed'
                        : isAnimatingStrokes
                          ? 'bg-[#2B1620] border-[#FF3366] text-[#FF6B91]'
                          : 'border-[#2A2B31] text-[#E2DFD8] hover:bg-[#22242A] hover:border-[#6482FF]'
                    }`}
                    title={isAnimatingStrokes ? 'Stop animation' : 'Play stroke order'}
                  >
                    {isAnimatingStrokes ? <Square size={14} /> : <Play size={15} />}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSpeak}
                  aria-label="Play Japanese pronunciation"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#2A2B31] text-[#E2DFD8] hover:bg-[#22242A] hover:border-[#6482FF] transition-colors active:scale-95"
                  title="Listen (S)"
                >
                  <Volume2 size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => canvasRef.current?.undo()}
                  disabled={drawnStrokeCount === 0}
                  aria-label="Undo last stroke"
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-colors ${
                    drawnStrokeCount === 0
                      ? 'border-[#2A2B31]/60 text-[#4A4947] cursor-not-allowed'
                      : 'border-[#2A2B31] text-[#E2DFD8] hover:bg-[#22242A] hover:border-[#6482FF] active:scale-95'
                  }`}
                  title="Undo last stroke"
                >
                  <Undo2 size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => canvasRef.current?.clear()}
                  disabled={drawnStrokeCount === 0}
                  aria-label="Clear drawing"
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-colors ${
                    drawnStrokeCount === 0
                      ? 'border-[#2A2B31]/60 text-[#4A4947] cursor-not-allowed'
                      : 'border-[#2A2B31] text-[#9A948F] hover:text-[#FF3366] hover:bg-[#22242A] hover:border-[#FF3366]/60 active:scale-95'
                  }`}
                  title="Clear drawing"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>

            {/* Expandable Brush Controls */}
            {showBrushBar && (
              <div
                className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31]"
                data-testid="brush-controls"
              >
                <div className="flex items-center gap-1" role="group" aria-label="Brush size">
                  {BRUSH_SIZES.map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => onUpdatePreferences({ brushSize: sz.id })}
                      aria-pressed={preferences.brushSize === sz.id}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        preferences.brushSize === sz.id
                          ? 'bg-[#2A2B31] text-[#E2DFD8]'
                          : 'text-[#9A948F] hover:text-[#E2DFD8]'
                      }`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2" role="group" aria-label="Ink color">
                  {BRUSH_COLORS.map((c) => {
                    const selected = preferences.brushColor === c.hex;
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => onUpdatePreferences({ brushColor: c.hex })}
                        aria-pressed={selected}
                        aria-label={c.label}
                        className={`w-6 h-6 rounded-full transition-transform ${
                          selected ? 'ring-2 ring-white scale-110' : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Middle Section: Revealable Answer + Kanji Examples + Self-Grading */}
      <div className="min-h-[8.5rem] shrink-0 flex flex-col items-center justify-center px-4 py-4">
        <AnimatePresence mode="wait">
          {!isRevealed ? (
            <motion.button
              key="reveal-btn"
              type="button"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              onClick={handleReveal}
              className="flex items-center gap-2 px-8 py-3.5 bg-[#2D1B8F] text-white rounded-xl font-bold shadow-lg hover:bg-[#432ED4] active:scale-95 transition-all whitespace-nowrap"
            >
              <Eye size={19} />
              <span>Reveal Answer</span>
            </motion.button>
          ) : (
            <motion.div
              key="answer-content"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="w-full space-y-3"
            >
              <div className="flex items-center justify-between gap-4 w-full px-2">
                {/* Kun'yomi (Left) */}
                <div className="flex-1 text-left min-w-0">
                  {item.kunyomi ? (
                    <div className="flex flex-col">
                      <span className="font-bold text-[#6482FF] text-[11px] tracking-wide">
                        Kun
                      </span>
                      <div className="font-jp text-sm text-[#E2DFD8]/90 leading-tight truncate">
                        {item.kunyomi}
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Reading / Meaning (Center) */}
                <div className="flex-[2] text-center">
                  <div className="text-2xl font-extrabold text-[#7B8CFF] leading-tight">
                    {item.reading || item.answer || item.romaji}
                  </div>
                  {item.meaning && (
                    <div className="text-base text-[#E2DFD8] font-semibold leading-snug mt-0.5">
                      {item.meaning}
                    </div>
                  )}
                </div>

                {/* On'yomi (Right) */}
                <div className="flex-1 text-right min-w-0">
                  {item.onyomi ? (
                    <div className="flex flex-col">
                      <span className="font-bold text-[#6482FF] text-[11px] tracking-wide">
                        On
                      </span>
                      <div className="font-jp text-sm text-[#E2DFD8]/90 leading-tight truncate">
                        {item.onyomi}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Kanji Example Vocabulary Words */}
              {examples.length > 0 && (
                <div
                  className="pt-2.5 border-t border-[#2A2B31]/80 space-y-1.5"
                  data-testid="kanji-examples"
                >
                  <div className="text-[11px] font-semibold text-[#9A948F] px-1">
                    In real words
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {examples.map((ex, idx) => (
                      <div
                        key={`${ex.word}-${idx}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31]/80"
                      >
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-jp font-bold text-sm text-[#E2DFD8]">
                              {ex.word}
                            </span>
                            <span className="font-jp text-[11px] text-[#9A948F] truncate">
                              {ex.reading}
                            </span>
                          </div>
                          <div className="text-xs text-[#9A948F] truncate">
                            {ex.meaning} · <span className="font-mono text-[10px]">{ex.romaji}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakJapanese(ex.reading)}
                          aria-label={`Listen to example word ${ex.word}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#9A948F] hover:text-[#E2DFD8] hover:bg-[#2A2B31] transition-colors shrink-0"
                        >
                          <Volume2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Self-Grading Buttons */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onRate('learning')}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#8C6D23] bg-[#2A2211] text-[#E6B84C] font-bold text-sm hover:bg-[#382D16] active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <RotateCcw size={16} />
                  <span>Still Learning</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRate('mastered')}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#009966] bg-[#0B291F] text-[#2CE09B] font-bold text-sm hover:bg-[#0F382B] active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <Check size={16} />
                  <span>Got It</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Section: Navigation, Mnemonic Hint & Personal Note */}
      <div className="p-3.5 bg-[#131417] border-t border-[#2A2B31]">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onBack}
            disabled={isFirst}
            className={`flex items-center justify-center w-11 h-11 rounded-xl font-bold transition-all border shrink-0 ${
              isFirst
                ? 'bg-[#131417] border-[#2A2B31]/60 text-[#3F3E3D] cursor-not-allowed'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:border-[#6482FF] hover:text-[#E2DFD8] active:scale-95'
            }`}
            aria-label="Previous card"
          >
            <ChevronLeft size={22} />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowHint((prev) => !prev);
              setShowNoteEditor(false);
            }}
            aria-expanded={showHint}
            className={`flex-1 flex items-center justify-center gap-1.5 h-11 rounded-xl font-bold text-sm transition-all border ${
              showHint
                ? 'bg-[#2A2211] border-[#8C6D23] text-[#E6B84C]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:border-[#8C6D23] hover:text-[#E6B84C] active:scale-95'
            }`}
          >
            <HelpCircle size={17} />
            <span>Hint</span>
          </button>

          {onSaveNote && (
            <button
              type="button"
              onClick={() => {
                setShowNoteEditor((prev) => !prev);
                setShowHint(false);
                setNoteDraft(customNote);
              }}
              aria-expanded={showNoteEditor}
              className={`flex-1 flex items-center justify-center gap-1.5 h-11 rounded-xl font-bold text-sm transition-all border ${
                showNoteEditor || customNote
                  ? 'bg-[#212438] border-[#6482FF]/80 text-[#E2DFD8]'
                  : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:border-[#6482FF] hover:text-[#E2DFD8] active:scale-95'
              }`}
            >
              <StickyNote size={16} className={customNote ? 'text-[#6482FF]' : ''} />
              <span>{customNote ? 'My Note' : 'Add Note'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNext}
            className="flex items-center justify-center w-11 h-11 bg-[#131417] border border-[#2A2B31] text-[#9A948F] rounded-xl font-bold hover:text-[#E2DFD8] hover:border-[#6482FF] hover:bg-[#22242A] active:scale-95 transition-all shrink-0"
            aria-label="Next card"
          >
            <ChevronRight size={22} />
          </button>
        </div>

        {/* Saved personal note preview when not editing */}
        {customNote && !showNoteEditor && !showHint && (
          <div
            data-testid="saved-custom-note"
            className="mt-2 px-3 py-2 rounded-xl bg-[#1A1D2B] border border-[#6482FF]/40 text-xs text-[#E2DFD8] flex items-start gap-2"
          >
            <StickyNote size={14} className="text-[#6482FF] shrink-0 mt-0.5" />
            <span className="leading-relaxed">{customNote}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {showHint && (
            <motion.div
              key="hint-box"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.15 }}
              className="mt-2 space-y-1.5"
            >
              {customNote && (
                <div className="text-xs text-[#E2DFD8] bg-[#1A1D2B] border border-[#6482FF]/40 px-3 py-2 rounded-xl">
                  <span className="font-bold text-[#6482FF] mr-1.5">My Note:</span>
                  {customNote}
                </div>
              )}
              <div className="text-xs text-[#E6B84C] text-center font-medium bg-[#2A2211] border border-[#8C6D23]/40 px-3 py-2 rounded-xl w-full">
                {item.mnemonic || item.hint || 'No hint available for this character.'}
              </div>
            </motion.div>
          )}

          {showNoteEditor && onSaveNote && (
            <motion.form
              key="note-editor"
              data-testid="custom-note-editor"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.15 }}
              onSubmit={(e) => {
                e.preventDefault();
                onSaveNote(noteDraft.trim());
                setShowNoteEditor(false);
              }}
              className="mt-2 p-3 rounded-xl bg-[#191B24] border border-[#2A2B31] space-y-2"
            >
              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value.slice(0, 300))}
                rows={2}
                placeholder="Write your own memory trick for this character..."
                aria-label="Personal mnemonic note"
                className="w-full px-3 py-2 rounded-lg bg-[#131417] border border-[#2A2B31] text-xs text-[#E2DFD8] placeholder:text-[#9A948F]/60 focus:outline-none focus:border-[#6482FF] resize-none"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-[#9A948F] tabular-nums">
                  {noteDraft.length}/300
                </span>
                <div className="flex items-center gap-1.5">
                  {customNote && (
                    <button
                      type="button"
                      onClick={() => {
                        setNoteDraft('');
                        onSaveNote('');
                        setShowNoteEditor(false);
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-[#2A2B31] text-xs font-semibold text-[#9A948F] hover:text-[#FF6B91] transition-colors"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-[#2D1B8F] text-white text-xs font-bold hover:bg-[#432ED4] transition-colors"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Subtle desktop keyboard shortcut legend */}
        <div className="hidden sm:flex items-center justify-center gap-3 mt-2.5 text-[10px] text-[#9A948F]/75 font-mono">
          <span>Space: Reveal</span>
          <span>·</span>
          <span>1/2: Rate</span>
          <span>·</span>
          <span>R: Audio</span>
          <span>·</span>
          <span>N: Note</span>
          <span>·</span>
          <span>←/→: Move</span>
        </div>
      </div>
    </div>
  );
};

export default Flashcard;
