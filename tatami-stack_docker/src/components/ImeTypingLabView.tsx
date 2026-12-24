import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Gauge,
  HelpCircle,
  Keyboard,
  LayoutGrid,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  computeTypingKpm,
  evaluateImeTyping,
  IME_PROMPTS,
  IME_TRACKS,
  ImeTrackId,
} from '../data/imeTyping';
import { SpeechRate } from '../types';
import { speakJapanese } from '../utils/speech';

interface ImeTypingLabViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

const CHEAT_SHEET_ITEMS = [
  { rule: 'Small っ (pause)', example: 'kitte → きって, kippu → きっぷ, matcha → まっちゃ' },
  { rule: 'Nasal ん', example: 'tenki → てんき (auto before consonant), nn → ん at end or before vowel/n' },
  { rule: 'Small ゃ・ゅ・ょ', example: 'kyo → きょ, sha → しゃ, ryo → りょ, cha → ちゃ' },
  { rule: 'Katakana long vowel ー', example: 'Type "-" hyphen: ko-hi- → コーヒー, ra-menn → ラーメン' },
  { rule: 'Particle を / は', example: 'Type "wo" for を and "ha" for topic は (konbanha → こんばんは)' },
];

export default function ImeTypingLabView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: ImeTypingLabViewProps) {
  const [selectedTrack, setSelectedTrack] = useState<ImeTrackId>('sokuon');
  const [promptIdx, setPromptIdx] = useState(0);
  const [rawInput, setRawInput] = useState('');
  const [showRomajiHint, setShowRomajiHint] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);

  // Session metrics
  const [completedCount, setCompletedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [totalKanaTyped, setTotalKanaTyped] = useState(0);
  const [mistakeKeystrokes, setMistakeKeystrokes] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [sessionStartMs, setSessionStartMs] = useState<number | null>(null);
  const [trackDone, setTrackDone] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const trackPrompts = useMemo(
    () => IME_PROMPTS.filter((p) => p.track === selectedTrack),
    [selectedTrack]
  );
  const trackMeta = IME_TRACKS.find((t) => t.id === selectedTrack) ?? IME_TRACKS[0];
  const activePrompt = trackPrompts[promptIdx];

  const evaluation = useMemo(() => {
    if (!activePrompt) {
      return {
        convertedLive: '',
        convertedFinal: '',
        isExactMatch: false,
        matchedCharCount: 0,
        hasMismatch: false,
      };
    }
    return evaluateImeTyping(rawInput, activePrompt.targetKana, activePrompt.script);
  }, [rawInput, activePrompt]);

  const resetTrack = (nextTrack: ImeTrackId) => {
    setSelectedTrack(nextTrack);
    setPromptIdx(0);
    setRawInput('');
    setShowRomajiHint(false);
    setCompletedCount(0);
    setStreak(0);
    setTotalKanaTyped(0);
    setMistakeKeystrokes(0);
    setTotalKeystrokes(0);
    setSessionStartMs(null);
    setTrackDone(false);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, [promptIdx, selectedTrack]);

  const advancePrompt = (matchedKanaLength: number, speakWord: string) => {
    setCompletedCount((c) => c + 1);
    setStreak((s) => s + 1);
    setTotalKanaTyped((k) => k + matchedKanaLength);
    setRawInput('');
    setShowRomajiHint(false);
    onRecordActivity();
    speakJapanese(speakWord);

    if (promptIdx + 1 >= trackPrompts.length) {
      setTrackDone(true);
    } else {
      setPromptIdx((i) => i + 1);
    }
  };

  const handleInputChange = (nextVal: string) => {
    if (!activePrompt || trackDone) return;
    if (sessionStartMs === null && nextVal.length > 0) {
      setSessionStartMs(Date.now());
    }

    if (nextVal.length > rawInput.length) {
      setTotalKeystrokes((k) => k + (nextVal.length - rawInput.length));
      const check = evaluateImeTyping(nextVal, activePrompt.targetKana, activePrompt.script);
      if (check.hasMismatch) {
        setMistakeKeystrokes((m) => m + 1);
        setStreak(0);
      }
      if (check.isExactMatch) {
        advancePrompt(activePrompt.targetKana.length, activePrompt.targetKana);
        return;
      }
    }

    setRawInput(nextVal);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activePrompt || trackDone) return;
    if (evaluation.isExactMatch) {
      advancePrompt(activePrompt.targetKana.length, activePrompt.targetKana);
    }
  };

  const elapsedMs = sessionStartMs ? Date.now() - sessionStartMs : 0;
  const kpm = computeTypingKpm(totalKanaTyped, elapsedMs);
  const accuracy =
    totalKeystrokes === 0
      ? 100
      : Math.max(0, Math.round(((totalKeystrokes - mistakeKeystrokes) / totalKeystrokes) * 100));

  return (
    <div className="w-full max-w-5xl px-2 sm:px-4 pb-10" data-testid="ime-typing-view">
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
          <button
            type="button"
            onClick={() => setShowCheatSheet((v) => !v)}
            aria-expanded={showCheatSheet}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
              showCheatSheet
                ? 'bg-[#2A2211] border-[#E6B84C] text-[#E6B84C]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>IME Cheat Sheet</span>
          </button>

          <button
            type="button"
            onClick={onCycleSpeechRate}
            aria-label={`Change audio speed (currently ${speechRate.toFixed(1)}x)`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs font-mono font-bold text-[#9A948F] hover:text-[#E2DFD8] transition-colors whitespace-nowrap"
          >
            <Gauge className="w-3.5 h-3.5 text-[#E6B84C]" />
            <span>{speechRate.toFixed(1)}×</span>
          </button>
        </div>
      </div>

      {/* Title */}
      <div className="mb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
          Japanese IME &amp; Sentence Typing Lab
        </h1>
        <p className="text-sm text-[#9A948F] mt-1">
          Build real Japanese keyboard muscle memory: double consonants (っ), nasal ん, small combos, katakana dashes, and full phrases.
        </p>
      </div>

      {/* Collapsible IME Cheat Sheet */}
      {showCheatSheet && (
        <div
          data-testid="ime-cheat-sheet"
          className="mb-5 p-4 rounded-2xl bg-[#131417] border border-[#E6B84C]/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
        >
          {CHEAT_SHEET_ITEMS.map((item) => (
            <div key={item.rule} className="p-2.5 rounded-xl bg-[#191B20] border border-[#2A2B31]">
              <div className="text-xs font-bold text-[#E6B84C]">{item.rule}</div>
              <div className="text-[11px] font-mono text-[#E2DFD8]/85 mt-0.5">{item.example}</div>
            </div>
          ))}
        </div>
      )}

      {/* 5 Track Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-5">
        {IME_TRACKS.map((t) => {
          const active = t.id === selectedTrack;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => resetTrack(t.id)}
              aria-pressed={active}
              data-testid={`ime-track-${t.id}`}
              className={`text-left p-3 rounded-2xl border transition-all ${
                active
                  ? 'bg-[#2A2211] border-[#E6B84C]'
                  : 'bg-[#131417] border-[#2A2B31] hover:border-[#4A4D58]'
              }`}
            >
              <div className="text-[10px] font-mono font-bold uppercase text-[#E6B84C]">
                {t.badge}
              </div>
              <div className="text-xs font-extrabold text-[#E2DFD8] mt-1 leading-tight">
                {t.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-3 gap-3 mb-5 max-w-2xl mx-auto">
        <div className="p-3 rounded-xl bg-[#131417] border border-[#2A2B31] text-center">
          <div className="text-[11px] font-semibold text-[#9A948F]">Progress</div>
          <div
            data-testid="ime-progress-stat"
            className="text-lg font-extrabold font-mono text-[#E2DFD8] tabular-nums"
          >
            {completedCount} / {trackPrompts.length}
          </div>
        </div>
        <div className="p-3 rounded-xl bg-[#131417] border border-[#2A2B31] text-center">
          <div className="text-[11px] font-semibold text-[#9A948F]">Accuracy</div>
          <div className="text-lg font-extrabold font-mono text-[#2CE09B] tabular-nums">
            {accuracy}%
          </div>
        </div>
        <div className="p-3 rounded-xl bg-[#131417] border border-[#2A2B31] text-center">
          <div className="text-[11px] font-semibold text-[#9A948F]">Speed · Streak</div>
          <div className="text-lg font-extrabold font-mono text-[#E6B84C] tabular-nums">
            {kpm} kpm · {streak}🔥
          </div>
        </div>
      </div>

      {/* Typing Stage or Track Summary */}
      {trackDone ? (
        <section
          data-testid="ime-track-summary"
          className="max-w-xl mx-auto bg-[#131417] border border-[#2A2B31] rounded-2xl p-8 text-center space-y-4"
        >
          <Sparkles className="w-10 h-10 text-[#E6B84C] mx-auto" />
          <h2 className="text-2xl font-extrabold text-[#E2DFD8]">
            {trackMeta.title} Complete!
          </h2>
          <p className="text-sm text-[#9A948F]">
            Typed <strong className="text-[#E2DFD8]">{totalKanaTyped} kana</strong> at{' '}
            <strong className="text-[#E6B84C] font-mono">{kpm} kana/min</strong> with{' '}
            <strong className="text-[#2CE09B] font-mono">{accuracy}% accuracy</strong>.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => resetTrack(selectedTrack)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E6B84C] hover:bg-[#F0C967] text-[#131417] font-bold text-sm transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Run Track Again</span>
            </button>
          </div>
        </section>
      ) : (
        activePrompt && (
          <section className="max-w-2xl mx-auto bg-[#131417] border border-[#2A2B31] rounded-2xl p-5 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#E6B84C]">
                  {trackMeta.title} · Word {promptIdx + 1} of {trackPrompts.length}
                </span>
                <p className="text-xs text-[#9A948F] mt-0.5">{trackMeta.description}</p>
              </div>
              <button
                type="button"
                onClick={() => speakJapanese(activePrompt.targetKana)}
                aria-label="Listen to target word"
                className="p-2.5 rounded-xl bg-[#212438] border border-[#6482FF]/60 text-[#6482FF] hover:text-white shrink-0 transition-colors"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {/* Target Word Display with Character-by-Character Live Match */}
            <div className="rounded-2xl bg-[#191B20] border border-[#2E3038] p-6 text-center space-y-2.5">
              {activePrompt.display !== activePrompt.targetKana && (
                <div className="font-jp text-2xl font-bold text-[#9A948F]">
                  {activePrompt.display}
                </div>
              )}

              <div
                data-testid="ime-target-kana"
                className="font-jp text-3xl sm:text-4xl font-extrabold tracking-wide flex flex-wrap items-center justify-center gap-0.5"
              >
                {Array.from(activePrompt.targetKana).map((ch, idx) => {
                  const isMatched = idx < evaluation.matchedCharCount;
                  const isCurrent = idx === evaluation.matchedCharCount;
                  const isError = isCurrent && evaluation.hasMismatch;
                  return (
                    <span
                      key={`${ch}-${idx}`}
                      className={`px-0.5 rounded transition-colors ${
                        isMatched
                          ? 'text-[#2CE09B]'
                          : isError
                            ? 'text-[#FF3366] bg-[#2B1620]'
                            : isCurrent
                              ? 'text-[#E2DFD8] underline decoration-[#E6B84C] decoration-2 underline-offset-4'
                              : 'text-[#E2DFD8]/70'
                      }`}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>

              <div className="text-sm font-semibold text-[#9A948F]">{activePrompt.meaning}</div>
            </div>

            {/* Live Romaji-to-Kana Input */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label
                  htmlFor="ime-typing-input"
                  className="block text-xs font-bold text-[#9A948F] mb-1.5"
                >
                  Type Romaji (converts live to {activePrompt.script}):
                </label>
                <input
                  id="ime-typing-input"
                  ref={inputRef}
                  type="text"
                  value={rawInput}
                  onChange={(e) => handleInputChange(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder={`Type romaji here...`}
                  data-testid="ime-typing-input"
                  className={`w-full px-4 py-3.5 rounded-xl bg-[#191B20] border font-mono text-base text-[#E2DFD8] placeholder-[#9A948F]/50 focus:outline-none transition-colors ${
                    evaluation.hasMismatch
                      ? 'border-[#FF3366] focus:border-[#FF3366]'
                      : 'border-[#2E3038] focus:border-[#E6B84C]'
                  }`}
                />
              </div>

              {/* Live Kana Conversion Preview Bar */}
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#1A1C22] border border-[#2A2B31]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A948F] shrink-0">
                    Live IME:
                  </span>
                  <span
                    data-testid="ime-live-preview"
                    className="font-jp text-lg font-bold text-[#E2DFD8] truncate"
                  >
                    {evaluation.convertedLive || '—'}
                  </span>
                </div>
                {evaluation.isExactMatch && (
                  <CheckCircle2 className="w-5 h-5 text-[#2CE09B] shrink-0" />
                )}
              </div>
            </form>

            {/* Rule Tip + Optional Romaji Hint */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#1A1C22] border border-[#2A2B31]">
              <p className="text-xs text-[#E2DFD8]/90 flex-1 min-w-[200px]">
                <span className="font-bold text-[#E6B84C] mr-1.5">IME Rule:</span>
                {activePrompt.ruleTip}
              </p>

              <button
                type="button"
                onClick={() => setShowRomajiHint((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#131417] border border-[#2A2B31] text-xs font-mono font-bold text-[#9A948F] hover:text-[#E2DFD8] shrink-0 transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#E6B84C]" />
                <span>{showRomajiHint ? activePrompt.sampleRomaji : 'Show Keystrokes'}</span>
              </button>
            </div>
          </section>
        )
      )}
    </div>
  );
}
