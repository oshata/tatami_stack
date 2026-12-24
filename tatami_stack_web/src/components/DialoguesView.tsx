import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Gauge,
  LayoutGrid,
  MessageCircle,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  DIALOGUE_SCENARIOS,
  DialogueChoice,
  DialogueScenario,
} from '../data/dialogues';
import { SpeechRate } from '../types';
import { speakJapanese } from '../utils/speech';

interface DialoguesViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

interface CompletedTurn {
  turnId: string;
  staffJp: string;
  staffKana: string;
  staffEn: string;
  userChoice: DialogueChoice;
}

export default function DialoguesView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: DialoguesViewProps) {
  const [selectedId, setSelectedId] = useState<string>(DIALOGUE_SCENARIOS[0].id);
  const [turnIndex, setTurnIndex] = useState(0);
  const [history, setHistory] = useState<CompletedTurn[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<DialogueChoice | null>(null);
  const [showReading, setShowReading] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [completedScenarios, setCompletedScenarios] = useState<string[]>([]);

  const scenario: DialogueScenario = useMemo(
    () => DIALOGUE_SCENARIOS.find((s) => s.id === selectedId) ?? DIALOGUE_SCENARIOS[0],
    [selectedId]
  );

  const isFinished = turnIndex >= scenario.turns.length;
  const activeTurn = !isFinished ? scenario.turns[turnIndex] : null;

  const handleSelectScenario = (id: string) => {
    setSelectedId(id);
    setTurnIndex(0);
    setHistory([]);
    setSelectedChoice(null);
  };

  const handleRestart = () => {
    setTurnIndex(0);
    setHistory([]);
    setSelectedChoice(null);
  };

  const handlePickChoice = (choice: DialogueChoice) => {
    if (!activeTurn) return;
    setSelectedChoice(choice);
    speakJapanese(choice.kana || choice.jp);

    if (choice.isCorrect) {
      onRecordActivity();
    }
  };

  const handleContinueTurn = () => {
    if (!activeTurn || !selectedChoice || !selectedChoice.isCorrect) return;

    const nextHistory: CompletedTurn[] = [
      ...history,
      {
        turnId: activeTurn.id,
        staffJp: activeTurn.jp,
        staffKana: activeTurn.kana,
        staffEn: activeTurn.en,
        userChoice: selectedChoice,
      },
    ];
    setHistory(nextHistory);
    setSelectedChoice(null);

    const nextIdx = turnIndex + 1;
    setTurnIndex(nextIdx);
    if (nextIdx >= scenario.turns.length) {
      setCompletedScenarios((prev) =>
        prev.includes(scenario.id) ? prev : [...prev, scenario.id]
      );
    }
  };

  // Deterministically order choices per turn so the correct option isn't always first
  const orderedChoices = useMemo(() => {
    if (!activeTurn) return [];
    const shift = (scenario.id.charCodeAt(0) + turnIndex) % activeTurn.choices.length;
    return [
      ...activeTurn.choices.slice(shift),
      ...activeTurn.choices.slice(0, shift),
    ];
  }, [activeTurn, scenario.id, turnIndex]);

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
          <button
            type="button"
            onClick={() => setShowReading((v) => !v)}
            aria-pressed={showReading}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
              showReading
                ? 'bg-[#212438] border-[#6482FF]/70 text-[#E2DFD8]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            {showReading ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Kana &amp; Romaji</span>
          </button>

          <button
            type="button"
            onClick={() => setShowEnglish((v) => !v)}
            aria-pressed={showEnglish}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
              showEnglish
                ? 'bg-[#212438] border-[#6482FF]/70 text-[#E2DFD8]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            {showEnglish ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Translations</span>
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

      {/* Title */}
      <div className="mb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
          Real-World Travel Dialogues
        </h1>
        <p className="text-sm text-[#9A948F] mt-1">
          Practice authentic Japanese conversations turn-by-turn across 7 everyday travel scenes.
        </p>
      </div>

      {/* Two-column layout: Scenario Picker + Active Conversation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Scenario Picker */}
        <aside className="lg:col-span-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#9A948F] px-1">
            <span>Choose a Scene</span>
            <span className="font-mono tabular-nums">
              {completedScenarios.length} / {DIALOGUE_SCENARIOS.length} done
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            {DIALOGUE_SCENARIOS.map((sc) => {
              const active = sc.id === scenario.id;
              const done = completedScenarios.includes(sc.id);
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleSelectScenario(sc.id)}
                  className={`text-left rounded-2xl p-3.5 border transition-colors ${
                    active
                      ? 'bg-[#1C2030] border-[#6482FF] text-[#E2DFD8]'
                      : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:border-[#4A4D58] hover:text-[#E2DFD8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#E2DFD8]">{sc.title}</span>
                    <span className="font-jp text-sm font-bold text-[#FF6B91]">
                      {sc.jpTitle}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-[#9A948F]">
                    <span>{sc.setting}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sc.difficulty}</span>
                    {done && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#2CE09B] font-semibold">Completed</span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Conversation Stage */}
        <section
          aria-label="Active dialogue conversation"
          className="lg:col-span-8 bg-[#131417] border border-[#2A2B31] rounded-2xl p-4 sm:p-6"
        >
          {/* Scene Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#2A2B31]">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#9A948F]">
                <span>{scenario.setting}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#6482FF] font-semibold">
                  Turn {Math.min(turnIndex + 1, scenario.turns.length)} of {scenario.turns.length}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#E2DFD8] mt-0.5">
                {scenario.title}{' '}
                <span className="font-jp text-[#FF6B91] font-bold ml-1">{scenario.jpTitle}</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>
          </div>

          {/* Completed Transcript History */}
          {history.length > 0 && (
            <div className="mt-4 space-y-3 pb-4 border-b border-[#2A2B31]/80" data-testid="dialogue-transcript">
              {history.map((item) => (
                <div key={item.turnId} className="space-y-2">
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => speakJapanese(item.staffKana || item.staffJp)}
                      aria-label={`Play staff line: ${item.staffEn}`}
                      className="mt-0.5 w-7 h-7 rounded-lg bg-[#1A1C21] border border-[#2A2B31] text-[#6482FF] hover:border-[#6482FF] flex items-center justify-center shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="text-sm">
                      <p className="font-jp text-[#E2DFD8]/85 font-semibold">{item.staffJp}</p>
                      {showEnglish && (
                        <p className="text-xs text-[#9A948F]">{item.staffEn}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start justify-end gap-2.5">
                    <div className="text-right text-sm bg-[#0B291F]/60 border border-[#009966]/40 rounded-xl px-3.5 py-2 max-w-[85%]">
                      <p className="font-jp text-[#E2DFD8] font-semibold">{item.userChoice.jp}</p>
                      {showEnglish && (
                        <p className="text-xs text-[#2CE09B]/90">{item.userChoice.en}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Active Turn OR Completion Summary */}
          {activeTurn ? (
            <div className="mt-5 space-y-5">
              {/* Staff Bubble */}
              <div className="bg-[#1A1C22] border border-[#2A2B31] rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#9A948F]">
                    <MessageCircle className="w-3.5 h-3.5 text-[#6482FF]" />
                    <span className="font-bold text-[#E2DFD8]">{activeTurn.speaker}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeTurn.speakerRole}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakJapanese(activeTurn.kana || activeTurn.jp)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#212438] border border-[#6482FF]/60 text-xs font-bold text-[#E2DFD8] hover:bg-[#2B304D] transition-colors whitespace-nowrap"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" />
                      <span>Listen</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakJapanese(activeTurn.kana || activeTurn.jp, 0.65)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors whitespace-nowrap"
                    >
                      <span>Slow</span>
                    </button>
                  </div>
                </div>

                <p className="font-jp text-xl sm:text-2xl font-bold text-[#E2DFD8] leading-snug">
                  {activeTurn.jp}
                </p>

                {showReading && (
                  <div className="mt-2 space-y-0.5">
                    <p className="font-jp text-sm text-[#6482FF]">{activeTurn.kana}</p>
                    <p className="text-xs font-mono text-[#9A948F]">{activeTurn.romaji}</p>
                  </div>
                )}

                {showEnglish && (
                  <p className="mt-2.5 text-sm text-[#D0CCC4]">{activeTurn.en}</p>
                )}

                <div className="mt-3 pt-3 border-t border-[#2A2B31] text-xs text-[#9A948F]">
                  <span>Key phrase: </span>
                  <strong className="font-jp text-[#E6B84C]">{activeTurn.keyPhrase.jp}</strong>
                  <span> — {activeTurn.keyPhrase.meaning}</span>
                </div>
              </div>

              {/* User Prompt & Response Choices */}
              <div>
                <p className="text-sm font-bold text-[#E2DFD8] mb-3">
                  Your reply: <span className="text-[#FF6B91]">{activeTurn.prompt}</span>
                </p>

                <div className="space-y-2.5">
                  {orderedChoices.map((choice) => {
                    const isPicked = selectedChoice?.id === choice.id;
                    const showCorrect = isPicked && choice.isCorrect;
                    const showWrong = isPicked && !choice.isCorrect;

                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => handlePickChoice(choice)}
                        className={`w-full text-left rounded-2xl p-4 border transition-colors ${
                          showCorrect
                            ? 'bg-[#0B291F] border-[#009966] text-[#E2DFD8]'
                            : showWrong
                              ? 'bg-[#2B1620] border-[#FF3366] text-[#E2DFD8]'
                              : 'bg-[#181A20] border-[#2A2B31] hover:border-[#6482FF] text-[#E2DFD8]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-jp text-base sm:text-lg font-bold text-[#E2DFD8]">
                              {choice.jp}
                            </p>
                            {showReading && (
                              <p className="text-xs font-mono text-[#9A948F] mt-0.5">
                                {choice.romaji}
                              </p>
                            )}
                            {showEnglish && (
                              <p className="text-xs text-[#B8B3AC] mt-1">{choice.en}</p>
                            )}
                          </div>
                          {showCorrect && (
                            <CheckCircle2 className="w-5 h-5 text-[#2CE09B] shrink-0 mt-0.5" />
                          )}
                          {showWrong && (
                            <XCircle className="w-5 h-5 text-[#FF6B91] shrink-0 mt-0.5" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Live Feedback & Next Turn Button */}
                {selectedChoice && (
                  <div
                    className={`mt-4 rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      selectedChoice.isCorrect
                        ? 'bg-[#0B291F]/80 border-[#009966]/70'
                        : 'bg-[#2B1620]/80 border-[#FF3366]/70'
                    }`}
                  >
                    <p className="text-xs sm:text-sm text-[#E2DFD8] leading-relaxed">
                      <strong
                        className={
                          selectedChoice.isCorrect ? 'text-[#2CE09B]' : 'text-[#FF6B91]'
                        }
                      >
                        {selectedChoice.isCorrect ? 'Great reply! ' : 'Try another response: '}
                      </strong>
                      {selectedChoice.feedback}
                    </p>

                    {selectedChoice.isCorrect && (
                      <button
                        type="button"
                        onClick={handleContinueTurn}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#009966] hover:bg-[#00B377] text-white font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>
                          {turnIndex + 1 < scenario.turns.length ? 'Next Turn' : 'Finish Scene'}
                        </span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-6 text-center py-6 space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#0B291F] border border-[#009966] text-[#2CE09B]">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-[#E2DFD8]">
                  Scene Complete: {scenario.title}
                </h3>
                <p className="text-sm text-[#9A948F] mt-1">
                  You navigated all {scenario.turns.length} turns naturally in Japanese.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-sm font-bold text-[#E2DFD8] hover:border-[#6482FF] transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Replay Scene</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const idx = DIALOGUE_SCENARIOS.findIndex((s) => s.id === scenario.id);
                    const next = DIALOGUE_SCENARIOS[(idx + 1) % DIALOGUE_SCENARIOS.length];
                    handleSelectScenario(next.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF3366] hover:bg-[#FF4D79] text-white text-sm font-bold transition-colors whitespace-nowrap"
                >
                  <span>Next Scenario</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
