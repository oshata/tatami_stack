import { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Gauge,
  Hash,
  LayoutGrid,
  Minus,
  Plus,
  RotateCcw,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { SpeechRate } from '../types';
import { speakJapanese } from '../utils/speech';
import {
  COUNTER_CATEGORIES,
  CounterCategory,
  DAYS_OF_WEEK,
  NUMBERS_QUIZ_BANK,
  numberToJapanese,
  timeToJapanese,
} from '../utils/numbersTime';

interface NumbersTimeViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

type StudioTab = 'numbers' | 'time' | 'counters' | 'days' | 'drill';

const NUMBER_PRESETS = [0, 4, 7, 9, 42, 300, 600, 800, 1995, 3000, 8000, 12500];
const TIME_MINUTE_PRESETS = [0, 1, 3, 6, 8, 10, 15, 30, 45];

export default function NumbersTimeView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: NumbersTimeViewProps) {
  const [tab, setTab] = useState<StudioTab>('numbers');
  const [numberValue, setNumberValue] = useState(300);
  const [hour, setHour] = useState(4);
  const [minute, setMinute] = useState(30);
  const [counterId, setCounterId] = useState<CounterCategory['id']>('tsu');

  // Drill state
  const [drillIndex, setDrillIndex] = useState(0);
  const [selectedKana, setSelectedKana] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const numberInfo = useMemo(() => numberToJapanese(numberValue), [numberValue]);
  const timeInfo = useMemo(() => timeToJapanese(hour, minute), [hour, minute]);
  const activeCounter = useMemo(
    () => COUNTER_CATEGORIES.find((c) => c.id === counterId) ?? COUNTER_CATEGORIES[0],
    [counterId]
  );

  const currentQuestion = NUMBERS_QUIZ_BANK[drillIndex];
  const shuffledOptions = useMemo(() => {
    if (!currentQuestion) return [];
    const opts = [...currentQuestion.options];
    // Deterministic rotation based on drillIndex so options aren't always in slot 0
    const shift = (drillIndex * 3 + 1) % opts.length;
    return [...opts.slice(shift), ...opts.slice(0, shift)];
  }, [currentQuestion, drillIndex]);

  const handleSelectOption = (kana: string) => {
    if (selectedKana || !currentQuestion) return;
    setSelectedKana(kana);
    if (kana === currentQuestion.correctKana) {
      setScore((prev) => prev + 1);
    }
    onRecordActivity();
    speakJapanese(currentQuestion.speakText);
  };

  const handleNextDrill = () => {
    if (drillIndex < NUMBERS_QUIZ_BANK.length - 1) {
      setDrillIndex((prev) => prev + 1);
      setSelectedKana(null);
    } else {
      setCompleted(true);
    }
  };

  const handleRestartDrill = () => {
    setDrillIndex(0);
    setSelectedKana(null);
    setScore(0);
    setCompleted(false);
  };

  return (
    <div className="w-full max-w-4xl px-2 sm:px-4 space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToMain}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors py-1.5"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Main Menu</span>
        </button>

        <h1 className="text-lg sm:text-xl font-extrabold text-[#E2DFD8] tracking-tight text-center">
          Numbers, Time &amp; Counters
        </h1>

        <button
          type="button"
          onClick={onCycleSpeechRate}
          aria-label={`Change audio speed (currently ${speechRate.toFixed(1)}x)`}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs font-mono font-bold text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] transition-colors whitespace-nowrap"
        >
          <Gauge className="w-3.5 h-3.5 text-[#FF6B91]" />
          <span>{speechRate.toFixed(1)}×</span>
        </button>
      </div>

      {/* Mode Tabs */}
      <div
        role="tablist"
        aria-label="Numbers, time and counters sections"
        className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#131417] border border-[#2A2B31] rounded-2xl"
      >
        {(
          [
            { id: 'numbers', label: 'Numbers', icon: Hash },
            { id: 'time', label: 'Clock & Time', icon: Clock },
            { id: 'counters', label: 'Counters (6)', icon: Hash },
            { id: 'days', label: 'Days of Week', icon: Calendar },
            { id: 'drill', label: 'Quick-Fire Drill', icon: Trophy },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`flex-1 min-w-[7.5rem] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
              tab === id
                ? id === 'drill'
                  ? 'bg-[#FF3366] text-white'
                  : 'bg-[#212438] text-[#E2DFD8] border border-[#6482FF]/60'
                : 'text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: Interactive Numbers Builder */}
      {tab === 'numbers' && (
        <section className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-extrabold text-[#E2DFD8]">Interactive Number Builder</h2>
              <p className="text-xs text-[#9A948F] mt-0.5">
                Type or step any number from 0 to 99,999 to hear it and spot irregular sound shifts.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease number"
                onClick={() => setNumberValue((v) => Math.max(0, v - 1))}
                className="w-10 h-10 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF] flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <label htmlFor="jp-number-input" className="sr-only">
                Number value
              </label>
              <input
                id="jp-number-input"
                type="number"
                min={0}
                max={99999}
                value={numberValue}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  setNumberValue(Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(99999, parsed)));
                }}
                className="w-28 text-center font-mono text-lg font-extrabold tabular-nums bg-[#1D1918] border border-[#2A2B31] focus:border-[#6482FF] focus:outline-none rounded-xl py-2 text-[#E2DFD8]"
              />
              <button
                type="button"
                aria-label="Increase number"
                onClick={() => setNumberValue((v) => Math.min(99999, v + 1))}
                className="w-10 h-10 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF] flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Result Display */}
          <div
            data-testid="number-reading-display"
            className="bg-[#1A1C21] border border-[#2A2B31] rounded-2xl p-6 text-center space-y-2.5"
          >
            <div className="font-mono text-xs font-semibold text-[#9A948F] tabular-nums">
              {numberInfo.value.toLocaleString()}
            </div>
            <div className="font-jp text-4xl sm:text-5xl font-black text-[#E2DFD8] tracking-wide">
              {numberInfo.kanji}
            </div>
            <div className="font-jp text-xl sm:text-2xl font-bold text-[#FF6B91]">
              {numberInfo.kana}
            </div>
            <div className="font-mono text-sm font-semibold text-[#6482FF]">
              {numberInfo.romaji}
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => speakJapanese(numberInfo.kana)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#212438] border border-[#6482FF]/60 text-xs sm:text-sm font-bold text-[#E2DFD8] hover:bg-[#2B304D] transition-colors"
              >
                <Volume2 className="w-4 h-4 text-[#6482FF]" />
                <span>Pronounce Number</span>
              </button>
            </div>
          </div>

          {numberInfo.soundNotes.length > 0 && (
            <div className="bg-[#2A2211]/60 border border-[#8C6D23]/60 rounded-2xl p-4 space-y-1">
              <div className="text-xs font-extrabold text-[#E6B84C]">Sound-Change Note</div>
              {numberInfo.soundNotes.map((note, idx) => (
                <p key={idx} className="text-xs sm:text-sm text-[#E2DFD8]">
                  {note}
                </p>
              ))}
            </div>
          )}

          {/* Quick Presets */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#9A948F]">Key numbers &amp; tricky shifts</div>
            <div className="flex flex-wrap gap-2">
              {NUMBER_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setNumberValue(preset);
                    speakJapanese(numberToJapanese(preset).kana);
                  }}
                  className={`px-3 py-1.5 rounded-xl border font-mono text-xs font-bold tabular-nums transition-colors ${
                    numberValue === preset
                      ? 'bg-[#2B1620] border-[#FF3366] text-[#FF6B91]'
                      : 'bg-[#1A1C21] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF]'
                  }`}
                >
                  {preset.toLocaleString()}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: Interactive Clock & Time */}
      {tab === 'time' && (
        <section className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Live Analog & Digital Clock */}
            <div className="bg-[#1A1C21] border border-[#2A2B31] rounded-2xl p-6 flex flex-col items-center justify-center gap-4">
              <svg
                viewBox="0 0 160 160"
                className="w-36 h-36"
                role="img"
                aria-label={`Clock showing ${timeInfo.display}`}
              >
                <circle
                  cx="80"
                  cy="80"
                  r="72"
                  fill="#131417"
                  stroke="#2A2B31"
                  strokeWidth="4"
                />
                {Array.from({ length: 12 }).map((_, i) => {
                  const angle = (i * 30 - 90) * (Math.PI / 180);
                  const x1 = 80 + Math.cos(angle) * 58;
                  const y1 = 80 + Math.sin(angle) * 58;
                  const x2 = 80 + Math.cos(angle) * 66;
                  const y2 = 80 + Math.sin(angle) * 66;
                  return (
                    <line
                      key={i}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={i % 3 === 0 ? '#E2DFD8' : '#55524F'}
                      strokeWidth={i % 3 === 0 ? '2.5' : '1.5'}
                      strokeLinecap="round"
                    />
                  );
                })}
                {/* Hour hand */}
                <line
                  x1="80"
                  y1="80"
                  x2={80 + Math.cos((((hour % 12) + minute / 60) * 30 - 90) * (Math.PI / 180)) * 38}
                  y2={80 + Math.sin((((hour % 12) + minute / 60) * 30 - 90) * (Math.PI / 180)) * 38}
                  stroke="#E2DFD8"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                {/* Minute hand */}
                <line
                  x1="80"
                  y1="80"
                  x2={80 + Math.cos((minute * 6 - 90) * (Math.PI / 180)) * 54}
                  y2={80 + Math.sin((minute * 6 - 90) * (Math.PI / 180)) * 54}
                  stroke="#FF3366"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="80" cy="80" r="4.5" fill="#FF3366" />
              </svg>

              <div className="text-center space-y-1.5" data-testid="time-reading-display">
                <div className="font-mono text-2xl font-extrabold text-[#E2DFD8] tabular-nums">
                  {timeInfo.display}
                </div>
                <div className="font-jp text-2xl font-black text-[#E2DFD8]">{timeInfo.kanji}</div>
                <div className="font-jp text-lg font-bold text-[#FF6B91]">{timeInfo.kana}</div>
                <div className="font-mono text-xs font-semibold text-[#6482FF]">
                  {timeInfo.romaji}
                </div>
                {timeInfo.altHalfKana && (
                  <div className="text-xs text-[#2CE09B] font-semibold pt-1">
                    Common half-past: <span className="font-jp">{timeInfo.altHalfKana}</span> (
                    {timeInfo.altHalfRomaji})
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => speakJapanese(timeInfo.altHalfKana ?? timeInfo.kana)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#212438] border border-[#6482FF]/60 text-xs sm:text-sm font-bold text-[#E2DFD8] hover:bg-[#2B304D] transition-colors"
              >
                <Volume2 className="w-4 h-4 text-[#6482FF]" />
                <span>Speak Time</span>
              </button>
            </div>

            {/* Controls */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#9A948F]">
                  <span>Hour (時 · ji)</span>
                  <span className="font-mono tabular-nums text-[#E2DFD8]">{hour}</span>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {Array.from({ length: 12 }, (_, idx) => idx + 1).map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setHour(h)}
                      className={`py-2 rounded-xl border font-mono text-xs font-bold tabular-nums transition-colors ${
                        hour === h
                          ? 'bg-[#2B1620] border-[#FF3366] text-[#FF6B91]'
                          : 'bg-[#1A1C21] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF]'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#9A948F]">
                  <label htmlFor="minute-slider">Minutes (分 · fun / pun)</label>
                  <span className="font-mono tabular-nums text-[#E2DFD8]">
                    :{String(minute).padStart(2, '0')}
                  </span>
                </div>
                <input
                  id="minute-slider"
                  type="range"
                  min={0}
                  max={59}
                  value={minute}
                  onChange={(e) => setMinute(Number(e.target.value))}
                  className="w-full accent-[#FF3366]"
                />
                <div className="grid grid-cols-5 sm:grid-cols-9 gap-1.5">
                  {TIME_MINUTE_PRESETS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMinute(m)}
                      className={`py-1.5 rounded-lg border font-mono text-[11px] font-bold tabular-nums transition-colors text-center ${
                        minute === m
                          ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                          : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                      }`}
                    >
                      :{String(m).padStart(2, '0')}
                    </button>
                  ))}
                </div>
              </div>

              {timeInfo.soundNotes.length > 0 && (
                <div className="bg-[#2A2211]/60 border border-[#8C6D23]/60 rounded-2xl p-3.5 space-y-1">
                  <div className="text-xs font-extrabold text-[#E6B84C]">Irregular Reading Tip</div>
                  {timeInfo.soundNotes.map((note, idx) => (
                    <p key={idx} className="text-xs text-[#E2DFD8] leading-relaxed">
                      {note}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: Essential Counters */}
      {tab === 'counters' && (
        <section className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            {COUNTER_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCounterId(cat.id)}
                className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                  counterId === cat.id
                    ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                    : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                <span className="font-jp mr-1.5 text-[#FF6B91]">{cat.suffix}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-[#E2DFD8]">
              {activeCounter.label} <span className="font-jp text-[#FF6B91]">{activeCounter.suffix}</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#9A948F]">{activeCounter.usage}</p>
            <p className="text-xs text-[#E6B84C] font-medium pt-0.5">{activeCounter.tip}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {activeCounter.entries.map((entry) => (
              <button
                key={entry.count}
                type="button"
                onClick={() => speakJapanese(entry.kana)}
                className={`text-left p-3.5 rounded-2xl border transition-colors hover:border-[#6482FF] ${
                  entry.irregular
                    ? 'bg-[#2A2211]/40 border-[#8C6D23]/70'
                    : 'bg-[#1A1C21] border-[#2A2B31]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-[#9A948F] tabular-nums mb-1">
                  <span>{entry.count}</span>
                  <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" />
                </div>
                <div className="font-jp text-xl font-black text-[#E2DFD8]">{entry.kanji}</div>
                <div className="font-jp text-sm font-bold text-[#FF6B91] mt-0.5">{entry.kana}</div>
                <div className="font-mono text-xs text-[#9A948F]">{entry.romaji}</div>
                {entry.irregular && (
                  <div className="text-[10px] font-semibold text-[#E6B84C] mt-1">Sound shift</div>
                )}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: Days of the Week */}
      {tab === 'days' && (
        <section className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-[#E2DFD8]">Days of the Week (曜日 · youbi)</h2>
            <p className="text-xs text-[#9A948F] mt-0.5">
              Tap any day to hear it. Notice how each day is built from one of the Kanji 1 elements!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {DAYS_OF_WEEK.map((day) => (
              <button
                key={day.english}
                type="button"
                onClick={() => speakJapanese(day.kana)}
                className="text-left p-4 rounded-2xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] transition-colors space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#6482FF]">{day.english}</span>
                  <Volume2 className="w-3.5 h-3.5 text-[#9A948F]" />
                </div>
                <div className="font-jp text-2xl font-black text-[#E2DFD8]">{day.kanji}</div>
                <div className="font-jp text-sm font-bold text-[#FF6B91]">{day.kana}</div>
                <div className="font-mono text-xs text-[#9A948F]">{day.romaji}</div>
                <div className="text-[11px] text-[#9A948F] pt-1">Element: {day.element}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* TAB 5: Quick-Fire Drill */}
      {tab === 'drill' && (
        <section className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 sm:p-6 space-y-5">
          {completed ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#2A2211] border border-[#8C6D23] text-[#E6B84C] flex items-center justify-center mx-auto">
                <Trophy className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-extrabold text-[#E2DFD8]">Drill Complete!</h2>
              <p className="text-sm text-[#9A948F] tabular-nums">
                You scored{' '}
                <strong className="text-[#2CE09B]">
                  {score} / {NUMBERS_QUIZ_BANK.length}
                </strong>{' '}
                across Numbers, Time, Counters &amp; Days.
              </p>
              <button
                type="button"
                onClick={handleRestartDrill}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF3366] text-white font-bold text-sm hover:bg-[#E02857] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Drill Again</span>
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs font-mono text-[#9A948F] tabular-nums">
                <span>
                  Question {drillIndex + 1} / {NUMBERS_QUIZ_BANK.length}
                </span>
                <span className="text-[#2CE09B] font-bold" data-testid="numbers-drill-score">
                  Score: {score}
                </span>
              </div>

              <div className="bg-[#1A1C21] border border-[#2A2B31] rounded-2xl p-6 text-center space-y-1.5">
                <div className="text-xs font-semibold text-[#6482FF] capitalize">
                  {currentQuestion.category}
                </div>
                <div className="text-3xl sm:text-4xl font-extrabold text-[#E2DFD8]">
                  {currentQuestion.prompt}
                </div>
                <div className="text-xs sm:text-sm text-[#9A948F]">
                  {currentQuestion.subPrompt}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {shuffledOptions.map((opt) => {
                  const isSelected = selectedKana === opt.kana;
                  const isCorrect = opt.kana === currentQuestion.correctKana;
                  let style =
                    'bg-[#1A1C21] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF]';
                  if (selectedKana) {
                    if (isCorrect) {
                      style = 'bg-[#0B291F] border-[#009966] text-[#2CE09B]';
                    } else if (isSelected) {
                      style = 'bg-[#2B121B] border-[#FF3366] text-[#FF6B91]';
                    } else {
                      style = 'bg-[#1A1C21]/50 border-[#2A2B31] text-[#9A948F]/60';
                    }
                  }

                  return (
                    <button
                      key={`${opt.kana}-${opt.romaji}`}
                      type="button"
                      disabled={Boolean(selectedKana)}
                      onClick={() => handleSelectOption(opt.kana)}
                      className={`p-4 rounded-2xl border text-left transition-colors flex items-center justify-between gap-3 ${style}`}
                    >
                      <div>
                        <div className="font-jp text-lg font-extrabold">{opt.kana}</div>
                        <div className="font-mono text-xs opacity-80">
                          {opt.romaji} · <span className="font-jp">{opt.kanji}</span>
                        </div>
                      </div>
                      {selectedKana && isCorrect && <Check className="w-5 h-5 shrink-0" />}
                      {selectedKana && isSelected && !isCorrect && (
                        <X className="w-5 h-5 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedKana && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#1A1C21] border border-[#2A2B31]">
                  <p className="text-xs sm:text-sm text-[#E2DFD8]">
                    {currentQuestion.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextDrill}
                    className="px-4 py-2 rounded-xl bg-[#2D1B8F] text-white font-bold text-xs sm:text-sm hover:bg-[#432ED4] transition-colors whitespace-nowrap shrink-0"
                  >
                    {drillIndex < NUMBERS_QUIZ_BANK.length - 1 ? 'Next Question' : 'See Results'}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
