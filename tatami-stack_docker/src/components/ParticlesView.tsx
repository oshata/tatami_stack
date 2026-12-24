import { useState } from 'react';
import {
  Check,
  Gauge,
  LayoutGrid,
  MessageSquareText,
  RotateCcw,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { SpeechRate } from '../types';
import {
  getShuffledParticleQuiz,
  PARTICLE_CARDS,
  ParticleCard,
  ParticleQuizItem,
} from '../data/particles';
import { speakJapanese } from '../utils/speech';

interface ParticlesViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

type ParticlesTab = 'cards' | 'quiz';
type CardFilter = 'all' | 'particle' | 'phrase';

export default function ParticlesView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: ParticlesViewProps) {
  const [tab, setTab] = useState<ParticlesTab>('cards');
  const [filter, setFilter] = useState<CardFilter>('all');
  const [activeCardId, setActiveCardId] = useState<string>(PARTICLE_CARDS[0].id);

  // Quiz state
  const [questions, setQuestions] = useState<ParticleQuizItem[]>(() => getShuffledParticleQuiz());
  const [quizIndex, setQuizIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const visibleCards: ParticleCard[] =
    filter === 'all'
      ? PARTICLE_CARDS
      : PARTICLE_CARDS.filter((c) => c.category === filter);

  const selectedCard =
    visibleCards.find((c) => c.id === activeCardId) ?? visibleCards[0] ?? PARTICLE_CARDS[0];

  const currentQ = questions[quizIndex] ?? null;

  const restartQuiz = () => {
    setQuestions(getShuffledParticleQuiz());
    setQuizIndex(0);
    setSelected(null);
    setScore(0);
    setCompleted(false);
  };

  const handleSelectQuizOption = (opt: string) => {
    if (!currentQ || selected) return;
    setSelected(opt);
    onRecordActivity();
    speakJapanese(currentQ.fullSentence);
    if (opt === currentQ.correctAnswer) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex < questions.length - 1) {
      setQuizIndex((q) => q + 1);
      setSelected(null);
    } else {
      setCompleted(true);
    }
  };

  return (
    <div className="w-full max-w-4xl px-2 sm:px-4" data-testid="particles-view">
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

        <button
          type="button"
          onClick={onCycleSpeechRate}
          aria-label={`Change audio speed (currently ${speechRate}x)`}
          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-colors ${
            speechRate === 0.7
              ? 'bg-[#2B1620] border-[#FF3366]/70 text-[#FF6B91]'
              : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
          }`}
        >
          <Gauge className="w-3.5 h-3.5" />
          <span>{speechRate.toFixed(1)}×</span>
        </button>
      </div>

      {/* Header */}
      <header className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#2A2211] border border-[#E6B84C]/50 text-[#E6B84C] flex items-center justify-center shrink-0">
            <MessageSquareText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#E2DFD8] tracking-tight">
              Core Particles &amp; Everyday Phrases
            </h1>
            <p className="text-xs sm:text-sm text-[#9A948F]">
              Master the 10 essential N5 particles and practice them in real fill-in-the-blank
              sentences.
            </p>
          </div>
        </div>

        {/* Mode Switch */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#131417] border border-[#2A2B31] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('cards')}
            aria-pressed={tab === 'cards'}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              tab === 'cards'
                ? 'bg-[#2D1B8F] text-white'
                : 'text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            Study Guide (16)
          </button>
          <button
            type="button"
            onClick={() => setTab('quiz')}
            aria-pressed={tab === 'quiz'}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              tab === 'quiz'
                ? 'bg-[#2D1B8F] text-white'
                : 'text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            Fill-in-the-Blank Quiz
          </button>
        </div>
      </header>

      {tab === 'cards' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start" data-testid="particles-study">
          {/* Left selector list */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All (16)' },
                  { id: 'particle', label: 'Particles (10)' },
                  { id: 'phrase', label: 'Phrases (6)' },
                ] as { id: CardFilter; label: string }[]
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                    filter === f.id
                      ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                      : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
              {visibleCards.map((card) => {
                const active = card.id === selectedCard.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setActiveCardId(card.id);
                      onRecordActivity();
                    }}
                    aria-pressed={active}
                    className={`text-left p-3 rounded-2xl border transition-colors ${
                      active
                        ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                        : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF]/50'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-jp text-2xl font-bold text-[#E2DFD8]">
                        {card.symbol}
                      </span>
                      <span className="text-xs font-mono text-[#6482FF]">{card.romaji}</span>
                    </div>
                    <div className="text-[11px] text-[#9A948F] mt-1 line-clamp-1">
                      {card.role}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right detail stage */}
          <div className="lg:col-span-7 bg-[#131417] border border-[#2A2B31] rounded-3xl p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#E6B84C] capitalize">
                  {selectedCard.category === 'particle' ? 'Core N5 Particle' : 'Everyday Phrase'}
                </div>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="font-jp text-5xl font-bold text-[#E2DFD8]">
                    {selectedCard.symbol}
                  </span>
                  <span className="text-xl font-mono font-bold text-[#6482FF]">
                    {selectedCard.romaji}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => speakJapanese(selectedCard.examples[0]?.japanese ?? selectedCard.symbol)}
                aria-label={`Play example for ${selectedCard.symbol}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#2A2B31] bg-[#1A1C21] text-xs font-semibold text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
              >
                <Volume2 className="w-4 h-4 text-[#6482FF]" />
                <span>Hear Example</span>
              </button>
            </div>

            {selectedCard.pronunciationNote && (
              <div className="mt-3 text-xs font-medium text-[#FF6B91]">
                {selectedCard.pronunciationNote}
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-[#2A2B31] space-y-3">
              <div>
                <div className="text-xs font-bold text-[#9A948F]">Role</div>
                <div className="text-base font-bold text-[#E2DFD8] mt-0.5">
                  {selectedCard.role}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-[#9A948F]">Pattern</div>
                <div className="mt-1 px-3.5 py-2.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] font-jp text-sm font-semibold text-[#E2DFD8]">
                  {selectedCard.pattern}
                </div>
              </div>

              <p className="text-sm text-[#9A948F] leading-relaxed">{selectedCard.tip}</p>
            </div>

            <div className="mt-5 pt-4 border-t border-[#2A2B31]">
              <div className="text-xs font-bold text-[#9A948F] mb-2.5">
                Spoken examples (tap to hear)
              </div>
              <div className="space-y-2.5">
                {selectedCard.examples.map((ex, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => speakJapanese(ex.japanese)}
                    className="w-full text-left p-3.5 rounded-2xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-jp text-lg font-bold text-[#E2DFD8]">
                        {ex.japanese}
                      </div>
                      <div className="text-xs font-mono text-[#6482FF] mt-0.5">{ex.romaji}</div>
                      <div className="text-xs text-[#9A948F] mt-0.5">{ex.english}</div>
                    </div>
                    <Volume2 className="w-4 h-4 text-[#6482FF] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-xl mx-auto" data-testid="particles-quiz">
          {completed ? (
            <div className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-7 text-center shadow-2xl">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#0B291F] border border-[#009966]/60 text-[#2CE09B] mb-3">
                <Trophy className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-extrabold text-[#E2DFD8]">Particle Quiz Complete</h2>
              <p className="text-sm text-[#9A948F] mt-1 font-mono tabular-nums">
                Score {score} / {questions.length} (
                {Math.round((score / Math.max(1, questions.length)) * 100)}%)
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={restartQuiz}
                  className="px-6 py-3 rounded-xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] transition-colors inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Try Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('cards')}
                  className="px-5 py-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#E2DFD8] font-bold text-sm hover:border-[#6482FF] transition-colors"
                >
                  Review Guide
                </button>
              </div>
            </div>
          ) : (
            currentQ && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-[#9A948F] tabular-nums px-1">
                  <span>Fill in the missing particle</span>
                  <span>
                    {quizIndex + 1} / {questions.length} · Score {score}
                  </span>
                </div>

                <div className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-6 sm:p-8 text-center shadow-xl">
                  <div className="text-sm font-medium text-[#9A948F] mb-4">
                    &ldquo;{currentQ.english}&rdquo;
                  </div>

                  <div className="font-jp text-2xl sm:text-4xl font-bold text-[#E2DFD8] leading-relaxed flex flex-wrap items-center justify-center gap-1.5">
                    <span>{currentQ.beforeBlank}</span>
                    <span
                      data-testid="particle-blank"
                      className={`inline-flex items-center justify-center min-w-[2.75rem] px-2.5 py-1 rounded-xl border-2 font-jp ${
                        selected
                          ? selected === currentQ.correctAnswer
                            ? 'bg-[#0B291F] border-[#009966] text-[#2CE09B]'
                            : 'bg-[#2B121B] border-[#FF3366] text-[#FF6B91]'
                          : 'bg-[#1A1C21] border-dashed border-[#6482FF] text-[#6482FF]'
                      }`}
                    >
                      {selected ? currentQ.correctAnswer : '？'}
                    </span>
                    <span>{currentQ.afterBlank}</span>
                  </div>

                  {selected && (
                    <div
                      data-testid="particle-explanation"
                      className="mt-5 pt-4 border-t border-[#2A2B31] space-y-2.5"
                    >
                      <div className="text-xs font-mono text-[#6482FF]">{currentQ.romaji}</div>
                      <p className="text-sm text-[#E2DFD8]">{currentQ.explanation}</p>
                      <button
                        type="button"
                        onClick={() => speakJapanese(currentQ.fullSentence)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs font-semibold text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" />
                        <span>Replay Full Sentence</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {currentQ.options.map((opt, idx) => {
                    const isPicked = selected === opt;
                    const isRight = opt === currentQ.correctAnswer;
                    let cls =
                      'bg-[#131417] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF] hover:bg-[#1A1C21]';
                    if (selected) {
                      if (isRight) cls = 'bg-[#0B291F] border-[#009966] text-[#2CE09B]';
                      else if (isPicked) cls = 'bg-[#2B121B] border-[#FF3366] text-[#FF6B91]';
                      else cls = 'bg-[#131417] border-[#2A2B31] text-[#9A948F] opacity-40';
                    }

                    return (
                      <button
                        key={`${opt}-${idx}`}
                        type="button"
                        disabled={Boolean(selected)}
                        onClick={() => handleSelectQuizOption(opt)}
                        className={`relative p-4 rounded-2xl border-2 font-jp text-3xl font-bold transition-all flex items-center justify-center ${cls}`}
                      >
                        <span>{opt}</span>
                        {selected && isRight && (
                          <Check className="w-5 h-5 absolute right-3.5 text-[#2CE09B]" />
                        )}
                        {selected && isPicked && !isRight && (
                          <X className="w-5 h-5 absolute right-3.5 text-[#FF6B91]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selected && (
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="w-full py-3.5 rounded-xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] transition-colors shadow-lg"
                  >
                    {quizIndex === questions.length - 1 ? 'See Results' : 'Next Sentence'}
                  </button>
                )}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
