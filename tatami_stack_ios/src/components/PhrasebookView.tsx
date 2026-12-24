import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  Headphones,
  Lightbulb,
  Plane,
  Play,
  Search,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  SURVIVAL_CATEGORIES,
  SURVIVAL_PHRASES,
  SurvivalCategoryId,
  SurvivalPhrase,
} from '../data/survivalPhrases';
import { speakJapanese, stopSpeech } from '../utils/speech';

interface PhrasebookViewProps {
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

type ShadowPhase = 'idle' | 'slow' | 'repeat' | 'natural';

export default function PhrasebookView({
  onRecordActivity,
  onBackToMain,
}: PhrasebookViewProps) {
  const [activeCategory, setActiveCategory] = useState<SurvivalCategoryId | 'all'>('dining');
  const [searchQuery, setSearchQuery] = useState('');
  const [staffModalPhrase, setStaffModalPhrase] = useState<SurvivalPhrase | null>(null);

  // Hands-free Shadowing Loop state
  const [shadowing, setShadowing] = useState(false);
  const [shadowIndex, setShadowIndex] = useState(0);
  const [shadowPhase, setShadowPhase] = useState<ShadowPhase>('idle');

  const timerRef = useRef<number | null>(null);
  const cancelledRef = useRef(false);

  const visiblePhrases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SURVIVAL_PHRASES.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        p.japanese.toLowerCase().includes(q) ||
        p.kana.toLowerCase().includes(q) ||
        p.romaji.toLowerCase().includes(q) ||
        p.english.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  const stopShadowing = () => {
    cancelledRef.current = true;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    stopSpeech();
    setShadowing(false);
    setShadowPhase('idle');
  };

  // Stop shadowing when changing filters or unmounting
  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    stopShadowing();
    setShadowIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, searchQuery]);

  // Escape closes Show-to-Staff modal
  useEffect(() => {
    if (!staffModalPhrase) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStaffModalPhrase(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [staffModalPhrase]);

  const runShadowStep = (index: number, list: SurvivalPhrase[]) => {
    if (cancelledRef.current || list.length === 0) return;
    const safeIdx = index % list.length;
    const phrase = list[safeIdx];
    setShadowIndex(safeIdx);
    setShadowPhase('slow');

    // Step 1: 0.7x Slow clear pass
    speakJapanese(phrase.kana, 0.7);
    const slowMs = Math.max(2200, Math.min(4200, phrase.kana.length * 145));

    timerRef.current = window.setTimeout(() => {
      if (cancelledRef.current) return;
      // Step 2: 2.5s Repeat Aloud pause
      setShadowPhase('repeat');
      timerRef.current = window.setTimeout(() => {
        if (cancelledRef.current) return;
        // Step 3: 1.0x Natural cadence pass
        setShadowPhase('natural');
        speakJapanese(phrase.kana, 1.0);
        const naturalMs = Math.max(1900, Math.min(3400, phrase.kana.length * 105));
        onRecordActivity();

        timerRef.current = window.setTimeout(() => {
          if (cancelledRef.current) return;
          runShadowStep(safeIdx + 1, list);
        }, naturalMs);
      }, 2500);
    }, slowMs);
  };

  const startShadowingFrom = (startIdx = 0) => {
    if (visiblePhrases.length === 0) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    cancelledRef.current = false;
    setShadowing(true);
    runShadowStep(startIdx, visiblePhrases);
  };

  const activeShadowPhrase = shadowing ? visiblePhrases[shadowIndex] : null;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pb-12" data-testid="phrasebook-view">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopShadowing();
              onBackToMain();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1A1B1F] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#3A3C44] text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#E2DFD8] flex items-center gap-2">
              <Plane className="w-5 h-5 text-[#38B48B]" />
              <span>Japan Survival Phrasebook</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#9A948F]">
              30 essential travel phrases with Show-to-Staff cards &amp; hands-free audio shadowing.
            </p>
          </div>
        </div>
      </div>

      {/* Shadowing Loop Controller Bar */}
      <div
        data-testid="shadowing-bar"
        className={`rounded-2xl border p-4 mb-5 transition-colors ${
          shadowing
            ? 'bg-[#38B48B]/12 border-[#38B48B]/45'
            : 'bg-[#1A1B1F] border-[#2A2B31]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                shadowing ? 'bg-[#38B48B] text-[#111214]' : 'bg-[#25262C] text-[#38B48B]'
              }`}
            >
              <Headphones className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[#E2DFD8] flex items-center gap-2 flex-wrap">
                <span>Hands-Free Shadowing Loop</span>
                {shadowing && (
                  <span
                    data-testid="shadowing-phase-badge"
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider ${
                      shadowPhase === 'slow'
                        ? 'bg-[#6482FF]/20 text-[#6482FF]'
                        : shadowPhase === 'repeat'
                          ? 'bg-[#E6B84C]/20 text-[#E6B84C]'
                          : 'bg-[#38B48B]/20 text-[#38B48B]'
                    }`}
                  >
                    {shadowPhase === 'slow'
                      ? '1/3 · Slow 0.7×'
                      : shadowPhase === 'repeat'
                        ? '2/3 · Repeat Aloud!'
                        : '3/3 · Natural 1.0×'}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#9A948F] mt-0.5 truncate">
                {activeShadowPhrase
                  ? `Now shadowing (${shadowIndex + 1}/${visiblePhrases.length}): ${activeShadowPhrase.japanese} — ${activeShadowPhrase.english}`
                  : 'Listen at 0.7× slow → 2.5s repeat aloud pause → 1.0× natural speed → auto-advance.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => (shadowing ? stopShadowing() : startShadowingFrom(0))}
            disabled={visiblePhrases.length === 0}
            data-testid="shadowing-toggle-btn"
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors shrink-0 disabled:opacity-40 ${
              shadowing
                ? 'bg-[#FF3366] hover:bg-[#e52a59] text-white'
                : 'bg-[#38B48B] hover:opacity-95 text-[#111214]'
            }`}
          >
            {shadowing ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop Shadowing</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start Shadowing</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Category Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
              activeCategory === 'all'
                ? 'bg-[#FF3366]/15 border-[#FF3366]/50 text-[#E2DFD8]'
                : 'bg-[#1A1B1F] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
            }`}
          >
            All ({SURVIVAL_PHRASES.length})
          </button>
          {SURVIVAL_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                data-testid={`phrasebook-cat-${cat.id}`}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  active
                    ? 'bg-[#FF3366]/15 border-[#FF3366]/50 text-[#E2DFD8]'
                    : 'bg-[#1A1B1F] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#9A948F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter phrases..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#1A1B1F] border border-[#2A2B31] text-xs sm:text-sm text-[#E2DFD8] placeholder-[#9A948F] focus:outline-none focus:border-[#FF3366]/60"
          />
        </div>
      </div>

      {/* Phrase Cards Grid */}
      {visiblePhrases.length === 0 ? (
        <div className="bg-[#1A1B1F] border border-[#2A2B31] rounded-2xl p-8 text-center text-sm text-[#9A948F]">
          No travel phrases match &ldquo;{searchQuery}&rdquo;. Try clearing your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visiblePhrases.map((phrase, idx) => {
            const isActiveShadow = shadowing && shadowIndex === idx;
            return (
              <div
                key={phrase.id}
                data-testid={`phrase-card-${phrase.id}`}
                className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between transition-all ${
                  isActiveShadow
                    ? 'bg-[#1A1B1F] border-[#38B48B] ring-2 ring-[#38B48B]/30'
                    : 'bg-[#1A1B1F] border-[#2A2B31] hover:border-[#3A3C44]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-lg sm:text-xl font-jp font-extrabold text-[#E2DFD8] leading-snug">
                      {phrase.japanese}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        speakJapanese(phrase.kana, 0.9);
                        onRecordActivity();
                      }}
                      title="Play Japanese audio"
                      className="p-2 rounded-xl bg-[#25262C] text-[#E2DFD8] hover:bg-[#FF3366] hover:text-white transition-colors shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-xs font-jp text-[#9A948F] mt-1">{phrase.kana}</div>
                  <div className="text-xs font-mono text-[#6482FF] mt-0.5">{phrase.romaji}</div>

                  <div className="text-sm sm:text-base font-bold text-[#E2DFD8] mt-3 pt-3 border-t border-[#2A2B31]">
                    {phrase.english}
                  </div>

                  <div className="mt-2.5 flex items-start gap-2 text-xs text-[#9A948F] bg-[#131417] border border-[#2A2B31] rounded-xl p-2.5">
                    <Lightbulb className="w-3.5 h-3.5 text-[#E6B84C] shrink-0 mt-0.5" />
                    <span>{phrase.tip}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStaffModalPhrase(phrase)}
                    data-testid={`show-staff-btn-${phrase.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#FF3366]/15 hover:bg-[#FF3366]/25 border border-[#FF3366]/40 text-xs font-extrabold text-[#FF3366] transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Show to Staff</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startShadowingFrom(idx)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#25262C] hover:bg-[#2F3139] text-xs font-bold text-[#E2DFD8] transition-colors"
                    title="Start Shadowing Loop from this phrase"
                  >
                    <Headphones className="w-3.5 h-3.5 text-[#38B48B]" />
                    <span>Shadow</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full-Screen High-Contrast Show-to-Staff Modal */}
      {staffModalPhrase && (
        <div
          data-testid="show-to-staff-modal"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#0D0E11]/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setStaffModalPhrase(null)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-[#FFFFFF] text-[#18181B] shadow-2xl border border-[#E5DFD5] p-6 sm:p-10 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#D81B50]">
                Show to Staff · スタッフの方へ
              </span>
              <button
                type="button"
                onClick={() => setStaffModalPhrase(null)}
                data-testid="close-staff-modal-btn"
                className="p-2 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE3D7] text-[#18181B] transition-colors"
                aria-label="Close card"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center py-4">
              <div className="text-3xl sm:text-5xl font-jp font-extrabold text-[#18181B] leading-tight">
                {staffModalPhrase.japanese}
              </div>
              <div className="text-base sm:text-lg font-jp text-[#57534E] mt-4">
                {staffModalPhrase.kana}
              </div>
              <div className="mt-5 inline-block px-4 py-2 rounded-2xl bg-[#F4EFE6] text-sm sm:text-base font-jp font-bold text-[#292524]">
                {staffModalPhrase.staffNote}
              </div>
              <div className="mt-6 pt-5 border-t border-[#E7E2D9] text-base sm:text-lg font-bold text-[#57534E]">
                {staffModalPhrase.english}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => speakJapanese(staffModalPhrase.kana, 0.85)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#D81B50] hover:bg-[#B81644] text-white font-extrabold text-sm transition-colors"
              >
                <Volume2 className="w-4 h-4" />
                <span>Play Audio</span>
              </button>
              <button
                type="button"
                onClick={() => setStaffModalPhrase(null)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#F4EFE6] hover:bg-[#E7E0D4] text-[#18181B] font-bold text-sm transition-colors"
              >
                <span>Close</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
