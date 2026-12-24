import { motion } from 'motion/react';
import { CheckCircle2, ChevronRight, Compass } from 'lucide-react';
import { MasteryMap, Phase } from '../types';
import { computeMasteryStats, PHASE_META, PHASE_ORDER } from '../utils/studyEngine';
import { computeLearningPathProgress, getStudioById } from '../utils/navigation';
import { getStudioAccentClasses, getStudioIcon } from './studioIcons';

interface LearnViewProps {
  mastery: MasteryMap;
  onSelectPhase: (phase: Phase) => void;
  onOpenStudio: (studioId: string) => void;
}

const PHASE_SUBTITLES: Record<Phase, string> = {
  hiragana: 'Core phonetic script · Gojūon, Dakuten & Yōon',
  katakana: 'Loanwords, menus & foreign names',
  kanji1: 'Numbers, time, days & nature basics',
  kanji2: 'Actions, senses, people & everyday places',
  kanji3: 'Family, life, adjectives & travel kanji',
  kanji4: 'Directions, weather, transport & JLPT N5 completion',
};

export default function LearnView({
  mastery,
  onSelectPhase,
  onOpenStudio,
}: LearnViewProps) {
  const phaseStats = PHASE_ORDER.map((phaseId) => {
    const meta = PHASE_META[phaseId];
    return {
      meta,
      stats: computeMasteryStats(phaseId, meta.data, mastery),
    };
  });

  const totalCharacters = phaseStats.reduce((sum, p) => sum + p.stats.total, 0);
  const totalMastered = phaseStats.reduce((sum, p) => sum + p.stats.mastered, 0);
  const { stages, activeStage } = computeLearningPathProgress(mastery);

  return (
    <div className="w-full max-w-5xl space-y-7" data-testid="learn-view">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
            Learn Kana &amp; Kanji
          </h1>
          <p className="text-xs sm:text-sm text-[#9A948F] mt-1 tabular-nums">
            <strong className="text-[#E2DFD8] font-semibold">{totalMastered}</strong> of{' '}
            {totalCharacters} characters mastered · Active focus: Stage {activeStage.stageNumber} (
            {activeStage.title})
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectPhase(activeStage.phase)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF3366] hover:bg-[#E02857] text-white font-bold text-xs transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <span>Continue Stage {activeStage.stageNumber}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </header>

      {/* Core Curriculum Phase Cards (3x2 Signature Palette) */}
      <section aria-label="Character phases">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-extrabold text-[#E2DFD8] uppercase tracking-wider">
            Character Decks
          </h2>
          <span className="text-xs text-[#9A948F]">6 progressive levels</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-5">
          {phaseStats.map(({ meta, stats: pStats }, idx) => (
            <motion.button
              key={meta.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14, delay: idx * 0.02 }}
              onClick={() => onSelectPhase(meta.id)}
              data-testid={`phase-card-${meta.id}`}
              className="relative pb-2.5 flex flex-col text-left group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3366]"
            >
              {/* Back-most stacked card layer */}
              <div
                aria-hidden="true"
                className={`absolute inset-x-4 bottom-0 top-3 rounded-2xl ${meta.color} opacity-45 border border-white/10 transition-transform duration-200 group-hover:translate-y-1`}
              />
              {/* Middle stacked card layer */}
              <div
                aria-hidden="true"
                className={`absolute inset-x-2 bottom-1 top-1.5 rounded-2xl ${meta.color} opacity-70 border border-white/10 transition-transform duration-200 group-hover:translate-y-0.5`}
              />
              {/* Front tactile deck face */}
              <div
                className={`relative z-10 w-full p-5 rounded-2xl ${meta.color} text-white border border-white/15 shadow-lg overflow-hidden transition-transform duration-200 group-hover:-translate-y-1`}
              >
                <div
                  aria-hidden="true"
                  className="font-jp absolute -right-2 -bottom-5 opacity-12 group-hover:opacity-20 transition-opacity select-none pointer-events-none"
                >
                  <span className="text-[6rem] font-bold leading-none">{meta.symbol}</span>
                </div>

                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="font-jp text-3xl font-bold leading-none">{meta.symbol}</span>
                    <span className="text-xs font-mono font-bold text-white/85 tabular-nums">
                      {pStats.mastered}/{pStats.total}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold tracking-tight">{meta.label}</h3>
                  <p className="text-xs text-white/85 mt-0.5 line-clamp-1">
                    {PHASE_SUBTITLES[meta.id]}
                  </p>

                  <div className="mt-4 h-1.5 w-full rounded-full bg-black/25 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white/90 transition-all duration-300"
                      style={{ width: `${pStats.percentMastered}%` }}
                    />
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Guided 6-Stage Learning Path */}
      <section aria-label="Guided 6-stage learning path" data-testid="guided-learning-path">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#FF6B91]" />
            <h2 className="text-sm font-extrabold text-[#E2DFD8] uppercase tracking-wider">
              Guided Learning Path (Stages 1–6)
            </h2>
          </div>
          <span className="text-xs text-[#9A948F]">Characters paired with practice labs</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stages.map((stage) => {
            const phaseMeta = PHASE_META[stage.phase];
            const isActive = stage.status === 'active';
            const isCompleted = stage.status === 'completed';
            const pairedStudios = stage.pairedStudioIds
              .map((id) => getStudioById(id))
              .filter((s): s is NonNullable<typeof s> => Boolean(s));

            return (
              <div
                key={stage.id}
                data-testid={`roadmap-${stage.id}`}
                className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 transition-colors ${
                  isActive
                    ? 'bg-[#171923] border-[#6482FF]/70'
                    : 'bg-[#131417] border-[#2A2B31]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#9A948F] tabular-nums">
                      STAGE 0{stage.stageNumber}
                    </span>
                    <span
                      className={`text-xs font-bold inline-flex items-center gap-1 ${
                        isCompleted
                          ? 'text-[#2CE09B]'
                          : isActive
                            ? 'text-[#FF6B91]'
                            : 'text-[#9A948F]'
                      }`}
                    >
                      {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>
                        {isCompleted ? 'Completed' : isActive ? 'Current Stage' : 'Up Next'}
                      </span>
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-[#E2DFD8]">{stage.title}</h3>
                    <p className="text-xs text-[#9A948F] mt-0.5 leading-relaxed">
                      {stage.subtitle}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#9A948F] tabular-nums">
                      <span>{phaseMeta.label} mastery</span>
                      <span>
                        {stage.mastered}/{stage.total} ({stage.percent}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#22242A] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${stage.percent}%`,
                          backgroundColor: isCompleted ? '#2CE09B' : phaseMeta.accentHex,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#2A2B31]">
                  <button
                    type="button"
                    onClick={() => onSelectPhase(stage.phase)}
                    className={`w-full inline-flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                      isActive
                        ? 'bg-[#FF3366] hover:bg-[#E02857] text-white'
                        : 'bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] text-[#E2DFD8]'
                    }`}
                  >
                    <span>Study {phaseMeta.label}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    {pairedStudios.map((studio) => {
                      const Icon = getStudioIcon(studio.id);
                      const accent = getStudioAccentClasses(studio.accent);
                      return (
                        <button
                          key={studio.id}
                          type="button"
                          onClick={() => onOpenStudio(studio.id)}
                          className={`px-2.5 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] ${accent.hoverBorder} flex items-center gap-1.5 text-[11px] font-semibold text-[#E2DFD8] transition-colors truncate`}
                        >
                          <Icon className={`w-3.5 h-3.5 shrink-0 ${accent.accentText}`} />
                          <span className="truncate">{studio.shortTitle}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
