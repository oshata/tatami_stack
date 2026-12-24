import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Gauge,
  Headphones,
  LayoutGrid,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  buildPitchContour,
  MINIMAL_PAIRS,
  MinimalPair,
  PITCH_CATEGORY_META,
  PitchCategory,
  PitchWord,
} from '../data/pitchAccent';
import { SpeechRate } from '../types';
import { speakJapanese } from '../utils/speech';

interface PitchAccentViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

type StudioTab = 'explore' | 'quiz';

interface EarQuizRound {
  pair: MinimalPair;
  targetIndex: 0 | 1;
}

function PitchContourSvg({
  word,
  accentColor,
}: {
  word: PitchWord;
  accentColor: string;
}) {
  const nodes = buildPitchContour(word);
  const stepX = 48;
  const padX = 28;
  const width = padX * 2 + (nodes.length - 1) * stepX;
  const highY = 22;
  const lowY = 56;

  const coords = nodes.map((n, i) => ({
    ...n,
    x: padX + i * stepX,
    y: n.pitch === 'H' ? highY : lowY,
  }));

  return (
    <svg
      viewBox={`0 0 ${width} 86`}
      className="w-full max-w-[290px] h-[82px]"
      role="img"
      aria-label={`Pitch contour for ${word.jp} (${word.meaning}): ${word.accentLabel}`}
    >
      {/* Subtle High / Low guide rails */}
      <line x1="10" y1={highY} x2={width - 10} y2={highY} stroke="rgba(226,223,216,0.08)" strokeWidth="1" />
      <line x1="10" y1={lowY} x2={width - 10} y2={lowY} stroke="rgba(226,223,216,0.08)" strokeWidth="1" />
      <text x="4" y={highY + 3} fontSize="8" fill="#7A7570" fontFamily="monospace">
        H
      </text>
      <text x="4" y={lowY + 3} fontSize="8" fill="#7A7570" fontFamily="monospace">
        L
      </text>

      {/* Connecting contour lines */}
      {coords.map((pt, idx) => {
        if (idx === coords.length - 1) return null;
        const next = coords[idx + 1];
        return (
          <line
            key={`seg-${idx}`}
            x1={pt.x}
            y1={pt.y}
            x2={next.x}
            y2={next.y}
            stroke={next.isParticle ? '#7A7570' : accentColor}
            strokeWidth={next.isParticle ? '2' : '2.8'}
            strokeDasharray={next.isParticle ? '4 3' : undefined}
          />
        );
      })}

      {/* Nodes and Mora Labels */}
      {coords.map((pt, idx) => (
        <g key={`node-${idx}`}>
          {pt.isDownstep && (
            <text
              x={pt.x + 12}
              y={pt.y - 4}
              fontSize="11"
              fontWeight="700"
              fill="#FF6B91"
            >
              ↘
            </text>
          )}
          <circle
            cx={pt.x}
            cy={pt.y}
            r={pt.isParticle ? '5' : '6'}
            fill={pt.isParticle ? '#131417' : accentColor}
            stroke={pt.isParticle ? '#9A948F' : '#131417'}
            strokeWidth="2"
          />
          <text
            x={pt.x}
            y="78"
            textAnchor="middle"
            fontSize="13"
            fontWeight={pt.isParticle ? '500' : '700'}
            fill={pt.isParticle ? '#7A7570' : '#E2DFD8'}
          >
            {pt.isParticle ? `(${pt.label})` : pt.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function buildEarQuizRounds(count = 10): EarQuizRound[] {
  const pool = [...MINIMAL_PAIRS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length)).map((pair) => ({
    pair,
    targetIndex: Math.random() < 0.5 ? 0 : 1,
  }));
}

export default function PitchAccentView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: PitchAccentViewProps) {
  const [tab, setTab] = useState<StudioTab>('explore');
  const [category, setCategory] = useState<PitchCategory | 'all'>('all');

  // Ear Quiz state
  const [rounds, setRounds] = useState<EarQuizRound[]>(() => buildEarQuizRounds(10));
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<0 | 1 | null>(null);
  const [score, setScore] = useState(0);

  const filteredPairs = useMemo(
    () =>
      category === 'all'
        ? MINIMAL_PAIRS
        : MINIMAL_PAIRS.filter((p) => p.category === category),
    [category]
  );

  const isQuizDone = roundIdx >= rounds.length;
  const activeRound = !isQuizDone ? rounds[roundIdx] : null;
  const targetWord = activeRound ? activeRound.pair.pair[activeRound.targetIndex] : null;

  const handleStartQuiz = () => {
    const nextRounds = buildEarQuizRounds(10);
    setRounds(nextRounds);
    setRoundIdx(0);
    setPickedIdx(null);
    setScore(0);
    setTab('quiz');
    const first = nextRounds[0];
    if (first) {
      speakJapanese(first.pair.pair[first.targetIndex].jp);
    }
  };

  const handleAnswer = (idx: 0 | 1) => {
    if (!activeRound || pickedIdx !== null) return;
    setPickedIdx(idx);
    if (idx === activeRound.targetIndex) {
      setScore((s) => s + 1);
      onRecordActivity();
    }
  };

  const handleNextRound = () => {
    const nextIdx = roundIdx + 1;
    setRoundIdx(nextIdx);
    setPickedIdx(null);
    if (nextIdx < rounds.length) {
      const next = rounds[nextIdx];
      speakJapanese(next.pair.pair[next.targetIndex].jp);
    }
  };

  return (
    <div className="w-full max-w-5xl px-2 sm:px-4 pb-10">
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
              onClick={() => setTab('explore')}
              aria-pressed={tab === 'explore'}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                tab === 'explore'
                  ? 'bg-[#212438] text-[#E2DFD8]'
                  : 'text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              Visual Explorer
            </button>
            <button
              type="button"
              onClick={handleStartQuiz}
              aria-pressed={tab === 'quiz'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                tab === 'quiz'
                  ? 'bg-[#2B1620] text-[#FF6B91]'
                  : 'text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>Ear Training Quiz</span>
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
          Pitch Accent &amp; Minimal Pairs Trainer
        </h1>
        <p className="text-sm text-[#9A948F] mt-1">
          Train your ear on Japanese high/low pitch melodies, long vowels, and small っ pauses.
        </p>
      </div>

      {tab === 'explore' ? (
        <div className="space-y-4">
          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'pitch', 'long-vowel', 'sokuon'] as const).map((cat) => {
              const active = category === cat;
              const label =
                cat === 'all'
                  ? `All Pairs (${MINIMAL_PAIRS.length})`
                  : PITCH_CATEGORY_META[cat].label;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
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

          {/* Pairs List */}
          <div className="space-y-4">
            {filteredPairs.map((item) => (
              <article
                key={item.id}
                className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-base sm:text-lg font-extrabold text-[#E2DFD8]">
                    {item.title}
                  </h2>
                  <span className="text-xs text-[#9A948F]">
                    {PITCH_CATEGORY_META[item.category].label}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {item.pair.map((word, idx) => {
                    const accent = idx === 0 ? '#FF6B91' : '#6482FF';
                    return (
                      <div
                        key={`${item.id}-${idx}`}
                        className="rounded-xl bg-[#191B20] border border-[#2A2B31] p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-baseline gap-2">
                              <span className="font-jp text-2xl font-extrabold text-[#E2DFD8]">
                                {word.jp}
                              </span>
                              <span className="font-jp text-sm text-[#9A948F]">{word.kana}</span>
                            </div>
                            <p className="text-sm font-bold text-[#E2DFD8] mt-0.5">
                              {word.meaning}
                            </p>
                            <p className="text-xs font-mono text-[#9A948F] mt-0.5">
                              {word.romaji} · {word.accentLabel}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => speakJapanese(word.jp)}
                              aria-label={`Play ${word.meaning} (${word.jp})`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#212438] border border-[#6482FF]/60 text-xs font-bold text-[#E2DFD8] hover:bg-[#2B304D] transition-colors whitespace-nowrap"
                            >
                              <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" />
                              <span>Play</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => speakJapanese(word.jp, 0.65)}
                              aria-label={`Play ${word.meaning} slowly`}
                              className="px-2.5 py-1.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors whitespace-nowrap"
                            >
                              Slow
                            </button>
                          </div>
                        </div>

                        <div className="pt-1 flex justify-center">
                          <PitchContourSvg word={word} accentColor={accent} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="text-xs sm:text-sm text-[#B8B3AC] leading-relaxed">
                  <strong className="text-[#E6B84C]">Listening tip: </strong>
                  {item.tip}
                </p>
              </article>
            ))}
          </div>
        </div>
      ) : (
        /* Ear Training Quiz */
        <section
          aria-label="Ear training quiz"
          className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-5 sm:p-6 max-w-2xl mx-auto"
        >
          {activeRound && targetWord ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-[#9A948F] font-mono tabular-nums">
                <span>
                  Question {roundIdx + 1} / {rounds.length}
                </span>
                <span>
                  Score <strong className="text-[#2CE09B]">{score}</strong>
                </span>
              </div>

              <div className="text-center py-4 space-y-3">
                <p className="text-xs font-semibold text-[#9A948F]">
                  {PITCH_CATEGORY_META[activeRound.pair.category].label} · Listen carefully and pick the matching word
                </p>
                <div className="flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => speakJapanese(targetWord.jp)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#FF3366] hover:bg-[#FF4D79] text-white font-bold text-sm transition-colors whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Play Sound</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakJapanese(targetWord.jp, 0.65)}
                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-[#1A1C21] border border-[#2A2B31] text-sm font-bold text-[#E2DFD8] hover:border-[#6482FF] transition-colors whitespace-nowrap"
                  >
                    <span>Slow (0.65×)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeRound.pair.pair.map((option, idx) => {
                  const optIdx = idx as 0 | 1;
                  const isCorrectOpt = optIdx === activeRound.targetIndex;
                  const isSelected = pickedIdx === optIdx;
                  const reveal = pickedIdx !== null;

                  return (
                    <button
                      key={option.jp + idx}
                      type="button"
                      disabled={reveal}
                      onClick={() => handleAnswer(optIdx)}
                      className={`text-left rounded-2xl p-4 border transition-colors ${
                        reveal && isCorrectOpt
                          ? 'bg-[#0B291F] border-[#009966]'
                          : reveal && isSelected && !isCorrectOpt
                            ? 'bg-[#2B1620] border-[#FF3366]'
                            : 'bg-[#191B20] border-[#2A2B31] hover:border-[#6482FF]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-jp text-2xl font-extrabold text-[#E2DFD8]">
                            {option.jp}
                          </div>
                          <div className="text-sm font-bold text-[#E2DFD8] mt-1">
                            {option.meaning}
                          </div>
                          <div className="text-xs font-mono text-[#9A948F] mt-0.5">
                            {option.kana} · {option.romaji}
                          </div>
                        </div>
                        {reveal && isCorrectOpt && (
                          <CheckCircle2 className="w-5 h-5 text-[#2CE09B] shrink-0" />
                        )}
                        {reveal && isSelected && !isCorrectOpt && (
                          <XCircle className="w-5 h-5 text-[#FF6B91] shrink-0" />
                        )}
                      </div>

                      {reveal && (
                        <div className="mt-3 pt-2 border-t border-[#2A2B31] flex justify-center">
                          <PitchContourSvg
                            word={option}
                            accentColor={isCorrectOpt ? '#2CE09B' : '#6482FF'}
                          />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {pickedIdx !== null && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#2A2B31]">
                  <p className="text-xs sm:text-sm text-[#D0CCC4]">{activeRound.pair.tip}</p>
                  <button
                    type="button"
                    onClick={handleNextRound}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#6482FF] hover:bg-[#7A94FF] text-white font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>
                      {roundIdx + 1 < rounds.length ? 'Next Pair' : 'See Results'}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-6 space-y-4">
              <div className="font-mono text-4xl font-extrabold text-[#2CE09B] tabular-nums">
                {score} / {rounds.length}
              </div>
              <h2 className="text-xl font-extrabold text-[#E2DFD8]">Ear Training Complete!</h2>
              <p className="text-sm text-[#9A948F]">
                Consistent ear training makes long vowels, small っ pauses, and Tokyo pitch contours feel instinctive.
              </p>
              <div className="flex items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleStartQuiz}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF3366] hover:bg-[#FF4D79] text-white font-bold text-sm transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('explore')}
                  className="px-4 py-2.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-sm font-bold text-[#E2DFD8] hover:border-[#6482FF] transition-colors whitespace-nowrap"
                >
                  Review Diagrams
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
