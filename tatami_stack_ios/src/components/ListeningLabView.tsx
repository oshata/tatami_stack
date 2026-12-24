import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Gauge,
  Headphones,
  LayoutGrid,
  Play,
  Repeat,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LISTENING_TRACKS, ListeningTrack } from '../data/listeningLab';
import { SpeechRate } from '../types';
import { speakJapanese, stopSpeech } from '../utils/speech';

interface ListeningLabViewProps {
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

export default function ListeningLabView({
  speechRate,
  onCycleSpeechRate,
  onRecordActivity,
  onBackToMain,
}: ListeningLabViewProps) {
  const [trackId, setTrackId] = useState<string>(LISTENING_TRACKS[0].id);
  const [showJapanese, setShowJapanese] = useState(false);
  const [showKana, setShowKana] = useState(false);
  const [showEnglish, setShowEnglish] = useState(false);

  // Playback state
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const playTimerRef = useRef<number | null>(null);
  const playingRef = useRef(false);

  // Comprehension answers keyed by trackId -> { [questionId]: selectedOptionIdx }
  const [answersByTrack, setAnswersByTrack] = useState<Record<string, Record<string, number>>>({});

  const track: ListeningTrack =
    LISTENING_TRACKS.find((t) => t.id === trackId) ?? LISTENING_TRACKS[0];
  const trackAnswers = answersByTrack[track.id] ?? {};

  const stopPlayback = useCallback(() => {
    playingRef.current = false;
    setIsPlayingAll(false);
    setActiveLineIdx(null);
    if (playTimerRef.current !== null) {
      window.clearTimeout(playTimerRef.current);
      playTimerRef.current = null;
    }
    stopSpeech();
  }, []);

  useEffect(() => {
    return () => stopPlayback();
  }, [stopPlayback]);

  const speakLineWithAdvance = useCallback(
    (lines: ListeningTrack['lines'], index: number) => {
      if (!playingRef.current || index >= lines.length) {
        stopPlayback();
        return;
      }

      const line = lines[index];
      setActiveLineIdx(index);

      const estimatedMs = Math.max(2000, Math.round((line.kana.length * 145) / speechRate));
      speakJapanese(line.kana);

      playTimerRef.current = window.setTimeout(() => {
        if (!playingRef.current) return;
        speakLineWithAdvance(lines, index + 1);
      }, estimatedMs);
    },
    [speechRate, stopPlayback]
  );

  const handleTogglePlayAll = () => {
    if (isPlayingAll) {
      stopPlayback();
      return;
    }
    stopPlayback();
    playingRef.current = true;
    setIsPlayingAll(true);
    speakLineWithAdvance(track.lines, 0);
  };

  const handlePlaySingleLine = (idx: number) => {
    stopPlayback();
    const line = track.lines[idx];
    if (!line) return;
    setActiveLineIdx(idx);
    speakJapanese(line.kana);
    const ms = Math.max(1800, Math.round((line.kana.length * 140) / speechRate));
    playTimerRef.current = window.setTimeout(() => {
      setActiveLineIdx(null);
      playTimerRef.current = null;
    }, ms);
  };

  const handleSelectTrack = (nextId: string) => {
    stopPlayback();
    setTrackId(nextId);
    setShowJapanese(false);
    setShowKana(false);
    setShowEnglish(false);
  };

  const handleAnswerQuestion = (questionId: string, optionIdx: number) => {
    if (trackAnswers[questionId] !== undefined) return;
    setAnswersByTrack((prev) => ({
      ...prev,
      [track.id]: {
        ...(prev[track.id] ?? {}),
        [questionId]: optionIdx,
      },
    }));
    onRecordActivity();
  };

  const answeredCount = Object.keys(trackAnswers).length;
  const correctCount = track.questions.filter(
    (q) => trackAnswers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="w-full max-w-5xl px-2 sm:px-4 pb-10" data-testid="listening-lab-view">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <button
          type="button"
          onClick={() => {
            stopPlayback();
            onBackToMain();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors py-1.5"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Main Menu</span>
        </button>

        <button
          type="button"
          onClick={onCycleSpeechRate}
          aria-label={`Change audio speed (currently ${speechRate.toFixed(1)}x)`}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs font-mono font-bold text-[#9A948F] hover:text-[#E2DFD8] transition-colors whitespace-nowrap"
        >
          <Gauge className="w-3.5 h-3.5 text-[#6482FF]" />
          <span>Speed {speechRate.toFixed(1)}×</span>
        </button>
      </div>

      {/* Title */}
      <div className="mb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
          Listening &amp; Audio Shadowing Lab
        </h1>
        <p className="text-sm text-[#9A948F] mt-1">
          Listen first with transcripts hidden, shadow each spoken line out loud, then test your comprehension.
        </p>
      </div>

      {/* Track Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-5">
        {LISTENING_TRACKS.map((item) => {
          const active = item.id === track.id;
          const ans = answersByTrack[item.id] ?? {};
          const done =
            Object.keys(ans).length === item.questions.length &&
            item.questions.every((q) => ans[q.id] === q.correctIndex);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTrack(item.id)}
              aria-pressed={active}
              data-testid={`listening-track-${item.id}`}
              className={`text-left p-3.5 rounded-2xl border transition-all relative ${
                active
                  ? 'bg-[#1D233A] border-[#6482FF]'
                  : 'bg-[#131417] border-[#2A2B31] hover:border-[#4A4D58]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#6482FF]">
                  {item.level}
                </span>
                <span className="text-[10px] font-mono text-[#9A948F]">{item.durationLabel}</span>
              </div>
              <div className="text-sm font-extrabold text-[#E2DFD8] mt-1 pr-5">{item.title}</div>
              <div className="font-jp text-xs text-[#9A948F] mt-0.5">{item.jpTitle}</div>
              {done && (
                <CheckCircle2
                  className="w-4 h-4 text-[#2CE09B] absolute top-3.5 right-3"
                  aria-label="Completed"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Main Two-Column Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Audio Player & Layered Transcript */}
        <section className="lg:col-span-7 bg-[#131417] border border-[#2A2B31] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[#6482FF]">{track.setting}</span>
              <h2 className="text-xl font-extrabold text-[#E2DFD8] mt-0.5">
                {track.title}{' '}
                <span className="font-jp font-semibold text-base text-[#9A948F] ml-1">
                  {track.jpTitle}
                </span>
              </h2>
              <p className="text-xs text-[#9A948F] mt-1">{track.summary}</p>
            </div>
          </div>

          {/* Primary Audio Transport Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#191B20] border border-[#2E3038]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlayAll}
                data-testid="listening-play-all-btn"
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-colors whitespace-nowrap ${
                  isPlayingAll
                    ? 'bg-[#2B1620] border border-[#FF3366] text-[#FF6B91]'
                    : 'bg-[#6482FF] hover:bg-[#7A94FF] text-white'
                }`}
              >
                {isPlayingAll ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlayingAll ? 'Stop Clip' : 'Play Full Clip'}</span>
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#9A948F]">
                <Headphones className="w-3.5 h-3.5 text-[#6482FF]" />
                <span>{track.lines.length} spoken lines</span>
              </span>
            </div>

            {/* Layered Transcript Toggles */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowJapanese((v) => !v)}
                aria-pressed={showJapanese}
                data-testid="toggle-jp-transcript"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors ${
                  showJapanese
                    ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                    : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                {showJapanese ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>Japanese</span>
              </button>
              <button
                type="button"
                onClick={() => setShowKana((v) => !v)}
                aria-pressed={showKana}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors ${
                  showKana
                    ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                    : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                Kana
              </button>
              <button
                type="button"
                onClick={() => setShowEnglish((v) => !v)}
                aria-pressed={showEnglish}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors ${
                  showEnglish
                    ? 'bg-[#0B291F] border-[#009966] text-[#2CE09B]'
                    : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Line-by-Line Shadowing List */}
          <div className="space-y-2" data-testid="listening-lines-list">
            {track.lines.map((line, idx) => {
              const isActive = activeLineIdx === idx;
              return (
                <div
                  key={line.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isActive
                      ? 'bg-[#1D233A] border-[#6482FF]'
                      : 'bg-[#191B20] border-[#2A2B31]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#22242A] text-[#9A948F]">
                          Line {idx + 1} · {line.speaker}
                        </span>
                        {isActive && (
                          <span className="text-[11px] font-bold text-[#6482FF]">Speaking…</span>
                        )}
                      </div>

                      {showJapanese ? (
                        <p className="font-jp text-base font-bold text-[#E2DFD8] leading-snug pt-0.5">
                          {line.jp}
                        </p>
                      ) : (
                        <p className="text-xs italic text-[#9A948F]/80 pt-0.5">
                          Listening-first mode — tap &ldquo;Japanese&rdquo; above to reveal script.
                        </p>
                      )}

                      {showKana && (
                        <p className="font-jp text-xs text-[#7B96FF] leading-relaxed">
                          {line.kana}
                        </p>
                      )}

                      {showEnglish && (
                        <p className="text-xs text-[#2CE09B] leading-relaxed">{line.en}</p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePlaySingleLine(idx)}
                      aria-label={`Shadow repeat line ${idx + 1}`}
                      title="Shadow repeat this line"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#212438] border border-[#6482FF]/50 text-xs font-bold text-[#E2DFD8] hover:bg-[#2B304D] shrink-0 transition-colors"
                    >
                      <Repeat className="w-3.5 h-3.5 text-[#6482FF]" />
                      <span>Shadow</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Key Vocabulary */}
          <div className="pt-2 border-t border-[#2A2B31]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A948F] mb-2">
              Key Vocabulary in This Clip
            </div>
            <div className="flex flex-wrap gap-2">
              {track.keyVocab.map((v) => (
                <button
                  key={v.jp}
                  type="button"
                  onClick={() => speakJapanese(v.reading)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#191B20] border border-[#2A2B31] hover:border-[#6482FF] text-xs transition-colors"
                >
                  <Volume2 className="w-3 h-3 text-[#6482FF]" />
                  <span className="font-jp font-bold text-[#E2DFD8]">{v.jp}</span>
                  <span className="font-jp text-[#9A948F]">({v.reading})</span>
                  <span className="text-[#9A948F]">— {v.meaning}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Comprehension Check */}
        <aside className="lg:col-span-5 bg-[#131417] border border-[#2A2B31] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#E2DFD8]">Comprehension Check</h2>
              <p className="text-xs text-[#9A948F]">Answer based on what you heard</p>
            </div>
            <span
              data-testid="listening-score-badge"
              className="px-2.5 py-1 rounded-lg bg-[#1A1C21] border border-[#2A2B31] text-xs font-mono font-bold text-[#2CE09B]"
            >
              {correctCount} / {track.questions.length}
            </span>
          </div>

          <div className="space-y-4">
            {track.questions.map((q, qIdx) => {
              const chosen = trackAnswers[q.id];
              const isAnswered = chosen !== undefined;
              return (
                <div
                  key={q.id}
                  data-testid={`listening-question-${qIdx}`}
                  className="p-3.5 rounded-xl bg-[#191B20] border border-[#2A2B31] space-y-2.5"
                >
                  <p className="text-xs sm:text-sm font-bold text-[#E2DFD8]">
                    {qIdx + 1}. {q.prompt}
                  </p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, oIdx) => {
                      const isCorrect = oIdx === q.correctIndex;
                      const isSelected = chosen === oIdx;
                      let cls =
                        'bg-[#131417] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF]';
                      if (isAnswered) {
                        if (isCorrect) {
                          cls = 'bg-[#0B291F] border-[#009966] text-[#2CE09B]';
                        } else if (isSelected) {
                          cls = 'bg-[#2B1620] border-[#FF3366] text-[#FF6B91]';
                        } else {
                          cls = 'bg-[#131417] border-[#2A2B31] text-[#9A948F] opacity-55';
                        }
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleAnswerQuestion(q.id, oIdx)}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className="pt-1.5 flex items-start justify-between gap-2 text-xs">
                      <div className="flex items-start gap-1.5">
                        {chosen === q.correctIndex ? (
                          <CheckCircle2 className="w-4 h-4 text-[#2CE09B] shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[#FF6B91] shrink-0 mt-0.5" />
                        )}
                        <span className="text-[#9A948F]">{q.explanation}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePlaySingleLine(q.hintLineIndex)}
                        className="text-[11px] font-bold text-[#6482FF] hover:underline shrink-0"
                      >
                        Hear Clue
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {answeredCount === track.questions.length && (
            <button
              type="button"
              onClick={() => {
                setAnswersByTrack((prev) => {
                  const next = { ...prev };
                  delete next[track.id];
                  return next;
                });
              }}
              className="w-full py-2.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs font-bold text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
            >
              Reset Quiz for This Clip
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
