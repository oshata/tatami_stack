import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Delete,
  Eye,
  EyeOff,
  Gauge,
  Keyboard,
  LayoutGrid,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { SpeechRate } from '../types';
import { speakJapanese } from '../utils/speech';
import { DICTATION_ITEMS, DictationCategory } from '../data/dictation';
import { buildTileBank, romajiToKana } from '../utils/kanaIme';

interface DictationViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

export default function DictationView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: DictationViewProps) {
  const [category, setCategory] = useState<DictationCategory>('hiragana');
  const [index, setIndex] = useState(0);
  const [rawInput, setRawInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [attempted, setAttempted] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const deck = useMemo(
    () => DICTATION_ITEMS.filter((item) => item.category === category),
    [category]
  );

  const currentItem = deck[index] ?? deck[0];

  const liveKana = useMemo(
    () => romajiToKana(rawInput, currentItem.script, false),
    [rawInput, currentItem.script]
  );

  const tileBank = useMemo(
    () => buildTileBank(currentItem.kana, currentItem.script, index + category.length * 13),
    [currentItem.kana, currentItem.script, index, category]
  );

  useEffect(() => {
    setIndex(0);
    setRawInput('');
    setSubmitted(false);
    setIsCorrect(false);
    setShowHint(false);
  }, [category]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (submitted) return;
    const converted = romajiToKana(e.target.value, currentItem.script, false);
    setRawInput(converted);
  };

  const handleTileTap = (tile: string) => {
    if (submitted) return;
    setRawInput((prev) => romajiToKana(prev, currentItem.script, true) + tile);
  };

  const handleBackspace = () => {
    if (submitted) return;
    setRawInput((prev) => prev.slice(0, -1));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (submitted) {
      handleNext();
      return;
    }
    const finalized = romajiToKana(rawInput.trim(), currentItem.script, true);
    if (!finalized) return;

    setRawInput(finalized);
    const matched = finalized === currentItem.kana;
    setSubmitted(true);
    setIsCorrect(matched);
    setAttempted((a) => a + 1);
    if (matched) setScore((s) => s + 1);
    onRecordActivity();
    speakJapanese(currentItem.kana);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % deck.length);
    setRawInput('');
    setSubmitted(false);
    setIsCorrect(false);
    setShowHint(false);
    inputRef.current?.focus();
  };

  const handleSpeak = (slow: boolean = false) => {
    speakJapanese(currentItem.kana, slow ? 0.65 : undefined);
  };

  return (
    <div className="w-full max-w-3xl px-2 sm:px-4 space-y-5">
      {/* Header */}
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
          Listening Dictation &amp; Kana IME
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

      {/* Category Switch + Session Score */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Dictation word categories"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-[#131417] border border-[#2A2B31] rounded-2xl"
        >
          {(
            [
              { id: 'hiragana', label: 'Hiragana (10)' },
              { id: 'katakana', label: 'Katakana (10)' },
              { id: 'tricky', label: 'Tricky っ / ー (10)' },
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={category === cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                category === cat.id
                  ? 'bg-[#212438] text-[#E2DFD8] border border-[#6482FF]/60'
                  : 'text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div
          className="text-xs font-mono text-[#9A948F] tabular-nums"
          data-testid="dictation-score"
        >
          Word {index + 1}/{deck.length} ·{' '}
          <strong className="text-[#2CE09B]">
            {score}/{attempted}
          </strong>{' '}
          correct
        </div>
      </div>

      {/* Main Dictation Stage */}
      <section className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 sm:p-6 space-y-5">
        {/* Audio Prompt Area */}
        <div className="bg-[#1A1C21] border border-[#2A2B31] rounded-2xl p-6 text-center space-y-3">
          <div className="text-xs font-semibold text-[#6482FF]">
            Target script: {currentItem.script === 'katakana' ? 'Katakana (カタカナ)' : 'Hiragana (ひらがな)'}
            {' · '}
            {currentItem.kana.length} characters
          </div>

          <div className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8]">
            {currentItem.meaning}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleSpeak(false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF3366] text-white font-bold text-sm hover:bg-[#E02857] transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              <span>Play Audio</span>
            </button>

            <button
              type="button"
              onClick={() => handleSpeak(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs sm:text-sm font-bold text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
            >
              <Volume2 className="w-4 h-4 text-[#6482FF]" />
              <span>Slow (0.65×)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors"
            >
              {showHint ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
            </button>
          </div>

          {showHint && (
            <p className="text-xs text-[#E6B84C] pt-1">
              Tip: {currentItem.tip}
            </p>
          )}
        </div>

        {/* Live Romaji-to-Kana IME Input */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex items-center justify-between text-xs text-[#9A948F]">
            <label htmlFor="dictation-ime-input" className="inline-flex items-center gap-1.5 font-bold text-[#E2DFD8]">
              <Keyboard className="w-3.5 h-3.5 text-[#6482FF]" />
              <span>Type Romaji (auto-converts to {currentItem.script}) or tap tiles below</span>
            </label>
            <span className="font-mono text-[11px] hidden sm:inline">
              Double letters → {currentItem.script === 'katakana' ? 'ッ' : 'っ'} · &quot;-&quot; → ー
            </span>
          </div>

          <div className="flex items-stretch gap-2">
            <input
              ref={inputRef}
              id="dictation-ime-input"
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              disabled={submitted}
              value={liveKana}
              onChange={handleInputChange}
              placeholder={
                currentItem.script === 'katakana'
                  ? 'Type romaji like ko-hi- or tap tiles...'
                  : 'Type romaji like sakura or kitte...'
              }
              className="flex-1 min-w-0 font-jp text-2xl sm:text-3xl font-bold px-4 py-3 rounded-2xl bg-[#1D1918] border border-[#2A2B31] focus:border-[#6482FF] focus:outline-none text-[#E2DFD8] placeholder:text-sm placeholder:font-sans placeholder:font-normal placeholder:text-[#9A948F]/60"
            />
            <button
              type="button"
              onClick={handleBackspace}
              disabled={submitted || !rawInput}
              aria-label="Backspace last character"
              className="px-3.5 rounded-2xl bg-[#1A1C21] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] disabled:opacity-40 transition-colors"
            >
              <Delete className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setRawInput('')}
              disabled={submitted || !rawInput}
              aria-label="Clear input"
              className="px-3.5 rounded-2xl bg-[#1A1C21] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] disabled:opacity-40 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* On-screen Kana Tile Bank */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-[#9A948F]">On-screen Kana tiles</div>
            <div className="flex flex-wrap gap-2" data-testid="dictation-tile-bank">
              {tileBank.map((tile, idx) => (
                <button
                  key={`${tile}-${idx}`}
                  type="button"
                  disabled={submitted}
                  onClick={() => handleTileTap(tile)}
                  className="min-w-[3rem] px-3 py-2.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] hover:bg-[#22252D] disabled:opacity-40 font-jp text-lg font-extrabold text-[#E2DFD8] transition-colors active:scale-95"
                >
                  {tile}
                </button>
              ))}
            </div>
          </div>

          {!submitted ? (
            <div className="pt-1 flex justify-end">
              <button
                type="submit"
                disabled={!rawInput.trim()}
                className="px-6 py-3 rounded-xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] disabled:opacity-40 transition-colors"
              >
                Check Spelling
              </button>
            </div>
          ) : (
            <div
              data-testid="dictation-feedback"
              className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isCorrect
                  ? 'bg-[#0B291F] border-[#009966]/70 text-[#2CE09B]'
                  : 'bg-[#2B121B] border-[#FF3366]/70 text-[#FF6B91]'
              }`}
            >
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 font-extrabold text-sm">
                  {isCorrect ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                  <span>{isCorrect ? 'Exact match!' : 'Not quite — compare below'}</span>
                </div>
                <div className="text-xs sm:text-sm text-[#E2DFD8]">
                  Correct:{' '}
                  <strong className="font-jp text-base text-white mr-1.5">
                    {currentItem.kana}
                  </strong>
                  <span className="font-mono text-[#9A948F]">({currentItem.romaji})</span>
                </div>
                <div className="text-xs text-[#9A948F]">{currentItem.tip}</div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-xl bg-[#2D1B8F] text-white font-bold text-xs sm:text-sm hover:bg-[#432ED4] transition-colors whitespace-nowrap shrink-0"
              >
                Next Word
              </button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
