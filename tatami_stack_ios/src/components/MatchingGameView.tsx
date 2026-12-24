import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Flame,
  Grid3X3,
  LayoutGrid,
  RotateCcw,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  generateMatchingBoard,
  getMatchingBestTimeKey,
  isMatchingPair,
  MATCHING_MODE_META,
  MatchingGridSize,
  MatchingMode,
  MatchingTile,
} from '../utils/matchingGame';
import { speakJapanese } from '../utils/speech';

interface MatchingGameViewProps {
  bestTimes: Record<string, number>;
  onRecordBestTime: (mode: MatchingMode, gridSize: MatchingGridSize, elapsedSeconds: number) => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

const MODE_ORDER: MatchingMode[] = [
  'hiragana-romaji',
  'katakana-romaji',
  'hiragana-katakana',
  'kanji-meaning',
];

export default function MatchingGameView({
  bestTimes,
  onRecordBestTime,
  onRecordActivity,
  onBackToMain,
}: MatchingGameViewProps) {
  const [mode, setMode] = useState<MatchingMode>('hiragana-katakana');
  const [gridSize, setGridSize] = useState<MatchingGridSize>('4x3');
  const [board, setBoard] = useState(() => generateMatchingBoard('hiragana-katakana', '4x3'));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [mismatchIds, setMismatchIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [isNewBest, setIsNewBest] = useState(false);
  const [speakOnMatch, setSpeakOnMatch] = useState(true);

  const mismatchTimerRef = useRef<number | null>(null);

  const startNewGame = (nextMode: MatchingMode = mode, nextGrid: MatchingGridSize = gridSize) => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    setMode(nextMode);
    setGridSize(nextGrid);
    setBoard(generateMatchingBoard(nextMode, nextGrid));
    setSelectedId(null);
    setMatchedPairIds([]);
    setMismatchIds([]);
    setMoves(0);
    setStreak(0);
    setBestStreak(0);
    setElapsedMs(0);
    setStartedAt(null);
    setFinished(false);
    setIsNewBest(false);
  };

  useEffect(() => {
    if (startedAt === null || finished) return;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 100);
    return () => window.clearInterval(id);
  }, [startedAt, finished]);

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current !== null) {
        window.clearTimeout(mismatchTimerRef.current);
      }
    };
  }, []);

  const bestKey = getMatchingBestTimeKey(mode, gridSize);
  const personalBest = bestTimes[bestKey];

  const handleTileClick = (tile: MatchingTile) => {
    if (finished) return;
    if (matchedPairIds.includes(tile.pairId)) return;
    if (mismatchIds.length > 0) return;

    const now = Date.now();
    const effectiveStart = startedAt ?? now;
    if (startedAt === null) {
      setStartedAt(now);
    }

    if (selectedId === tile.id) {
      setSelectedId(null);
      return;
    }

    if (!selectedId) {
      setSelectedId(tile.id);
      return;
    }

    const firstTile = board.tiles.find((t) => t.id === selectedId);
    if (!firstTile) {
      setSelectedId(tile.id);
      return;
    }

    setMoves((m) => m + 1);

    if (isMatchingPair(firstTile, tile)) {
      const nextMatched = [...matchedPairIds, tile.pairId];
      const nextStreak = streak + 1;
      setMatchedPairIds(nextMatched);
      setSelectedId(null);
      setStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));
      onRecordActivity();

      if (speakOnMatch) {
        speakJapanese(tile.speechText);
      }

      if (nextMatched.length === board.pairCount) {
        const finalMs = Date.now() - effectiveStart;
        const finalSec = Math.max(0.1, Math.round((finalMs / 1000) * 10) / 10);
        setElapsedMs(finalMs);
        setFinished(true);
        const beatBest = typeof personalBest !== 'number' || finalSec < personalBest;
        setIsNewBest(beatBest);
        onRecordBestTime(mode, gridSize, finalSec);
      }
    } else {
      setStreak(0);
      setMismatchIds([firstTile.id, tile.id]);
      setSelectedId(null);
      mismatchTimerRef.current = window.setTimeout(() => {
        setMismatchIds([]);
        mismatchTimerRef.current = null;
      }, 460);
    }
  };

  const elapsedSeconds = (elapsedMs / 1000).toFixed(1);
  const accuracy = moves > 0 ? Math.round((matchedPairIds.length / moves) * 100) : 100;

  return (
    <div className="w-full max-w-3xl px-2 sm:px-4" data-testid="matching-game-view">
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSpeakOnMatch((prev) => !prev)}
            aria-pressed={speakOnMatch}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
              speakOnMatch
                ? 'bg-[#212438] border-[#6482FF]/70 text-[#E2DFD8]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            {speakOnMatch ? <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>Match Audio</span>
          </button>
          <button
            type="button"
            onClick={() => startNewGame()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#2A2B31] bg-[#131417] text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Board</span>
          </button>
        </div>
      </div>

      {/* Header */}
      <header className="mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#2B1620] border border-[#FF3366]/50 text-[#FF6B91] flex items-center justify-center shrink-0">
            <Grid3X3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#E2DFD8] tracking-tight">
              Matching Pairs Speed Board
            </h1>
            <p className="text-xs sm:text-sm text-[#9A948F]">
              Tap matching pairs as fast as you can to build combo streaks.
            </p>
          </div>
        </div>

        {/* Grid Size Toggle */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#131417] border border-[#2A2B31] self-start sm:self-auto">
          {(['4x3', '4x4'] as MatchingGridSize[]).map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => startNewGame(mode, size)}
              aria-pressed={gridSize === size}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-colors whitespace-nowrap ${
                gridSize === size
                  ? 'bg-[#2D1B8F] text-white'
                  : 'text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              {size === '4x3' ? '4×3 (6 pairs)' : '4×4 (8 pairs)'}
            </button>
          ))}
        </div>
      </header>

      {/* Mode Picker Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {MODE_ORDER.map((m) => {
          const active = mode === m;
          const meta = MATCHING_MODE_META[m];
          return (
            <button
              key={m}
              type="button"
              onClick={() => startNewGame(m, gridSize)}
              aria-pressed={active}
              className={`text-left px-3 py-2.5 rounded-xl border transition-colors ${
                active
                  ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                  : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              <div className="text-xs font-bold truncate">{meta.label}</div>
              <div className="text-[11px] font-jp text-[#9A948F] mt-0.5 truncate">
                {meta.sample}
              </div>
            </button>
          );
        })}
      </div>

      {/* Live HUD Bar */}
      <div
        className="mb-4 px-4 py-3 rounded-2xl bg-[#131417] border border-[#2A2B31] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
        data-testid="matching-hud"
      >
        <div className="flex items-center gap-4 font-mono tabular-nums">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#E2DFD8]">
            <Timer className="w-4 h-4 text-[#6482FF]" />
            <span>{elapsedSeconds}s</span>
          </span>
          <span className="text-[#9A948F]">
            Matched{' '}
            <strong className="text-[#2CE09B]">
              {matchedPairIds.length}/{board.pairCount}
            </strong>
          </span>
          <span className="text-[#9A948F]">
            Moves <strong className="text-[#E2DFD8]">{moves}</strong>
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono tabular-nums">
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 font-bold text-[#FF6B91]">
              <Flame className="w-3.5 h-3.5" />
              <span>{streak}× Streak</span>
            </span>
          )}
          {typeof personalBest === 'number' && (
            <span className="inline-flex items-center gap-1 text-[#E6B84C] font-semibold">
              <Trophy className="w-3.5 h-3.5" />
              <span>Best {personalBest.toFixed(1)}s</span>
            </span>
          )}
        </div>
      </div>

      {/* Board OR Completion Card */}
      {finished ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          data-testid="matching-complete"
          className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-7 text-center shadow-2xl"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#0B291F] border border-[#009966]/60 text-[#2CE09B] mb-3">
            <Trophy className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#E2DFD8]">Board Cleared!</h2>
          <p className="text-sm text-[#9A948F] mt-1">
            {MATCHING_MODE_META[mode].label} · {gridSize}
            {isNewBest ? ' · New Personal Best!' : ''}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="p-3.5 rounded-2xl bg-[#1A1C21] border border-[#2A2B31]">
              <div className="text-xl font-extrabold font-mono text-[#6482FF] tabular-nums">
                {elapsedSeconds}s
              </div>
              <div className="text-[11px] text-[#9A948F] mt-0.5">Time</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#1A1C21] border border-[#2A2B31]">
              <div className="text-xl font-extrabold font-mono text-[#2CE09B] tabular-nums">
                {accuracy}%
              </div>
              <div className="text-[11px] text-[#9A948F] mt-0.5">Accuracy</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#1A1C21] border border-[#2A2B31]">
              <div className="text-xl font-extrabold font-mono text-[#FF6B91] tabular-nums">
                {bestStreak}×
              </div>
              <div className="text-[11px] text-[#9A948F] mt-0.5">Max Streak</div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => startNewGame()}
              className="px-6 py-3 rounded-xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] transition-colors flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={onBackToMain}
              className="px-6 py-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#E2DFD8] font-bold text-sm hover:border-[#6482FF] transition-colors"
            >
              Main Menu
            </button>
          </div>
        </motion.div>
      ) : (
        <div
          className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3"
          data-testid="matching-board"
        >
          {board.tiles.map((tile) => {
            const isMatched = matchedPairIds.includes(tile.pairId);
            const isSelected = selectedId === tile.id;
            const isMismatch = mismatchIds.includes(tile.id);

            let tileStyle =
              'bg-[#131417] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF] hover:bg-[#191B21]';
            if (isMatched) {
              tileStyle = 'bg-[#0B291F]/60 border-[#009966]/60 text-[#2CE09B] opacity-45';
            } else if (isMismatch) {
              tileStyle = 'bg-[#2B121B] border-[#FF3366] text-[#FF6B91]';
            } else if (isSelected) {
              tileStyle = 'bg-[#212438] border-[#6482FF] text-white ring-2 ring-[#6482FF]/40';
            }

            return (
              <button
                key={tile.id}
                type="button"
                disabled={isMatched}
                onClick={() => handleTileClick(tile)}
                data-pair-id={tile.pairId}
                data-side={tile.side}
                data-matched={isMatched ? 'true' : 'false'}
                aria-label={`${tile.label}${tile.sublabel ? ` (${tile.sublabel})` : ''}${isMatched ? ' matched' : ''}`}
                className={`relative min-h-[5.5rem] sm:min-h-[6.25rem] p-3 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all active:scale-[0.98] ${tileStyle}`}
              >
                <span
                  className={
                    tile.isJapanese
                      ? tile.label.length > 1
                        ? 'font-jp text-2xl sm:text-3xl font-bold leading-none'
                        : 'font-jp text-3xl sm:text-4xl font-bold leading-none'
                      : 'text-base sm:text-lg font-extrabold leading-tight'
                  }
                >
                  {tile.label}
                </span>
                {tile.sublabel && (
                  <span className="text-[10px] font-mono text-[#9A948F] mt-1.5 leading-none">
                    {tile.sublabel}
                  </span>
                )}
                {isMatched && (
                  <Check
                    className="w-4 h-4 absolute top-2 right-2 text-[#2CE09B]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
