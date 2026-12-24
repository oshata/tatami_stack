import { useEffect, useRef, useState } from 'react';
import {
  BookText,
  CheckCircle2,
  Eye,
  EyeOff,
  Gauge,
  LayoutGrid,
  Play,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { SpeechRate } from '../types';
import { GRADED_STORIES, GradedStory, StoryToken } from '../data/gradedStories';
import { speakJapanese } from '../utils/speech';

interface GradedStoriesViewProps {
  speechRate: SpeechRate;
  showFurigana: boolean;
  completedStories: string[];
  onToggleFurigana: () => void;
  onCycleSpeechRate: () => void;
  onCompleteStory: (storyId: string) => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

export default function GradedStoriesView({
  speechRate,
  showFurigana,
  completedStories,
  onToggleFurigana,
  onCycleSpeechRate,
  onCompleteStory,
  onRecordActivity,
  onBackToMain,
}: GradedStoriesViewProps) {
  const [selectedStoryId, setSelectedStoryId] = useState<string>(GRADED_STORIES[0].id);
  const [showTranslations, setShowTranslations] = useState(false);
  const [activeToken, setActiveToken] = useState<StoryToken | null>(null);
  const [readingSentenceIndex, setReadingSentenceIndex] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const playbackAbortRef = useRef(false);

  const story: GradedStory =
    GRADED_STORIES.find((s) => s.id === selectedStoryId) ?? GRADED_STORIES[0];

  useEffect(() => {
    return () => {
      playbackAbortRef.current = true;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopAutoRead = () => {
    playbackAbortRef.current = true;
    setReadingSentenceIndex(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const handleSelectStory = (id: string) => {
    stopAutoRead();
    setSelectedStoryId(id);
    setActiveToken(null);
    setAnswers({});
  };

  const handleReadAloudStory = () => {
    if (readingSentenceIndex !== null) {
      stopAutoRead();
      return;
    }
    playbackAbortRef.current = false;
    onRecordActivity();

    const playNext = (idx: number) => {
      if (playbackAbortRef.current || idx >= story.sentences.length) {
        setReadingSentenceIndex(null);
        return;
      }
      setReadingSentenceIndex(idx);
      const sentence = story.sentences[idx];
      speakJapanese(sentence.fullKana);
      const approxMs = Math.max(1800, Math.round((sentence.fullKana.length * 190) / speechRate));
      window.setTimeout(() => {
        if (!playbackAbortRef.current) {
          playNext(idx + 1);
        }
      }, approxMs);
    };

    playNext(0);
  };

  const handleAnswerQuestion = (questionId: string, optionIndex: number) => {
    const next = { ...answers, [questionId]: optionIndex };
    setAnswers(next);
    onRecordActivity();

    const allAnswered = story.questions.every((q) => typeof next[q.id] === 'number');
    const allCorrect = story.questions.every((q) => next[q.id] === q.correctIndex);
    if (allAnswered && allCorrect) {
      onCompleteStory(story.id);
    }
  };

  const isCompleted = completedStories.includes(story.id);

  return (
    <div className="w-full max-w-5xl space-y-5" data-testid="graded-stories-view">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToMain}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors py-1"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Today</span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleFurigana}
            aria-pressed={showFurigana}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${
              showFurigana
                ? 'bg-[#212438] border-[#6482FF]/70 text-[#E2DFD8]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F]'
            }`}
          >
            Furigana: {showFurigana ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={() => setShowTranslations((prev) => !prev)}
            aria-pressed={showTranslations}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${
              showTranslations
                ? 'bg-[#0B291F] border-[#009966]/70 text-[#2CE09B]'
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F]'
            }`}
          >
            {showTranslations ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>English</span>
          </button>

          <button
            type="button"
            onClick={onCycleSpeechRate}
            aria-label={`Change audio speed (${speechRate.toFixed(1)}x)`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs font-mono font-bold text-[#9A948F] hover:text-[#E2DFD8]"
          >
            <Gauge className="w-3.5 h-3.5 text-[#FF6B91]" />
            <span>{speechRate.toFixed(1)}×</span>
          </button>
        </div>
      </div>

      {/* Title & Story Shelf */}
      <header className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#0B291F] border border-[#009966]/60 text-[#2CE09B] flex items-center justify-center shrink-0">
            <BookText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
              Graded Short Stories
            </h1>
            <p className="text-xs sm:text-sm text-[#9A948F]">
              Tap any Japanese word for an instant reading &amp; meaning card. Complete{' '}
              {completedStories.length}/{GRADED_STORIES.length} stories.
            </p>
          </div>
        </div>

        {/* Story Picker Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {GRADED_STORIES.map((item) => {
            const isActive = item.id === story.id;
            const done = completedStories.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectStory(item.id)}
                data-testid={`story-select-${item.id}`}
                className={`p-3.5 rounded-2xl border text-left transition-colors flex items-center gap-3 ${
                  isActive
                    ? 'bg-[#212438] border-[#6482FF]'
                    : 'bg-[#131417] border-[#2A2B31] hover:border-[#6482FF]/60'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-jp text-xl font-bold text-white shrink-0"
                  style={{ backgroundColor: item.accentHex }}
                >
                  {item.symbol}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-extrabold text-[#E2DFD8] truncate">
                      {item.title}
                    </span>
                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-[#2CE09B] shrink-0" />}
                  </div>
                  <div className="text-[11px] text-[#9A948F] truncate mt-0.5">{item.level}</div>
                </div>
              </button>
            );
          })}
        </div>
      </header>

      {/* Active Story Reading Surface */}
      <article className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#2A2B31]">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#2CE09B]">
              {story.level}
              {isCompleted ? ' · Completed' : ''}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#E2DFD8] mt-0.5">
              {story.title}
            </h2>
            <div className="font-jp text-sm text-[#9A948F] mt-0.5">{story.jpTitle}</div>
          </div>

          <button
            type="button"
            onClick={handleReadAloudStory}
            data-testid="read-story-aloud-btn"
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 ${
              readingSentenceIndex !== null
                ? 'bg-[#2B1620] border border-[#FF3366] text-[#FF6B91]'
                : 'bg-[#FF3366] hover:bg-[#E02857] text-white'
            }`}
          >
            {readingSentenceIndex !== null ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop Reading</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Read Story Aloud</span>
              </>
            )}
          </button>
        </div>

        {/* Tap-Word Instant Glossary Popover Banner */}
        <div
          data-testid="story-word-glossary"
          className="rounded-2xl bg-[#1A1C21] border border-[#2A2B31] p-3.5 min-h-[60px] flex items-center justify-between gap-3"
        >
          {activeToken && activeToken.meaning ? (
            <>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0">
                <span className="font-jp text-xl font-black text-[#E2DFD8]">
                  {activeToken.text}
                </span>
                {activeToken.reading && (
                  <span className="font-jp text-sm font-bold text-[#FF6B91]">
                    {activeToken.reading}
                  </span>
                )}
                {activeToken.romaji && (
                  <span className="font-mono text-xs text-[#6482FF]">{activeToken.romaji}</span>
                )}
                <span className="text-sm font-bold text-[#2CE09B]">{activeToken.meaning}</span>
                {activeToken.role && (
                  <span className="text-[11px] text-[#9A948F]">· {activeToken.role}</span>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => speakJapanese(activeToken.reading || activeToken.text)}
                  aria-label={`Pronounce ${activeToken.text}`}
                  className="w-8 h-8 rounded-lg bg-[#131417] border border-[#2A2B31] text-[#6482FF] hover:border-[#6482FF] flex items-center justify-center"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveToken(null)}
                  aria-label="Clear selected word"
                  className="w-8 h-8 rounded-lg bg-[#131417] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] flex items-center justify-center"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs text-[#9A948F]">
              Tap any highlighted word in the story below to inspect its reading, romaji, and
              meaning.
            </p>
          )}
        </div>

        {/* Tokenized Sentences */}
        <div className="space-y-3.5">
          {story.sentences.map((sentence, idx) => {
            const isSpeaking = readingSentenceIndex === idx;
            return (
              <div
                key={sentence.id}
                className={`p-4 rounded-2xl border transition-colors ${
                  isSpeaking
                    ? 'bg-[#212438] border-[#6482FF]'
                    : 'bg-[#1A1C21] border-[#2A2B31]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-end gap-x-1 gap-y-2 leading-loose font-jp text-lg sm:text-xl text-[#E2DFD8]">
                    {sentence.tokens.map((tok, tIdx) => {
                      const interactive = Boolean(tok.meaning);
                      const isSelected = activeToken === tok;
                      if (!interactive) {
                        return (
                          <span key={tIdx} className="select-none">
                            {tok.text}
                          </span>
                        );
                      }
                      return (
                        <button
                          key={tIdx}
                          type="button"
                          onClick={() => {
                            setActiveToken(tok);
                            speakJapanese(tok.reading || tok.text);
                          }}
                          data-testid={`story-token-${idx}-${tIdx}`}
                          className={`inline-flex flex-col items-center px-1.5 py-0.5 rounded-lg transition-colors border ${
                            isSelected
                              ? 'bg-[#2B1620] border-[#FF3366] text-[#FF6B91]'
                              : 'border-transparent hover:bg-[#131417] hover:border-[#6482FF]/60'
                          }`}
                        >
                          {showFurigana && tok.reading && (
                            <span className="text-[10px] font-medium text-[#9A948F] leading-none mb-0.5">
                              {tok.reading}
                            </span>
                          )}
                          <span className="leading-tight font-bold">{tok.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      speakJapanese(sentence.fullKana);
                      onRecordActivity();
                    }}
                    aria-label={`Read sentence ${idx + 1} aloud`}
                    className="w-9 h-9 rounded-xl bg-[#131417] border border-[#2A2B31] text-[#9A948F] hover:text-[#6482FF] hover:border-[#6482FF] flex items-center justify-center shrink-0 mt-0.5"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                {showTranslations && (
                  <p className="text-xs sm:text-sm text-[#9A948F] mt-2.5 pt-2 border-t border-[#2A2B31]">
                    {sentence.english}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </article>

      {/* Comprehension Check */}
      <section
        aria-label="Story comprehension check"
        data-testid="story-comprehension"
        className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 sm:p-6 space-y-4"
      >
        <div>
          <h3 className="text-base font-extrabold text-[#E2DFD8]">Quick Comprehension Check</h3>
          <p className="text-xs text-[#9A948F]">
            Answer both questions correctly to mark this story complete.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {story.questions.map((q, qIdx) => {
            const picked = answers[q.id];
            const isAnswered = typeof picked === 'number';
            const isCorrect = picked === q.correctIndex;

            return (
              <div
                key={q.id}
                className="p-4 rounded-2xl bg-[#1A1C21] border border-[#2A2B31] space-y-3"
              >
                <div className="text-sm font-bold text-[#E2DFD8]">
                  {qIdx + 1}. {q.prompt}
                </div>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = picked === optIdx;
                    const rightOpt = optIdx === q.correctIndex;
                    const style = !isAnswered
                      ? 'bg-[#131417] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF]'
                      : rightOpt
                        ? 'bg-[#0B291F] border-[#009966] text-[#2CE09B]'
                        : selected
                          ? 'bg-[#2B1620] border-[#FF3366] text-[#FF6B91]'
                          : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] opacity-60';

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleAnswerQuestion(q.id, optIdx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-colors ${style}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <p
                    className={`text-xs font-semibold ${
                      isCorrect ? 'text-[#2CE09B]' : 'text-[#FF6B91]'
                    }`}
                  >
                    {isCorrect ? 'Correct! ' : 'Try noticing: '}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
