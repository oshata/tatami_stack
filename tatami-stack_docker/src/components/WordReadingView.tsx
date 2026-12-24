import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  Gauge,
  LayoutGrid,
  List,
  RefreshCw,
  Shuffle,
  Volume2,
  VolumeX,
  Check,
  Type,
} from 'lucide-react';
import { SpeechRate, WordDeckId, WordReadingItem, WordScriptType } from '../types';
import { WORD_READING_DECKS, WORD_READING_ITEMS, getWordsForDeck } from '../data/wordReading';
import { speakJapanese, stopSpeech } from '../utils/speech';

interface WordReadingViewProps {
  autoPlayAudio: boolean;
  showFurigana: boolean;
  speechRate: SpeechRate;
  onToggleAutoPlay: () => void;
  onToggleFurigana: () => void;
  onCycleSpeechRate: () => void;
  onRecordWordReviewed: () => void;
  onBackToMain: () => void;
}

function shuffleWords(items: WordReadingItem[]): WordReadingItem[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
  }
  return next;
}

const SCRIPT_META: Record<WordScriptType, { label: string; border: string; accent: string }> = {
  hiragana: {
    label: 'Hiragana word',
    border: 'border-[#B3003B]/50 hover:border-[#FF3366]',
    accent: 'text-[#FF6B91]',
  },
  katakana: {
    label: 'Katakana word',
    border: 'border-[#0033A0]/60 hover:border-[#6482FF]',
    accent: 'text-[#6482FF]',
  },
  kanji: {
    label: 'Kanji compound',
    border: 'border-[#009966]/50 hover:border-[#2CE09B]',
    accent: 'text-[#2CE09B]',
  },
  sentence: {
    label: 'Everyday sentence',
    border: 'border-[#D97700]/50 hover:border-[#E6B84C]',
    accent: 'text-[#E6B84C]',
  },
};

export default function WordReadingView({
  autoPlayAudio,
  showFurigana,
  speechRate,
  onToggleAutoPlay,
  onToggleFurigana,
  onCycleSpeechRate,
  onRecordWordReviewed,
  onBackToMain,
}: WordReadingViewProps) {
  const [selectedDeckId, setSelectedDeckId] = useState<WordDeckId | 'all' | null>(null);
  const [words, setWords] = useState<WordReadingItem[]>([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [shuffled, setShuffled] = useState(false);
  const [completed, setCompleted] = useState(false);

  const currentWord = words[index] ?? null;
  const hasFurigana = Boolean(currentWord?.furigana && currentWord.furigana.length > 0);
  const totalCount = WORD_READING_ITEMS.length;

  const startDeck = (deckId: WordDeckId | 'all', shouldShuffle = shuffled) => {
    const base = getWordsForDeck(deckId);
    setSelectedDeckId(deckId);
    setWords(shouldShuffle ? shuffleWords(base) : base);
    setIndex(0);
    setRevealed(false);
    setCompleted(false);
  };

  useEffect(() => {
    if (!currentWord || completed) return;
    stopSpeech();
    if (autoPlayAudio) {
      speakJapanese(currentWord.word);
    }
    return () => stopSpeech();
  }, [currentWord?.id, autoPlayAudio, completed]);

  const handleReveal = useCallback(() => {
    if (!revealed) {
      setRevealed(true);
      onRecordWordReviewed();
    }
  }, [revealed, onRecordWordReviewed]);

  const handleNext = useCallback(() => {
    if (index < words.length - 1) {
      setIndex((prev) => prev + 1);
      setRevealed(false);
    } else {
      setCompleted(true);
    }
  }, [index, words.length]);

  const handlePrev = useCallback(() => {
    if (index > 0) {
      setIndex((prev) => prev - 1);
      setRevealed(false);
    }
  }, [index]);

  const handleToggleShuffle = () => {
    const nextShuffled = !shuffled;
    setShuffled(nextShuffled);
    if (selectedDeckId) {
      const base = getWordsForDeck(selectedDeckId);
      setWords(nextShuffled ? shuffleWords(base) : base);
      setIndex(0);
      setRevealed(false);
      setCompleted(false);
    }
  };

  const handleReshuffle = () => {
    if (!selectedDeckId) return;
    setShuffled(true);
    setWords(shuffleWords(getWordsForDeck(selectedDeckId)));
    setIndex(0);
    setRevealed(false);
    setCompleted(false);
  };

  useEffect(() => {
    if (!selectedDeckId || completed || !currentWord) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (!revealed) handleReveal();
        else handleNext();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        speakJapanese(currentWord.word);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        onToggleFurigana();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    selectedDeckId,
    completed,
    currentWord,
    revealed,
    handleReveal,
    handleNext,
    handlePrev,
    onToggleFurigana,
  ]);

  // Deck Picker Screen
  if (!selectedDeckId) {
    return (
      <div className="w-full max-w-4xl px-2 sm:px-4" data-testid="word-reading-menu">
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={onBackToMain}
            className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-semibold transition-colors text-sm py-2 pr-2"
          >
            <LayoutGrid className="w-4 h-4 mr-1.5" />
            <span>Main Menu</span>
          </button>
          <span className="text-xs font-mono text-[#9A948F] tabular-nums">
            {totalCount} words &amp; sentences
          </span>
        </div>

        <header className="mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#1F2A38] border border-[#6482FF]/40 text-[#6482FF] flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
                Real Word &amp; Sentence Reading
              </h1>
              <p className="text-sm text-[#9A948F]">
                Read Hiragana words, Katakana loanwords, Kanji compounds &amp; everyday sentences
                with toggleable furigana and audio.
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {WORD_READING_DECKS.map((deck) => {
            const count = getWordsForDeck(deck.id).length;
            const style = SCRIPT_META[deck.script];

            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => startDeck(deck.id)}
                className={`text-left p-5 rounded-2xl bg-[#131417] border ${style.border} transition-all hover:bg-[#181A1F] group flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span
                      className={`font-jp font-bold text-[#E2DFD8] leading-snug ${
                        deck.script === 'sentence' ? 'text-lg' : 'text-2xl'
                      }`}
                    >
                      {deck.sampleWord}
                    </span>
                    <span
                      className={`text-xs font-mono font-semibold ${style.accent} tabular-nums shrink-0`}
                    >
                      {count} {deck.script === 'sentence' ? 'lines' : 'words'}
                    </span>
                  </div>
                  <h2 className="text-base font-extrabold text-[#E2DFD8] group-hover:text-white">
                    {deck.name}
                  </h2>
                  <p className="text-xs text-[#9A948F] mt-1">{deck.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => startDeck('all', true)}
          className="mt-4 w-full py-3.5 px-5 rounded-2xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] transition-colors flex items-center justify-center gap-2 shadow-lg"
        >
          <Shuffle className="w-4 h-4" />
          <span>Mixed Reading Practice (All {totalCount} Items)</span>
        </button>
      </div>
    );
  }

  const activeDeck = WORD_READING_DECKS.find((d) => d.id === selectedDeckId);
  const deckTitle = activeDeck ? activeDeck.name : `All ${totalCount} Items`;

  if (completed) {
    return (
      <div className="w-full max-w-md text-center bg-[#131417] border border-[#2A2B31] rounded-3xl p-7 shadow-2xl">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#0B291F] border border-[#009966]/60 text-[#2CE09B] mb-4">
          <Check className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-extrabold text-[#E2DFD8]">Reading Stack Complete</h2>
        <p className="text-sm text-[#9A948F] mt-1">
          {deckTitle} · {words.length} items practiced
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => startDeck(selectedDeckId, true)}
            className="py-3 px-4 rounded-xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] transition-colors flex items-center justify-center gap-1.5"
          >
            <Shuffle className="w-4 h-4" />
            <span>Study Again</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedDeckId(null)}
            className="py-3 px-4 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#E2DFD8] font-bold text-sm hover:border-[#6482FF] transition-colors"
          >
            All Reading Decks
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl flex flex-col items-center" data-testid="word-reading-study">
      {/* Header */}
      <div className="w-full grid grid-cols-3 items-center mb-3">
        <div className="flex justify-start">
          <button
            type="button"
            onClick={onBackToMain}
            className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-semibold transition-colors text-sm py-2 pr-2"
          >
            <LayoutGrid className="w-4 h-4 mr-1.5" />
            <span className="hidden sm:inline">Main Menu</span>
            <span className="sm:hidden">Home</span>
          </button>
        </div>

        <div className="text-center flex flex-col items-center gap-0.5">
          <h2 className="text-sm font-extrabold text-[#E2DFD8] leading-tight">Word Reading</h2>
          <div className="text-xs font-semibold text-[#6482FF] leading-tight truncate max-w-[165px]">
            {deckTitle}
          </div>
          <p className="text-[11px] text-[#9A948F] font-mono font-bold tabular-nums">
            {index + 1} / {words.length}
          </p>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setSelectedDeckId(null)}
            className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-semibold transition-colors text-sm py-2 pl-2"
          >
            <List className="w-4 h-4 mr-1.5" />
            <span className="hidden sm:inline">Reading Decks</span>
            <span className="sm:hidden">Decks</span>
          </button>
        </div>
      </div>

      {/* Controls Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleShuffle}
            aria-pressed={shuffled}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
              shuffled
                ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>{shuffled ? 'Shuffled' : 'In order'}</span>
          </button>
          <button
            type="button"
            onClick={handleReshuffle}
            aria-label="Reshuffle reading stack"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#2A2B31] bg-[#131417] text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reshuffle</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {hasFurigana && (
            <button
              type="button"
              onClick={onToggleFurigana}
              aria-pressed={showFurigana}
              data-testid="furigana-toggle"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                showFurigana
                  ? 'bg-[#2A2211] border-[#E6B84C]/70 text-[#E6B84C]'
                  : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>Furigana {showFurigana ? 'On' : 'Off'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onCycleSpeechRate}
            aria-label={`Change audio speed (currently ${speechRate}x)`}
            data-testid="speed-toggle"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-mono font-bold transition-colors whitespace-nowrap ${
              speechRate === 0.7
                ? 'bg-[#2B1620] border-[#FF3366]/70 text-[#FF6B91]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>{speechRate.toFixed(1)}×</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoPlay}
            aria-pressed={autoPlayAudio}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
              autoPlayAudio
                ? 'bg-[#102920] border-[#009966] text-[#2CE09B]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            {autoPlayAudio ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Auto-audio</span>
          </button>
        </div>
      </div>

      {/* Word / Sentence Flashcard */}
      {currentWord && (
        <div className="w-full bg-[#131417] border border-[#2A2B31] rounded-3xl p-6 sm:p-7 shadow-2xl">
          <div className="flex items-center justify-between text-xs text-[#9A948F] mb-4">
            <span className={`font-semibold ${SCRIPT_META[currentWord.script].accent}`}>
              {SCRIPT_META[currentWord.script].label}
            </span>
            <button
              type="button"
              onClick={() => speakJapanese(currentWord.word)}
              aria-label={`Listen to ${currentWord.word}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#2A2B31] bg-[#1A1C21] text-[#E2DFD8] hover:border-[#6482FF] transition-colors font-semibold"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" />
              <span>Listen</span>
            </button>
          </div>

          <div className="py-6 text-center">
            {currentWord.furigana && currentWord.furigana.length > 0 ? (
              <div
                data-testid="furigana-display"
                className={`font-jp font-bold text-[#E2DFD8] leading-[2.1] ${
                  currentWord.script === 'sentence'
                    ? 'text-3xl sm:text-4xl tracking-wide'
                    : 'text-5xl sm:text-6xl tracking-wider'
                }`}
              >
                {currentWord.furigana.map((seg, i) =>
                  seg.reading ? (
                    <ruby key={`${seg.text}-${i}`} className="mx-0.5">
                      {seg.text}
                      {showFurigana && (
                        <rt className="text-xs sm:text-sm font-medium text-[#E6B84C] select-none">
                          {seg.reading}
                        </rt>
                      )}
                    </ruby>
                  ) : (
                    <span key={`${seg.text}-${i}`}>{seg.text}</span>
                  )
                )}
              </div>
            ) : (
              <div className="font-jp text-5xl sm:text-6xl font-bold text-[#E2DFD8] tracking-wider leading-tight">
                {currentWord.word}
              </div>
            )}
            <p className="text-xs text-[#9A948F] mt-3">
              Read aloud, then reveal the pronunciation &amp; breakdown
            </p>
          </div>

          <div className="pt-5 border-t border-[#2A2B31]/80">
            <AnimatePresence mode="wait">
              {!revealed ? (
                <motion.div
                  key="hidden"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <button
                    type="button"
                    onClick={handleReveal}
                    className="w-full py-3.5 px-6 rounded-xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] transition-colors flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Reveal Reading &amp; Meaning</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="revealed"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                  data-testid="word-reading-revealed"
                >
                  <div className="text-center">
                    <div className="text-xl sm:text-2xl font-extrabold text-[#6482FF] font-mono">
                      {currentWord.romaji}
                    </div>
                    <div className="text-lg font-bold text-[#E2DFD8] mt-0.5">
                      {currentWord.meaning}
                    </div>
                  </div>

                  {/* Character / Word Breakdown */}
                  <div>
                    <div className="text-[11px] font-bold text-[#9A948F] mb-2">
                      Breakdown (tap any tile to hear)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {currentWord.breakdown.map((piece, idx) => (
                        <button
                          key={`${piece.kana}-${idx}`}
                          type="button"
                          onClick={() => speakJapanese(piece.kana)}
                          className="px-3 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] transition-colors text-center min-w-[3.5rem]"
                        >
                          <div className="font-jp text-lg font-bold text-[#E2DFD8] leading-none">
                            {piece.kana}
                          </div>
                          <div className="text-[11px] font-mono text-[#6482FF] mt-1">
                            {piece.romaji}
                          </div>
                          {piece.meaning && (
                            <div className="text-[10px] text-[#9A948F] mt-0.5 leading-tight">
                              {piece.meaning}
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs text-[#9A948F] leading-relaxed">
                    {currentWord.hint}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="w-full grid grid-cols-2 gap-3 mt-3">
        <button
          type="button"
          onClick={handlePrev}
          disabled={index === 0}
          className="py-3 px-4 rounded-xl bg-[#131417] border border-[#2A2B31] text-[#E2DFD8] font-bold text-sm hover:border-[#6482FF] disabled:opacity-35 transition-colors flex items-center justify-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          onClick={handleNext}
          className="py-3 px-4 rounded-xl bg-[#131417] border border-[#2A2B31] text-[#E2DFD8] font-bold text-sm hover:border-[#6482FF] transition-colors flex items-center justify-center gap-1.5"
        >
          <span>{index === words.length - 1 ? 'Finish Stack' : 'Next Item'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="hidden sm:flex items-center justify-center gap-3 mt-3 text-[11px] text-[#9A948F]">
        <span>
          <kbd className="font-mono text-[#E2DFD8]">Space</kbd> Reveal / Next
        </span>
        <span aria-hidden="true">·</span>
        <span>
          <kbd className="font-mono text-[#E2DFD8]">R</kbd> Replay audio
        </span>
        {hasFurigana && (
          <>
            <span aria-hidden="true">·</span>
            <span>
              <kbd className="font-mono text-[#E2DFD8]">F</kbd> Toggle furigana
            </span>
          </>
        )}
      </div>
    </div>
  );
}
