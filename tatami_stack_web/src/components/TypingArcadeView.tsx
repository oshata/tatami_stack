import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Heart,
  Keyboard,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ARCADE_DECKS,
  ARCADE_SPEED_CONFIG,
  ArcadeDeckId,
  ArcadeSpeed,
  FallingCard,
  findMatchingCard,
  getArcadeBestKey,
  getArcadePool,
  getMatchingPrefixLength,
  pickSafeSpawnX,
  scoreArcadeHit,
} from '../utils/typingArcade';
import { speakJapanese } from '../utils/speech';

interface TypingArcadeViewProps {
  bestScores: Record<string, number>;
  onRecordBestScore: (bestKey: string, score: number) => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

const MAX_LIVES = 5;

export default function TypingArcadeView({
  bestScores,
  onRecordBestScore,
  onRecordActivity,
  onBackToMain,
}: TypingArcadeViewProps) {
  const [deckId, setDeckId] = useState<ArcadeDeckId>('hiragana');
  const [speed, setSpeed] = useState<ArcadeSpeed>('standard');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'gameover'>('idle');

  const [cards, setCards] = useState<FallingCard[]>([]);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [isNewBest, setIsNewBest] = useState(false);
  const [lastClearToast, setLastClearToast] = useState<{
    id: number;
    label: string;
    points: number;
  } | null>(null);
  const [missedFlash, setMissedFlash] = useState<string | null>(null);

  const pool = useMemo(() => getArcadePool(deckId), [deckId]);
  const speedSpec = ARCADE_SPEED_CONFIG[speed];
  const bestKey = getArcadeBestKey(deckId, speed);
  const personalBest = bestScores[bestKey] ?? 0;

  const inputRef = useRef<HTMLInputElement | null>(null);
  const cardsRef = useRef<FallingCard[]>([]);
  const uidCounterRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const spawnTimerRef = useRef<number>(0);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const livesRef = useRef(MAX_LIVES);

  useEffect(() => {
    cardsRef.current = cards;
  }, [cards]);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    comboRef.current = combo;
  }, [combo]);

  useEffect(() => {
    livesRef.current = lives;
  }, [lives]);

  const spawnCard = useCallback(
    (current: FallingCard[]): FallingCard => {
      const prompt = pool[Math.floor(Math.random() * pool.length)];
      uidCounterRef.current += 1;
      const variance = 0.9 + Math.random() * 0.22;
      return {
        uid: `card-${uidCounterRef.current}`,
        prompt,
        xPercent: pickSafeSpawnX(current),
        yPercent: 2,
        speedPerSec: speedSpec.speedPerSec * variance,
      };
    },
    [pool, speedSpec.speedPerSec]
  );

  const finishRun = useCallback(
    (finalScore: number) => {
      setStatus('gameover');
      if (finalScore > personalBest) {
        setIsNewBest(true);
        onRecordBestScore(bestKey, finalScore);
      } else if (finalScore > 0) {
        onRecordActivity();
      }
    },
    [bestKey, onRecordActivity, onRecordBestScore, personalBest]
  );

  const startGame = useCallback(() => {
    uidCounterRef.current = 0;
    const first = spawnCard([]);
    cardsRef.current = [first];
    setCards([first]);
    setInput('');
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    comboRef.current = 0;
    setMaxCombo(0);
    setCleared(0);
    setLives(MAX_LIVES);
    livesRef.current = MAX_LIVES;
    setIsNewBest(false);
    setLastClearToast(null);
    setMissedFlash(null);
    lastFrameRef.current = null;
    spawnTimerRef.current = 0;
    setStatus('playing');
    setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
  }, [spawnCard]);

  // Reset to idle when switching deck or speed
  const handleSelectDeck = (nextDeck: ArcadeDeckId) => {
    setDeckId(nextDeck);
    setStatus('idle');
    setCards([]);
    setInput('');
  };

  const handleSelectSpeed = (nextSpeed: ArcadeSpeed) => {
    setSpeed(nextSpeed);
    setStatus('idle');
    setCards([]);
    setInput('');
  };

  // Animation loop while playing (throttled to ~25fps for crisp motion & low CPU load)
  useEffect(() => {
    if (status !== 'playing') return;

    let rafId = 0;
    let lastCommit = 0;

    const tick = (now: number) => {
      if (document.hidden) {
        lastFrameRef.current = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
        lastCommit = now;
      }

      if (now - lastCommit < 40) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dtMs = Math.min(now - lastFrameRef.current, 120);
      lastFrameRef.current = now;
      lastCommit = now;
      const dtSec = dtMs / 1000;

      spawnTimerRef.current += dtMs;

      const nextCards: FallingCard[] = [];
      let missedCard: FallingCard | null = null;

      for (const card of cardsRef.current) {
        const nextY = card.yPercent + card.speedPerSec * dtSec;
        if (nextY >= 88) {
          missedCard = card;
        } else {
          nextCards.push({ ...card, yPercent: nextY });
        }
      }

      if (missedCard) {
        const nextLives = Math.max(0, livesRef.current - 1);
        livesRef.current = nextLives;
        setLives(nextLives);
        setCombo(0);
        comboRef.current = 0;
        setMissedFlash(`${missedCard.prompt.display} (${missedCard.prompt.romaji})`);
        if (nextLives <= 0) {
          cardsRef.current = [];
          setCards([]);
          finishRun(scoreRef.current);
          return;
        }
      }

      if (
        (nextCards.length === 0 || spawnTimerRef.current >= speedSpec.spawnIntervalMs) &&
        nextCards.length < speedSpec.maxOnScreen
      ) {
        nextCards.push(spawnCard(nextCards));
        spawnTimerRef.current = 0;
      }

      cardsRef.current = nextCards;
      setCards(nextCards);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [finishRun, spawnCard, speedSpec.maxOnScreen, speedSpec.spawnIntervalMs, status]);

  const tryClearInput = useCallback(
    (rawValue: string) => {
      if (status !== 'playing') return false;
      const matched = findMatchingCard(cardsRef.current, rawValue);
      if (!matched) return false;

      const remaining = cardsRef.current.filter((c) => c.uid !== matched.uid);
      // Keep momentum: immediately spawn a fresh card if stage becomes empty
      if (remaining.length === 0) {
        remaining.push(spawnCard([]));
        spawnTimerRef.current = 0;
      }
      cardsRef.current = remaining;
      setCards(remaining);

      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));

      const pts = scoreArcadeHit(nextCombo - 1, speed);
      const nextScore = scoreRef.current + pts;
      scoreRef.current = nextScore;
      setScore(nextScore);
      setCleared((prev) => prev + 1);
      setInput('');
      setMissedFlash(null);
      setLastClearToast({
        id: Date.now(),
        label: `${matched.prompt.display} · ${matched.prompt.romaji}`,
        points: pts,
      });

      if (audioEnabled) {
        speakJapanese(matched.prompt.speechText);
      }

      if (nextScore > personalBest) {
        setIsNewBest(true);
        onRecordBestScore(bestKey, nextScore);
      }

      return true;
    },
    [audioEnabled, bestKey, onRecordBestScore, personalBest, spawnCard, speed, status]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInput(val);
    if (status === 'playing') {
      tryClearInput(val);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (status === 'idle' || status === 'gameover') {
        startGame();
        return;
      }
      if (!tryClearInput(input)) {
        setInput('');
      }
    } else if (e.key === 'Escape' && status === 'playing') {
      setStatus('paused');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 pb-12" data-testid="typing-arcade-view">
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
              <Keyboard className="w-5 h-5 text-[#FF3366]" />
              <span>Kana &amp; Word Typing Arcade</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#9A948F]">
              Type the Romaji before falling cards hit the tatami floor.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1B1F] border border-[#2A2B31] text-xs font-bold text-[#E6B84C]">
            <Trophy className="w-3.5 h-3.5" />
            <span>Best: {Math.max(personalBest, score)}</span>
          </div>
          <button
            type="button"
            onClick={() => setAudioEnabled((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1B1F] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] text-xs font-semibold transition-colors"
            title={audioEnabled ? 'Mute pronunciation' : 'Enable pronunciation'}
          >
            {audioEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#38B48B]" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{audioEnabled ? 'Audio On' : 'Muted'}</span>
          </button>
        </div>
      </div>

      {/* Deck & Speed selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
        <div className="bg-[#1A1B1F] border border-[#2A2B31] rounded-2xl p-3">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9A948F] mb-2">
            Deck
          </div>
          <div className="grid grid-cols-3 gap-2">
            {ARCADE_DECKS.map((d) => {
              const active = deckId === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handleSelectDeck(d.id)}
                  data-testid={`arcade-deck-${d.id}`}
                  className={`px-2.5 py-2 rounded-xl border text-left transition-all ${
                    active
                      ? 'bg-[#FF3366]/15 border-[#FF3366]/50 text-[#E2DFD8]'
                      : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  <div className="text-xs font-extrabold">{d.label}</div>
                  <div className="text-[11px] font-jp text-[#9A948F] mt-0.5">{d.jpLabel}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[#1A1B1F] border border-[#2A2B31] rounded-2xl p-3">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9A948F] mb-2">
            Pace
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['chill', 'standard', 'turbo'] as ArcadeSpeed[]).map((sp) => {
              const spec = ARCADE_SPEED_CONFIG[sp];
              const active = speed === sp;
              return (
                <button
                  key={sp}
                  type="button"
                  onClick={() => handleSelectSpeed(sp)}
                  data-testid={`arcade-speed-${sp}`}
                  className={`px-2.5 py-2 rounded-xl border text-left transition-all ${
                    active
                      ? 'bg-[#6482FF]/15 border-[#6482FF]/50 text-[#E2DFD8]'
                      : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  <div className="text-xs font-extrabold">{spec.label}</div>
                  <div className="text-[11px] text-[#9A948F] mt-0.5">+{spec.basePoints} pts</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* HUD Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1A1B1F] border border-[#2A2B31] rounded-2xl px-4 py-3 mb-4">
        <div className="flex items-center gap-5">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A948F]">
              Score
            </div>
            <div className="text-xl font-extrabold text-[#E2DFD8] tabular-nums" data-testid="arcade-score">
              {score}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A948F]">
              Combo
            </div>
            <div className="text-xl font-extrabold text-[#E6B84C] tabular-nums flex items-center gap-1">
              <Flame className="w-4 h-4" />
              <span>×{combo}</span>
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A948F]">
              Cleared
            </div>
            <div className="text-xl font-extrabold text-[#38B48B] tabular-nums">{cleared}</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1" aria-label={`${lives} lives remaining`}>
            {Array.from({ length: MAX_LIVES }).map((_, idx) => (
              <Heart
                key={idx}
                className={`w-4 h-4 transition-colors ${
                  idx < lives ? 'text-[#FF3366] fill-[#FF3366]' : 'text-[#2A2B31]'
                }`}
              />
            ))}
          </div>

          {status === 'playing' && (
            <button
              type="button"
              onClick={() => setStatus('paused')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25262C] border border-[#34363E] text-xs font-bold text-[#E2DFD8] hover:bg-[#2F3139]"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause</span>
            </button>
          )}
          {status === 'paused' && (
            <button
              type="button"
              onClick={() => {
                setStatus('playing');
                setTimeout(() => inputRef.current?.focus(), 20);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#38B48B] text-[#111214] text-xs font-extrabold hover:opacity-95"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Resume</span>
            </button>
          )}
          {(status === 'playing' || status === 'paused') && (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs font-bold text-[#9A948F] hover:text-[#E2DFD8]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>
          )}
        </div>
      </div>

      {/* Arcade Stage */}
      <div
        data-testid="typing-arcade-stage"
        className="relative w-full h-[350px] sm:h-[390px] rounded-3xl bg-[#131417] border border-[#2A2B31] overflow-hidden shadow-inner"
      >
        {/* Subtle vertical lane lines */}
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(154,148,143,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(154,148,143,0.08) 1px, transparent 1px)',
            backgroundSize: '20% 25%',
          }}
        />

        {/* Danger floor line */}
        <div className="absolute left-0 right-0 bottom-[10%] border-t-2 border-dashed border-[#FF3366]/45 pointer-events-none" />
        <div className="absolute right-3 bottom-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF3366]/70 pointer-events-none">
          Floor Line
        </div>

        {/* Clear feedback toast */}
        {lastClearToast && status === 'playing' && (
          <div className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#38B48B]/15 border border-[#38B48B]/40 text-xs font-bold text-[#38B48B]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {lastClearToast.label} +{lastClearToast.points}
            </span>
          </div>
        )}

        {/* Missed flash */}
        {missedFlash && status === 'playing' && (
          <div className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FF3366]/15 border border-[#FF3366]/40 text-xs font-bold text-[#FF6B8A]">
            <span>Missed: {missedFlash}</span>
          </div>
        )}

        {/* Falling Cards */}
        {cards.map((card) => {
          const prefixLen = getMatchingPrefixLength(card, input);
          const isDanger = card.yPercent > 65;
          return (
            <div
              key={card.uid}
              data-testid="arcade-falling-card"
              data-romaji={card.prompt.romaji}
              style={{
                left: `${card.xPercent}%`,
                top: `${card.yPercent}%`,
                transform: 'translate(-50%, 0)',
              }}
              className={`absolute z-10 px-3.5 py-2.5 rounded-2xl border shadow-lg text-center min-w-[76px] transition-colors ${
                prefixLen > 0
                  ? 'bg-[#38B48B]/20 border-[#38B48B] ring-2 ring-[#38B48B]/30'
                  : isDanger
                    ? 'bg-[#FF3366]/20 border-[#FF3366]'
                    : 'bg-[#1A1B1F] border-[#34363E]'
              }`}
            >
              <div className="font-jp font-extrabold text-xl sm:text-2xl text-[#E2DFD8] leading-none">
                {card.prompt.display}
              </div>
              {card.prompt.meaning && (
                <div className="text-[10px] font-semibold text-[#9A948F] mt-1 max-w-[120px] truncate">
                  {card.prompt.meaning}
                </div>
              )}
              {prefixLen > 0 && (
                <div className="text-[10px] font-extrabold tracking-wider text-[#38B48B] mt-1 uppercase">
                  {card.prompt.romaji.slice(0, prefixLen)}…
                </div>
              )}
            </div>
          );
        })}

        {/* Idle Overlay */}
        {status === 'idle' && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#131417]/85 backdrop-blur-xs p-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#FF3366]/15 border border-[#FF3366]/35 flex items-center justify-center mb-3">
              <Keyboard className="w-6 h-6 text-[#FF3366]" />
            </div>
            <h2 className="text-xl font-extrabold text-[#E2DFD8]">
              Ready for {ARCADE_DECKS.find((d) => d.id === deckId)?.label} ({speedSpec.label})?
            </h2>
            <p className="text-sm text-[#9A948F] max-w-md mt-1.5">
              Type Romaji directly — variants like <span className="font-mono text-[#E2DFD8]">shi/si</span>,{' '}
              <span className="font-mono text-[#E2DFD8]">tsu/tu</span>, and{' '}
              <span className="font-mono text-[#E2DFD8]">fu/hu</span> all count. Cards pop instantly on match.
            </p>
            <button
              type="button"
              onClick={startGame}
              data-testid="arcade-start-btn"
              className="mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#FF3366] hover:bg-[#e52a59] text-white font-extrabold text-sm shadow-lg transition-colors"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Typing Run</span>
            </button>
          </div>
        )}

        {/* Paused Overlay */}
        {status === 'paused' && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#131417]/85 backdrop-blur-xs p-6 text-center">
            <h2 className="text-xl font-extrabold text-[#E2DFD8]">Run Paused</h2>
            <p className="text-sm text-[#9A948F] mt-1">Catch your breath — your combo is safe.</p>
            <button
              type="button"
              onClick={() => {
                setStatus('playing');
                setTimeout(() => inputRef.current?.focus(), 20);
              }}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#38B48B] text-[#111214] font-extrabold text-sm"
            >
              <Play className="w-4 h-4" />
              <span>Resume</span>
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {status === 'gameover' && (
          <div
            data-testid="arcade-gameover"
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#131417]/90 backdrop-blur-xs p-6 text-center"
          >
            {isNewBest && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#E6B84C]/20 border border-[#E6B84C]/50 text-xs font-extrabold text-[#E6B84C] mb-2">
                <Trophy className="w-3.5 h-3.5" />
                <span>New Personal Best!</span>
              </div>
            )}
            <h2 className="text-2xl font-extrabold text-[#E2DFD8]">Run Complete</h2>
            <div className="grid grid-cols-3 gap-4 mt-4 w-full max-w-sm bg-[#1A1B1F] border border-[#2A2B31] rounded-2xl p-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#9A948F]">
                  Score
                </div>
                <div className="text-xl font-extrabold text-[#E2DFD8] tabular-nums">{score}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#9A948F]">
                  Cleared
                </div>
                <div className="text-xl font-extrabold text-[#38B48B] tabular-nums">{cleared}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#9A948F]">
                  Max Combo
                </div>
                <div className="text-xl font-extrabold text-[#E6B84C] tabular-nums">×{maxCombo}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={startGame}
              className="mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#FF3366] hover:bg-[#e52a59] text-white font-extrabold text-sm shadow-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
          </div>
        )}
      </div>

      {/* Romaji Input Bar */}
      <div className="mt-4 bg-[#1A1B1F] border border-[#2A2B31] rounded-2xl p-3 flex items-center gap-3">
        <Keyboard className="w-5 h-5 text-[#9A948F] shrink-0 ml-1" />
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleInputKeyDown}
          data-testid="arcade-input"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={
            status === 'playing'
              ? 'Type Romaji to pop falling cards (e.g. ka, shi, sakura)...'
              : 'Press Start or hit Enter to launch...'
          }
          className="w-full bg-transparent text-[#E2DFD8] placeholder-[#9A948F]/70 text-base sm:text-lg font-mono font-bold focus:outline-none"
        />
        {input && (
          <button
            type="button"
            onClick={() => {
              setInput('');
              inputRef.current?.focus();
            }}
            className="px-2.5 py-1 rounded-lg bg-[#25262C] text-xs font-bold text-[#9A948F] hover:text-[#E2DFD8]"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
