import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Gauge,
  LayoutGrid,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  buildRegisterDrill,
  REGISTER_META,
  RegisterDrillQuestion,
  RegisterKey,
  SPEECH_EXPRESSIONS,
  SPEECH_SITUATION_META,
  SpeechSituation,
} from '../data/speechRegisters';
import { SpeechRate } from '../types';
import { speakJapanese } from '../utils/speech';

interface SpeechRegistersViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

type ModeTab = 'compare' | 'drill';

const REGISTERS: RegisterKey[] = ['casual', 'polite', 'formal'];

const REGISTER_STYLES: Record<RegisterKey, { border: string; accent: string }> = {
  casual: { border: 'border-[#E6B84C]/45', accent: 'text-[#E6B84C]' },
  polite: { border: 'border-[#6482FF]/50', accent: 'text-[#6482FF]' },
  formal: { border: 'border-[#FF3366]/45', accent: 'text-[#FF6B91]' },
};

export default function SpeechRegistersView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: SpeechRegistersViewProps) {
  const [mode, setMode] = useState<ModeTab>('compare');
  const [situation, setSituation] = useState<SpeechSituation | 'all'>('all');

  // Drill state
  const [questions, setQuestions] = useState<RegisterDrillQuestion[]>(() =>
    buildRegisterDrill(10)
  );
  const [qIdx, setQIdx] = useState(0);
  const [pickedReg, setPickedReg] = useState<RegisterKey | null>(null);
  const [score, setScore] = useState(0);

  const filteredExpressions = useMemo(
    () =>
      situation === 'all'
        ? SPEECH_EXPRESSIONS
        : SPEECH_EXPRESSIONS.filter((e) => e.situation === situation),
    [situation]
  );

  const isDrillDone = qIdx >= questions.length;
  const activeQuestion = !isDrillDone ? questions[qIdx] : null;

  const handleStartDrill = () => {
    setQuestions(buildRegisterDrill(10));
    setQIdx(0);
    setPickedReg(null);
    setScore(0);
    setMode('drill');
  };

  const handlePickChoice = (reg: RegisterKey, kana: string) => {
    if (!activeQuestion || pickedReg !== null) return;
    setPickedReg(reg);
    speakJapanese(kana);
    if (reg === activeQuestion.targetRegister) {
      setScore((s) => s + 1);
      onRecordActivity();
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
              onClick={() => setMode('compare')}
              aria-pressed={mode === 'compare'}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                mode === 'compare'
                  ? 'bg-[#212438] text-[#E2DFD8]'
                  : 'text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              Side-by-Side Guide
            </button>
            <button
              type="button"
              onClick={handleStartDrill}
              aria-pressed={mode === 'drill'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                mode === 'drill'
                  ? 'bg-[#2B1620] text-[#FF6B91]'
                  : 'text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Register Drill (10)</span>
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
          Polite vs. Casual Speech Lab
        </h1>
        <p className="text-sm text-[#9A948F] mt-1">
          See how the same Japanese expression shifts across close friends (Casual), everyday conversation (Polite), and shops/hotels (Keigo).
        </p>
      </div>

      {mode === 'compare' ? (
        <div className="space-y-4">
          {/* Situation Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'greetings', 'daily', 'requests', 'shop'] as const).map((sit) => {
              const active = situation === sit;
              const label =
                sit === 'all'
                  ? `All (${SPEECH_EXPRESSIONS.length})`
                  : SPEECH_SITUATION_META[sit].label;
              return (
                <button
                  key={sit}
                  type="button"
                  onClick={() => setSituation(sit)}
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

          {/* 3-Register Legend Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {REGISTERS.map((reg) => (
              <div
                key={reg}
                className="bg-[#131417] border border-[#2A2B31] rounded-xl px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className={`font-bold ${REGISTER_STYLES[reg].accent}`}>
                    {REGISTER_META[reg].label}
                  </span>
                  <span className="font-jp text-[#9A948F]">{REGISTER_META[reg].jpLabel}</span>
                </div>
                <p className="text-[#9A948F] mt-0.5">{REGISTER_META[reg].audience}</p>
              </div>
            ))}
          </div>

          {/* Expressions Comparison Cards */}
          <div className="space-y-3.5">
            {filteredExpressions.map((expr) => (
              <article
                key={expr.id}
                className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-base sm:text-lg font-extrabold text-[#E2DFD8]">
                    {expr.intent}
                  </h2>
                  <span className="text-xs text-[#9A948F]">
                    {SPEECH_SITUATION_META[expr.situation].label}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {REGISTERS.map((reg) => {
                    const variant = expr[reg];
                    return (
                      <div
                        key={reg}
                        className={`rounded-xl bg-[#191B20] border ${REGISTER_STYLES[reg].border} p-3.5 flex flex-col justify-between gap-2`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-bold ${REGISTER_STYLES[reg].accent}`}>
                            {REGISTER_META[reg].label}
                          </span>
                          <button
                            type="button"
                            onClick={() => speakJapanese(variant.kana || variant.jp)}
                            aria-label={`Play ${REGISTER_META[reg].label} Japanese for ${expr.intent}`}
                            className="p-1.5 rounded-lg bg-[#131417] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div>
                          <p className="font-jp text-lg font-bold text-[#E2DFD8] leading-snug">
                            {variant.jp}
                          </p>
                          <p className="text-xs font-mono text-[#9A948F] mt-0.5">
                            {variant.romaji}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="text-xs sm:text-sm text-[#B8B3AC] leading-relaxed">
                  {expr.contextNote}
                </p>
              </article>
            ))}
          </div>
        </div>
      ) : (
        /* Register Switcher Drill */
        <section
          aria-label="Speech register drill"
          className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-5 sm:p-6 max-w-2xl mx-auto"
        >
          {activeQuestion ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-[#9A948F] font-mono tabular-nums">
                <span>
                  Question {qIdx + 1} / {questions.length}
                </span>
                <span>
                  Score <strong className="text-[#2CE09B]">{score}</strong>
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#6482FF]">
                  Pick the natural phrasing for this situation
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#E2DFD8] mt-1">
                  {activeQuestion.prompt}
                </h2>
              </div>

              <div className="space-y-2.5">
                {activeQuestion.choices.map((ch) => {
                  const isTarget = ch.register === activeQuestion.targetRegister;
                  const isPicked = pickedReg === ch.register;
                  const reveal = pickedReg !== null;

                  return (
                    <button
                      key={ch.register}
                      type="button"
                      disabled={reveal}
                      onClick={() => handlePickChoice(ch.register, ch.variant.kana || ch.variant.jp)}
                      className={`w-full text-left rounded-2xl p-4 border transition-colors ${
                        reveal && isTarget
                          ? 'bg-[#0B291F] border-[#009966]'
                          : reveal && isPicked && !isTarget
                            ? 'bg-[#2B1620] border-[#FF3366]'
                            : 'bg-[#191B20] border-[#2A2B31] hover:border-[#6482FF]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-jp text-lg font-bold text-[#E2DFD8]">
                            {ch.variant.jp}
                          </p>
                          <p className="text-xs font-mono text-[#9A948F] mt-0.5">
                            {ch.variant.romaji}
                            {reveal && (
                              <span className="ml-2 text-[#E6B84C]">
                                · {REGISTER_META[ch.register].label} ({REGISTER_META[ch.register].jpLabel})
                              </span>
                            )}
                          </p>
                        </div>
                        {reveal && isTarget && (
                          <CheckCircle2 className="w-5 h-5 text-[#2CE09B] shrink-0" />
                        )}
                        {reveal && isPicked && !isTarget && (
                          <XCircle className="w-5 h-5 text-[#FF6B91] shrink-0" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {pickedReg !== null && (
                <div className="pt-3 border-t border-[#2A2B31] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-[#D0CCC4]">
                    {activeQuestion.expression.contextNote}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQIdx((i) => i + 1);
                      setPickedReg(null);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#6482FF] hover:bg-[#7A94FF] text-white font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>
                      {qIdx + 1 < questions.length ? 'Next Question' : 'Finish Drill'}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-6 space-y-4">
              <div className="font-mono text-4xl font-extrabold text-[#2CE09B] tabular-nums">
                {score} / {questions.length}
              </div>
              <h2 className="text-xl font-extrabold text-[#E2DFD8]">
                Speech Register Drill Complete!
              </h2>
              <p className="text-sm text-[#9A948F]">
                When in doubt in Japan, Polite (です / ます) is always warm and respectful.
              </p>
              <div className="flex items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleStartDrill}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF3366] hover:bg-[#FF4D79] text-white font-bold text-sm transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Drill Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('compare')}
                  className="px-4 py-2.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-sm font-bold text-[#E2DFD8] hover:border-[#6482FF] transition-colors whitespace-nowrap"
                >
                  Back to Guide
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
