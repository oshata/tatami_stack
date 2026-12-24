import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Gauge,
  LayoutGrid,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  checkSentenceAnswer,
  SENTENCE_CATEGORY_META,
  SENTENCE_PUZZLES,
  SentenceCategory,
  SentenceTile,
  shuffleSentenceTiles,
} from '../data/sentenceBuilder';
import { SpeechRate } from '../types';
import { speakJapanese } from '../utils/speech';

interface SentenceBuilderViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

const CATEGORIES: Array<SentenceCategory | 'all'> = [
  'all',
  'daily',
  'travel',
  'time',
  'descriptions',
];

export default function SentenceBuilderView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: SentenceBuilderViewProps) {
  const [category, setCategory] = useState<SentenceCategory | 'all'>('all');
  const [challengeMode, setChallengeMode] = useState(false);
  const [showRomaji, setShowRomaji] = useState(true);
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [result, setResult] = useState<{
    checked: boolean;
    isCorrect: boolean;
    mismatchedIndices: number[];
  }>({ checked: false, isCorrect: false, mismatchedIndices: [] });
  const [solvedCount, setSolvedCount] = useState(0);
  const [streak, setStreak] = useState(0);

  const filteredPuzzles = useMemo(
    () =>
      category === 'all'
        ? SENTENCE_PUZZLES
        : SENTENCE_PUZZLES.filter((p) => p.category === category),
    [category]
  );

  const puzzle = filteredPuzzles[puzzleIdx % filteredPuzzles.length] ?? SENTENCE_PUZZLES[0];

  // Deterministic seed per puzzle+challengeMode so UI stays stable across renders
  const shuffledBank: SentenceTile[] = useMemo(() => {
    let seed = puzzle.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const seededRng = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    return shuffleSentenceTiles(puzzle, challengeMode, seededRng);
  }, [puzzle, challengeMode]);

  const tileById = useMemo(() => {
    const map = new Map<string, SentenceTile>();
    for (const t of shuffledBank) {
      map.set(t.id, t);
    }
    return map;
  }, [shuffledBank]);

  const placedTiles = placedIds
    .map((id) => tileById.get(id))
    .filter((t): t is SentenceTile => Boolean(t));

  const resetPuzzleState = (nextIdx: number) => {
    setPuzzleIdx(nextIdx);
    setPlacedIds([]);
    setResult({ checked: false, isCorrect: false, mismatchedIndices: [] });
  };

  const handleSelectCategory = (nextCat: SentenceCategory | 'all') => {
    setCategory(nextCat);
    resetPuzzleState(0);
  };

  const handleToggleChallenge = () => {
    setChallengeMode((prev) => !prev);
    setPlacedIds([]);
    setResult({ checked: false, isCorrect: false, mismatchedIndices: [] });
  };

  const handlePickFromBank = (tileId: string) => {
    if (result.isCorrect) return;
    if (placedIds.includes(tileId)) return;
    setPlacedIds((prev) => [...prev, tileId]);
    setResult({ checked: false, isCorrect: false, mismatchedIndices: [] });
  };

  const handleRemoveFromTray = (tileId: string) => {
    if (result.isCorrect) return;
    setPlacedIds((prev) => prev.filter((id) => id !== tileId));
    setResult({ checked: false, isCorrect: false, mismatchedIndices: [] });
  };

  const handleHint = () => {
    if (result.isCorrect) return;
    // Keep prefix of already-correct tiles, then append the next expected tile
    const correctPrefix: string[] = [];
    for (let i = 0; i < placedIds.length; i++) {
      if (placedIds[i] === puzzle.tiles[i]?.id) {
        correctPrefix.push(placedIds[i]);
      } else {
        break;
      }
    }
    const nextExpected = puzzle.tiles[correctPrefix.length];
    if (nextExpected) {
      setPlacedIds([...correctPrefix, nextExpected.id]);
      setResult({ checked: false, isCorrect: false, mismatchedIndices: [] });
    }
  };

  const handleCheck = () => {
    if (placedIds.length === 0) return;
    const verdict = checkSentenceAnswer(puzzle, placedIds);
    setResult({
      checked: true,
      isCorrect: verdict.isCorrect,
      mismatchedIndices: verdict.mismatchedIndices,
    });
    if (verdict.isCorrect) {
      setSolvedCount((c) => c + 1);
      setStreak((s) => s + 1);
      onRecordActivity();
      speakJapanese(puzzle.naturalJp);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    resetPuzzleState((puzzleIdx + 1) % filteredPuzzles.length);
  };

  return (
    <div className="w-full max-w-4xl px-2 sm:px-4 pb-10">
      {/* Top Bar */}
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
          <button
            type="button"
            onClick={handleToggleChallenge}
            aria-pressed={challengeMode}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
              challengeMode
                ? 'bg-[#2B1620] border-[#FF3366]/70 text-[#FF6B91]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{challengeMode ? 'Decoy Tiles: On' : 'Decoy Tiles: Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowRomaji((v) => !v)}
            aria-pressed={showRomaji}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
              showRomaji
                ? 'bg-[#212438] border-[#6482FF]/70 text-[#E2DFD8]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            {showRomaji ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Readings</span>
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
      </div>

      {/* Heading + Stats */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
            Sentence Builder
          </h1>
          <p className="text-sm text-[#9A948F] mt-1">
            Assemble natural Japanese Subject–Object–Verb sentences by tapping word and particle tiles in order.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-[#9A948F] font-mono tabular-nums">
          <span>
            Solved <strong className="text-[#2CE09B]">{solvedCount}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Streak <strong className="text-[#E6B84C]">{streak}</strong>
          </span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 mb-5">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          const label = cat === 'all' ? `All (${SENTENCE_PUZZLES.length})` : SENTENCE_CATEGORY_META[cat].label;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleSelectCategory(cat)}
              aria-pressed={active}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                  : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Main Puzzle Workspace */}
      <div className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-5 sm:p-6 space-y-5">
        {/* Prompt Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#9A948F]">
              <span>{SENTENCE_CATEGORY_META[puzzle.category].label}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Puzzle {(puzzleIdx % filteredPuzzles.length) + 1} / {filteredPuzzles.length}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#E2DFD8] mt-1">
              “{puzzle.english}”
            </h2>
            <p className="text-xs text-[#6482FF] font-mono mt-1">
              Pattern: {puzzle.patternHint}
            </p>
          </div>

          <button
            type="button"
            onClick={() => speakJapanese(puzzle.naturalJp)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs font-bold text-[#E2DFD8] hover:border-[#6482FF] transition-colors whitespace-nowrap"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" />
            <span>Hear Target</span>
          </button>
        </div>

        {/* Answer Tray */}
        <div>
          <div className="flex items-center justify-between text-xs text-[#9A948F] mb-2">
            <span>Your Japanese Sentence (tap a tile to remove)</span>
            <span className="font-mono tabular-nums">
              {placedTiles.length} / {puzzle.tiles.length} tiles
            </span>
          </div>

          <div
            data-testid="sentence-tray"
            className={`min-h-[84px] rounded-2xl border-2 border-dashed p-3.5 flex flex-wrap items-center gap-2 transition-colors ${
              result.checked && result.isCorrect
                ? 'bg-[#0B291F]/60 border-[#009966]'
                : result.checked && !result.isCorrect
                  ? 'bg-[#2B1620]/40 border-[#FF3366]/70'
                  : 'bg-[#191B20] border-[#2E3038]'
            }`}
          >
            {placedTiles.length === 0 ? (
              <span className="text-sm text-[#7A7570]">
                Tap tiles below to build the sentence in Japanese order...
              </span>
            ) : (
              placedTiles.map((tile, idx) => {
                const isWrongSlot =
                  result.checked && !result.isCorrect && result.mismatchedIndices.includes(idx);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => handleRemoveFromTray(tile.id)}
                    className={`px-3.5 py-2 rounded-xl border text-left transition-colors ${
                      result.isCorrect
                        ? 'bg-[#0B291F] border-[#009966] text-[#E2DFD8]'
                        : isWrongSlot
                          ? 'bg-[#2B1620] border-[#FF3366] text-[#FF6B91]'
                          : 'bg-[#212438] border-[#6482FF] text-[#E2DFD8] hover:bg-[#2B304D]'
                    }`}
                  >
                    <div className="font-jp text-base sm:text-lg font-bold leading-tight">
                      {tile.jp}
                    </div>
                    {showRomaji && (
                      <div className="text-[11px] font-mono text-[#9A948F] leading-tight mt-0.5">
                        {tile.romaji}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Word Tile Bank */}
        <div>
          <p className="text-xs text-[#9A948F] mb-2">Available Tiles</p>
          <div className="flex flex-wrap gap-2" data-testid="sentence-bank">
            {shuffledBank.map((tile) => {
              const used = placedIds.includes(tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={used || result.isCorrect}
                  onClick={() => handlePickFromBank(tile.id)}
                  className={`px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                    used
                      ? 'bg-[#17181C] border-[#23252C] text-[#4C4A48] opacity-40 cursor-not-allowed'
                      : 'bg-[#1A1C22] border-[#32343D] text-[#E2DFD8] hover:border-[#FF3366] hover:-translate-y-0.5 active:scale-95'
                  }`}
                >
                  <div className="font-jp text-base sm:text-lg font-bold leading-tight">
                    {tile.jp}
                  </div>
                  {showRomaji && (
                    <div className="text-[11px] font-mono text-[#9A948F] leading-tight mt-0.5">
                      {tile.romaji}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback Banner */}
        {result.checked && (
          <div
            className={`rounded-2xl p-4 border flex items-start gap-3 ${
              result.isCorrect
                ? 'bg-[#0B291F]/80 border-[#009966]/80'
                : 'bg-[#2B1620]/80 border-[#FF3366]/80'
            }`}
          >
            {result.isCorrect ? (
              <CheckCircle2 className="w-5 h-5 text-[#2CE09B] shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-[#FF6B91] shrink-0 mt-0.5" />
            )}
            <div className="text-sm">
              {result.isCorrect ? (
                <>
                  <p className="font-bold text-[#2CE09B]">Spot on!</p>
                  <p className="font-jp text-base text-[#E2DFD8] font-semibold mt-0.5">
                    {puzzle.naturalJp}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-bold text-[#FF6B91]">Not quite in order yet</p>
                  <p className="text-xs text-[#D0CCC4] mt-0.5">
                    Check the highlighted tiles or tap Hint to place the next piece. Remember: Japanese puts the verb at the very end!
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Controls Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#2A2B31]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPlacedIds([]);
                setResult({ checked: false, isCorrect: false, mismatchedIndices: [] });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs sm:text-sm font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              onClick={handleHint}
              disabled={result.isCorrect}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#2A2211] border border-[#8C6D23]/70 text-xs sm:text-sm font-bold text-[#E6B84C] hover:bg-[#382D16] disabled:opacity-40 transition-colors whitespace-nowrap"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Hint Next Tile</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!result.isCorrect ? (
              <button
                type="button"
                onClick={handleCheck}
                disabled={placedIds.length === 0}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#FF3366] hover:bg-[#FF4D79] disabled:opacity-40 text-white font-bold text-xs sm:text-sm transition-colors whitespace-nowrap"
              >
                <span>Check Sentence</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#009966] hover:bg-[#00B377] text-white font-bold text-xs sm:text-sm transition-colors whitespace-nowrap"
              >
                <span>Next Sentence</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
