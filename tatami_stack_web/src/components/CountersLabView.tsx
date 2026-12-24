import { useState } from 'react';
import {
  CheckCircle2,
  Gauge,
  LayoutGrid,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  COUNTER_DRILL_QUESTIONS,
  COUNTER_GROUPS,
  SoundChangeType,
} from '../data/countersLab';
import { SpeechRate } from '../types';
import { speakJapanese } from '../utils/speech';

interface CountersLabViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

const CHANGE_BADGE: Record<SoundChangeType, { label: string; className: string }> = {
  normal: {
    label: 'Regular',
    className: 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F]',
  },
  sokuon: {
    label: 'Sokuon (っ)',
    className: 'bg-[#2B1620] border-[#FF3366]/60 text-[#FF6B91]',
  },
  rendaku: {
    label: 'Rendaku (Voicing)',
    className: 'bg-[#2A2211] border-[#E6B84C]/60 text-[#E6B84C]',
  },
  irregular: {
    label: 'Irregular',
    className: 'bg-[#1D233A] border-[#6482FF]/60 text-[#7B96FF]',
  },
};

export default function CountersLabView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: CountersLabViewProps) {
  const [tab, setTab] = useState<'explore' | 'drill'>('explore');
  const [selectedId, setSelectedId] = useState<string>(COUNTER_GROUPS[0].id);
  const [quantity, setQuantity] = useState<number>(3);

  // Drill state
  const [drillIdx, setDrillIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [drillFinished, setDrillFinished] = useState(false);

  const activeGroup =
    COUNTER_GROUPS.find((c) => c.id === selectedId) ?? COUNTER_GROUPS[0];
  const activeEntry =
    activeGroup.quantities.find((q) => q.n === quantity) ?? activeGroup.quantities[0];
  const badge = CHANGE_BADGE[activeEntry.change];

  const currentQuestion = COUNTER_DRILL_QUESTIONS[drillIdx];

  const handleSelectQuantity = (n: number) => {
    const clamped = Math.max(1, Math.min(10, n));
    setQuantity(clamped);
    const entry = activeGroup.quantities.find((q) => q.n === clamped);
    if (entry) {
      speakJapanese(entry.kana);
    }
  };

  const handleAnswerDrill = (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    const isCorrect = optionIdx === currentQuestion.correctIndex;
    if (isCorrect) {
      setScore((s) => s + 1);
    }
    onRecordActivity();
    const chosen = currentQuestion.options[currentQuestion.correctIndex];
    speakJapanese(chosen.kana);
  };

  const handleNextQuestion = () => {
    if (drillIdx + 1 >= COUNTER_DRILL_QUESTIONS.length) {
      setDrillFinished(true);
    } else {
      setDrillIdx((i) => i + 1);
      setSelectedOption(null);
    }
  };

  const resetDrill = () => {
    setDrillIdx(0);
    setSelectedOption(null);
    setScore(0);
    setDrillFinished(false);
  };

  return (
    <div className="w-full max-w-5xl px-2 sm:px-4 pb-10" data-testid="counters-lab-view">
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

        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-[#131417] border border-[#2A2B31]">
            <button
              type="button"
              onClick={() => setTab('explore')}
              aria-pressed={tab === 'explore'}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                tab === 'explore'
                  ? 'bg-[#0B291F] text-[#2CE09B]'
                  : 'text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              Explore &amp; Sound Rules
            </button>
            <button
              type="button"
              onClick={() => setTab('drill')}
              aria-pressed={tab === 'drill'}
              data-testid="counters-drill-tab"
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                tab === 'drill'
                  ? 'bg-[#2B1620] text-[#FF6B91]'
                  : 'text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              Shop &amp; Café Drill ({COUNTER_DRILL_QUESTIONS.length})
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
          Japanese Counters Lab
        </h1>
        <p className="text-sm text-[#9A948F] mt-1">
          Master 8 everyday counters, spot rendaku &amp; sokuon sound changes instantly, and drill real shop &amp; restaurant orders.
        </p>
      </div>

      {tab === 'explore' ? (
        <div className="space-y-5">
          {/* 8 Counter Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {COUNTER_GROUPS.map((group) => {
              const active = group.id === activeGroup.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(group.id);
                    const entry = group.quantities.find((q) => q.n === quantity);
                    if (entry) speakJapanese(entry.kana);
                  }}
                  aria-pressed={active}
                  data-testid={`counter-card-${group.id}`}
                  className={`text-left p-3.5 rounded-2xl border transition-all ${
                    active
                      ? 'bg-[#1D233A] border-[#6482FF] shadow-md'
                      : 'bg-[#131417] border-[#2A2B31] hover:border-[#4A4D58]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-jp text-2xl font-extrabold text-[#E2DFD8]">
                      {group.suffix}
                    </span>
                    <span className="text-lg" aria-hidden="true">
                      {group.itemSymbol}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-[#E2DFD8] mt-1.5">{group.title}</div>
                  <div className="text-[11px] text-[#9A948F] line-clamp-1 mt-0.5">
                    {group.usedFor}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Quantity Playground */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-7 bg-[#131417] border border-[#2A2B31] rounded-2xl p-5 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-[#6482FF]">{activeGroup.title}</span>
                  <h2 className="text-lg font-extrabold text-[#E2DFD8] mt-0.5">
                    Used for: <span className="font-normal text-[#9A948F]">{activeGroup.usedFor}</span>
                  </h2>
                </div>

                {/* Quantity Stepper */}
                <div className="inline-flex items-center gap-2 bg-[#1A1C21] border border-[#2A2B31] rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => handleSelectQuantity(quantity - 1)}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="p-1.5 rounded-lg text-[#E2DFD8] hover:bg-[#2A2B31] disabled:opacity-35 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span
                    data-testid="counter-quantity-value"
                    className="w-7 text-center font-mono font-extrabold text-sm text-[#E2DFD8] tabular-nums"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectQuantity(quantity + 1)}
                    disabled={quantity >= 10}
                    aria-label="Increase quantity"
                    className="p-1.5 rounded-lg text-[#E2DFD8] hover:bg-[#2A2B31] disabled:opacity-35 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Visual Item Display + Big Reading Card */}
              <div className="rounded-2xl bg-[#191B20] border border-[#2E3038] p-5 text-center space-y-3">
                <div
                  className="flex flex-wrap items-center justify-center gap-2 min-h-[40px]"
                  aria-label={`${quantity} visual items`}
                >
                  {Array.from({ length: quantity }).map((_, i) => (
                    <span key={i} className="text-2xl sm:text-3xl select-none">
                      {activeGroup.itemSymbol}
                    </span>
                  ))}
                </div>

                <div data-testid="counter-active-reading">
                  <div className="font-jp text-4xl sm:text-5xl font-extrabold text-[#E2DFD8]">
                    {activeEntry.kanji}
                  </div>
                  <div className="font-jp text-xl font-bold text-[#FF6B91] mt-1">
                    {activeEntry.kana}
                  </div>
                  <div className="text-sm font-mono text-[#9A948F] mt-0.5">
                    {activeEntry.romaji}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <span
                    className={`px-2.5 py-1 rounded-lg border text-xs font-bold ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                  {activeEntry.note && (
                    <span className="text-xs text-[#E2DFD8]/85">{activeEntry.note}</span>
                  )}
                  <button
                    type="button"
                    onClick={() => speakJapanese(activeEntry.kana)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#212438] border border-[#6482FF]/60 text-xs font-bold text-[#E2DFD8] hover:bg-[#2B304D] transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" />
                    <span>Listen</span>
                  </button>
                </div>
              </div>

              {/* Pattern Rule + Real Example Sentence */}
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-[#1A1C22] border border-[#2A2B31] text-xs text-[#E2DFD8] leading-relaxed">
                  <span className="font-bold text-[#2CE09B] mr-1.5">Pattern Tip:</span>
                  {activeGroup.ruleSummary}
                </div>

                <div className="p-3.5 rounded-xl bg-[#1A1C22] border border-[#2A2B31] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[#9A948F] uppercase tracking-wider">
                      In a real sentence
                    </div>
                    <div className="font-jp text-base font-bold text-[#E2DFD8] mt-0.5">
                      {activeGroup.exampleSentence.jp}
                    </div>
                    <div className="text-xs text-[#9A948F] mt-0.5">
                      {activeGroup.exampleSentence.en} ·{' '}
                      <span className="font-mono">{activeGroup.exampleSentence.romaji}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(activeGroup.exampleSentence.kana)}
                    aria-label="Listen to example sentence"
                    className="p-2.5 rounded-xl bg-[#212438] border border-[#6482FF]/60 text-[#6482FF] hover:text-white shrink-0 transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* Right: Complete 1–10 Sound Change Reference Table */}
            <aside className="lg:col-span-5 bg-[#131417] border border-[#2A2B31] rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-[#E2DFD8]">
                  1–10 Chart ({activeGroup.suffix})
                </h3>
                <span className="text-[11px] text-[#9A948F]">Tap any row to hear</span>
              </div>

              <div className="space-y-1.5">
                {activeGroup.quantities.map((row) => {
                  const selected = row.n === quantity;
                  const isSpecial = row.change !== 'normal';
                  return (
                    <button
                      key={row.n}
                      type="button"
                      onClick={() => handleSelectQuantity(row.n)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition-colors ${
                        selected
                          ? 'bg-[#212438] border-[#6482FF]'
                          : 'bg-[#191B20] border-[#2A2B31] hover:border-[#4A4D58]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-5 text-xs font-mono font-bold text-[#9A948F] tabular-nums">
                          {row.n}
                        </span>
                        <span className="font-jp font-bold text-base text-[#E2DFD8]">
                          {row.kanji}
                        </span>
                        <span
                          className={`font-jp text-sm font-semibold ${
                            isSpecial ? 'text-[#FF6B91]' : 'text-[#E2DFD8]/85'
                          }`}
                        >
                          {row.kana}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-mono text-[#9A948F]">{row.romaji}</span>
                        {isSpecial && (
                          <span
                            className={`w-2 h-2 rounded-full ${
                              row.change === 'sokuon'
                                ? 'bg-[#FF3366]'
                                : row.change === 'rendaku'
                                  ? 'bg-[#E6B84C]'
                                  : 'bg-[#6482FF]'
                            }`}
                            title={CHANGE_BADGE[row.change].label}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>
          </div>
        </div>
      ) : drillFinished ? (
        <section
          data-testid="counters-drill-summary"
          className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-8 text-center space-y-4 max-w-xl mx-auto"
        >
          <Sparkles className="w-10 h-10 text-[#2CE09B] mx-auto" />
          <h2 className="text-2xl font-extrabold text-[#E2DFD8]">Shop &amp; Café Drill Complete!</h2>
          <p className="text-base text-[#9A948F]">
            You scored{' '}
            <strong className="text-[#2CE09B] font-mono">
              {score} / {COUNTER_DRILL_QUESTIONS.length}
            </strong>{' '}
            on real-world Japanese counters.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={resetDrill}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF3366] hover:bg-[#FF4D79] text-white font-bold text-sm transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Drill Again</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('explore')}
              className="px-5 py-2.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-sm font-bold text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
            >
              Back to Chart
            </button>
          </div>
        </section>
      ) : (
        <section
          data-testid="counters-drill-stage"
          className="max-w-2xl mx-auto bg-[#131417] border border-[#2A2B31] rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between text-xs text-[#9A948F] font-mono">
            <span>
              Scenario {drillIdx + 1} / {COUNTER_DRILL_QUESTIONS.length} · {currentQuestion.scene}
            </span>
            <span className="text-[#2CE09B] font-bold">Score: {score}</span>
          </div>

          <div>
            <span className="inline-block px-2.5 py-1 rounded-lg bg-[#1D233A] border border-[#6482FF]/50 text-xs font-bold text-[#6482FF] mb-2">
              Target: {currentQuestion.itemLabel}
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#E2DFD8]">
              {currentQuestion.prompt}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQuestion.correctIndex;
              let btnStyle =
                'bg-[#191B20] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF]';
              if (selectedOption !== null) {
                if (isCorrect) {
                  btnStyle = 'bg-[#0B291F] border-[#009966] text-[#2CE09B]';
                } else if (isSelected) {
                  btnStyle = 'bg-[#2B1620] border-[#FF3366] text-[#FF6B91]';
                } else {
                  btnStyle = 'bg-[#191B20] border-[#2A2B31] text-[#9A948F] opacity-60';
                }
              }

              return (
                <button
                  key={`${opt.kana}-${idx}`}
                  type="button"
                  disabled={selectedOption !== null}
                  onClick={() => handleAnswerDrill(idx)}
                  data-testid={`counter-drill-option-${idx}`}
                  className={`p-4 rounded-xl border text-left transition-all ${btnStyle}`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-jp text-2xl font-extrabold">{opt.kanji}</span>
                    <span className="text-xs font-mono opacity-80">{opt.romaji}</span>
                  </div>
                  <div className="font-jp text-sm font-semibold mt-1">{opt.kana}</div>
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="p-4 rounded-xl bg-[#1A1C22] border border-[#2A2B31] space-y-3">
              <div className="flex items-start gap-2.5">
                {selectedOption === currentQuestion.correctIndex ? (
                  <CheckCircle2 className="w-5 h-5 text-[#2CE09B] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-[#FF6B91] shrink-0 mt-0.5" />
                )}
                <p className="text-xs sm:text-sm text-[#E2DFD8] leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-4 py-2 rounded-xl bg-[#FF3366] hover:bg-[#FF4D79] text-white font-bold text-xs sm:text-sm transition-colors"
                >
                  {drillIdx + 1 >= COUNTER_DRILL_QUESTIONS.length
                    ? 'Finish Drill'
                    : 'Next Scenario'}
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
