import { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Gauge,
  LayoutGrid,
  Trophy,
  Volume2,
} from 'lucide-react';
import { MasteryMap, SpeechRate, StudyDeckEntry } from '../types';
import { speakJapanese } from '../utils/speech';
import {
  KANJI_RADICAL_FAMILIES,
  resolveRadicalMembers,
} from '../utils/radicals';

interface RadicalsViewProps {
  mastery: MasteryMap;
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onStudyFamily: (entries: StudyDeckEntry[], title: string) => void;
  onQuizFamily: (entries: StudyDeckEntry[], title: string) => void;
  onBackToMain: () => void;
}

export default function RadicalsView({
  mastery,
  speechRate,
  onCycleSpeechRate,
  onStudyFamily,
  onQuizFamily,
  onBackToMain,
}: RadicalsViewProps) {
  const [selectedFamilyId, setSelectedFamilyId] = useState(KANJI_RADICAL_FAMILIES[0].id);

  const familySummaries = useMemo(() => {
    return KANJI_RADICAL_FAMILIES.map((family) => {
      const members = resolveRadicalMembers(family, mastery);
      const mastered = members.filter((m) => m.status === 'mastered').length;
      return {
        family,
        members,
        mastered,
        total: members.length,
      };
    });
  }, [mastery]);

  const activeSummary = useMemo(
    () =>
      familySummaries.find((f) => f.family.id === selectedFamilyId) ?? familySummaries[0],
    [familySummaries, selectedFamilyId]
  );

  const activeEntries = useMemo(
    () => activeSummary.members.map((m) => m.entry),
    [activeSummary]
  );

  const familyTitle = `Radical ${activeSummary.family.radical} · ${activeSummary.family.name}`;

  return (
    <div className="w-full max-w-5xl px-2 sm:px-4 space-y-5">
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
          Kanji Radicals &amp; Components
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

      {/* Radical Family Selector Strip */}
      <section aria-label="Radical families" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {familySummaries.map(({ family, mastered, total }) => {
          const isSelected = family.id === activeSummary.family.id;
          return (
            <button
              key={family.id}
              type="button"
              onClick={() => setSelectedFamilyId(family.id)}
              className={`text-left p-3.5 rounded-2xl border transition-colors flex items-center gap-3 ${
                isSelected
                  ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                  : 'bg-[#131417] border-[#2A2B31] text-[#E2DFD8] hover:border-[#55524F]'
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-[#1A1C21] border border-[#2A2B31] flex items-center justify-center font-jp text-2xl font-black text-[#FF6B91] shrink-0">
                {family.radical}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs sm:text-sm font-extrabold truncate">{family.name}</div>
                <div className="text-[11px] text-[#9A948F] font-mono tabular-nums">
                  {mastered}/{total} mastered
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Active Family Stage */}
      <section className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#2A2B31]">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#2B1620] border border-[#FF3366]/60 flex flex-col items-center justify-center shrink-0">
              <span className="font-jp text-3xl font-black text-[#FF6B91] leading-none">
                {activeSummary.family.radical}
              </span>
              {activeSummary.family.variant && (
                <span className="font-jp text-[11px] text-[#9A948F] mt-0.5">
                  {activeSummary.family.variant}
                </span>
              )}
            </div>
            <div>
              <h2
                className="text-xl font-extrabold text-[#E2DFD8]"
                data-testid="active-radical-title"
              >
                {activeSummary.family.name}
              </h2>
              <div className="text-xs font-semibold text-[#6482FF] mt-0.5">
                Core meaning: {activeSummary.family.meaning} · {activeSummary.total} Kanji
              </div>
              <p className="text-xs sm:text-sm text-[#9A948F] mt-1.5 max-w-2xl leading-relaxed">
                {activeSummary.family.explanation}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onStudyFamily(activeEntries, familyTitle)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#212438] border border-[#6482FF] text-[#E2DFD8] font-bold text-xs sm:text-sm hover:bg-[#2B304D] transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-[#6482FF]" />
              <span>Study Family ({activeEntries.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onQuizFamily(activeEntries, familyTitle)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2D1B8F] text-white font-bold text-xs sm:text-sm hover:bg-[#432ED4] transition-colors whitespace-nowrap"
            >
              <Trophy className="w-4 h-4 text-[#E6B84C]" />
              <span>Quiz Family</span>
            </button>
          </div>
        </div>

        {/* Member Kanji Grid */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          data-testid="radical-members-grid"
        >
          {activeSummary.members.map(({ kanji, breakdown, status, entry }) => (
            <button
              key={`${entry.phase}-${kanji.char}`}
              type="button"
              onClick={() => speakJapanese(kanji.char)}
              className="text-left p-4 rounded-2xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] transition-colors flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="font-jp text-4xl font-black text-[#E2DFD8] leading-none">
                    {kanji.char}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {status === 'mastered' && (
                      <CheckCircle2
                        className="w-4 h-4 text-[#2CE09B]"
                        aria-label="Mastered"
                      />
                    )}
                    <Volume2 className="w-4 h-4 text-[#9A948F]" />
                  </div>
                </div>
                <div className="text-sm font-extrabold text-[#E2DFD8] mt-2">
                  {kanji.meaning}
                </div>
                <div className="text-xs font-jp text-[#FF6B91] mt-0.5">
                  {kanji.kunyomi} · <span className="text-[#6482FF]">{kanji.onyomi}</span>
                </div>
              </div>
              <p className="text-xs text-[#9A948F] leading-snug pt-2 border-t border-[#2A2B31]">
                {breakdown}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
