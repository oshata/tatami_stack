import { useState } from 'react';
import { ChevronRight, Clock, Pin, Printer } from 'lucide-react';
import { RecentDestination } from '../types';
import { STUDIO_CATALOG, StudioCategory } from '../utils/navigation';
import { getStudioAccentClasses, getStudioIcon } from './studioIcons';

export type PracticeFilterTab = 'all' | StudioCategory | 'pinned';

interface PracticeHubViewProps {
  initialFilter?: PracticeFilterTab;
  pinnedStudios: string[];
  recentDestinations: RecentDestination[];
  customDecksCount: number;
  onTogglePin: (studioId: string) => void;
  onOpenStudio: (studioId: string) => void;
  onOpenPrintableSheets: () => void;
}

export default function PracticeHubView({
  initialFilter = 'all',
  pinnedStudios,
  recentDestinations,
  customDecksCount,
  onTogglePin,
  onOpenStudio,
  onOpenPrintableSheets,
}: PracticeHubViewProps) {
  const [filterTab, setFilterTab] = useState<PracticeFilterTab>(initialFilter);

  const recentStudios = recentDestinations.filter((d) => d.kind === 'studio');

  const tabs: Array<{ id: PracticeFilterTab; label: string; count: number }> = [
    { id: 'all', label: 'All', count: STUDIO_CATALOG.length },
    {
      id: 'speaking',
      label: 'Speaking & Reading',
      count: STUDIO_CATALOG.filter((s) => s.category === 'speaking').length,
    },
    {
      id: 'grammar',
      label: 'Grammar & Drills',
      count: STUDIO_CATALOG.filter((s) => s.category === 'grammar').length,
    },
    {
      id: 'writing',
      label: 'Writing & Tools',
      count: STUDIO_CATALOG.filter((s) => s.category === 'writing').length,
    },
    {
      id: 'pinned',
      label: 'Pinned',
      count: pinnedStudios.length,
    },
  ];

  const visibleStudios =
    filterTab === 'all'
      ? STUDIO_CATALOG
      : filterTab === 'pinned'
        ? STUDIO_CATALOG.filter((s) => pinnedStudios.includes(s.id))
        : STUDIO_CATALOG.filter((s) => s.category === filterTab);

  return (
    <div className="w-full max-w-5xl space-y-5" data-testid="practice-hub-view">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
            Practice Studios
          </h1>
          <p className="text-xs sm:text-sm text-[#9A948F] mt-1">
            {STUDIO_CATALOG.length} interactive labs for reading, speaking, grammar, and writing.
            Pin up to 6 favorites to your sidebar.
          </p>
        </div>

        <span className="text-xs font-mono text-[#9A948F] tabular-nums shrink-0">
          {pinnedStudios.length} / 6 pinned
        </span>
      </header>

      {/* Recently Used Studios Strip */}
      {recentStudios.length > 0 && (
        <section
          aria-label="Recently used studios"
          className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-3.5 flex flex-wrap items-center gap-2"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A948F] mr-1">
            <Clock className="w-3.5 h-3.5 text-[#6482FF]" />
            <span>Recent:</span>
          </span>
          {recentStudios.map((dest) => (
            <button
              key={dest.id}
              type="button"
              onClick={() => onOpenStudio(dest.target)}
              className="px-3 py-1.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] text-xs font-bold text-[#E2DFD8] transition-colors whitespace-nowrap"
            >
              {dest.label}
            </button>
          ))}
        </section>
      )}

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter practice studios"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {tabs.map((tab) => {
          const isSelected = filterTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-testid={`practice-tab-${tab.id}`}
              onClick={() => setFilterTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 border ${
                isSelected
                  ? 'bg-[#212438] text-[#E2DFD8] border-[#6482FF]/60'
                  : 'bg-[#131417] text-[#9A948F] border-[#2A2B31] hover:text-[#E2DFD8]'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* Studio Cards Grid */}
      {visibleStudios.length === 0 ? (
        <div className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-8 text-center">
          <p className="text-sm font-bold text-[#E2DFD8]">No pinned studios yet</p>
          <p className="text-xs text-[#9A948F] mt-1">
            Switch to All and tap the pin icon on any studio to keep it in your sidebar and Today
            launchpad.
          </p>
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className="mt-4 px-4 py-2 rounded-xl bg-[#212438] border border-[#6482FF] text-xs font-bold text-[#E2DFD8]"
          >
            Browse All {STUDIO_CATALOG.length} Studios
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {visibleStudios.map((studio) => {
            const Icon = getStudioIcon(studio.id);
            const accent = getStudioAccentClasses(studio.accent);
            const isPinned = pinnedStudios.includes(studio.id);
            const isCustomDecks = studio.id === 'custom-decks';

            return (
              <div
                key={studio.id}
                data-testid={`${studio.id}-card`}
                className={`p-4 rounded-2xl bg-[#131417] border border-[#2A2B31] ${accent.hoverBorder} transition-colors flex flex-col justify-between gap-3`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenStudio(studio.id)}
                      className="flex items-center gap-3 text-left min-w-0 flex-1 group"
                    >
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${accent.iconBox}`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <h2 className="text-sm font-extrabold text-[#E2DFD8] group-hover:text-white leading-snug">
                        {studio.title}
                      </h2>
                    </button>

                    <button
                      type="button"
                      onClick={() => onTogglePin(studio.id)}
                      aria-pressed={isPinned}
                      aria-label={isPinned ? `Unpin ${studio.title}` : `Pin ${studio.title}`}
                      title={isPinned ? 'Pinned to sidebar' : 'Pin to sidebar'}
                      data-testid={`pin-studio-${studio.id}`}
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        isPinned
                          ? 'bg-[#2B1620] border-[#FF3366]/70 text-[#FF6B91]'
                          : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF]'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-[#9A948F] leading-relaxed">{studio.description}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2A2B31]">
                  <button
                    type="button"
                    onClick={() => onOpenStudio(studio.id)}
                    className={`inline-flex items-center gap-1 text-xs font-bold ${accent.accentText} hover:opacity-90 whitespace-nowrap`}
                  >
                    <span>
                      {isCustomDecks ? `Open Decks (${customDecksCount})` : studio.cta}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  {isCustomDecks && (
                    <button
                      type="button"
                      onClick={onOpenPrintableSheets}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#9A948F] hover:text-[#E2DFD8] whitespace-nowrap"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Sheets</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
