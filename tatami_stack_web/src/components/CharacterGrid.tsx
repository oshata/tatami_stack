import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { MasteryMap, MasteryStatus, Phase } from '../types';
import {
  Check,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import {
  computeMasteryStats,
  filterReferenceItems,
  getGroupItems,
  getMasteryKey,
  getMasteryStatus,
  isKanjiItem,
  PHASE_META,
} from '../utils/studyEngine';
import { getSpeechTextForItem, speakJapanese } from '../utils/speech';

interface CharacterGridProps {
  phase: Phase;
  mastery: MasteryMap;
  starred: string[];
  onToggleStar: (phase: Phase, char: string) => void;
  onJumpToCharacter: (char: string) => void;
  onBackToSub: () => void;
  onBackToMain: () => void;
}

type FilterOption = 'all' | MasteryStatus | 'starred';

const STATUS_FILTERS: { id: FilterOption; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'starred', label: 'Starred' },
  { id: 'mastered', label: 'Mastered' },
  { id: 'learning', label: 'Learning' },
  { id: 'unseen', label: 'New' },
];

export default function CharacterGrid({
  phase,
  mastery,
  starred,
  onToggleStar,
  onJumpToCharacter,
  onBackToSub,
  onBackToMain,
}: CharacterGridProps) {
  const cat = PHASE_META[phase];
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterOption>('all');

  const stats = useMemo(
    () => computeMasteryStats(phase, cat.data, mastery),
    [phase, cat.data, mastery]
  );

  const starredCount = useMemo(
    () => getGroupItems(phase, 'starred', mastery, starred).length,
    [phase, mastery, starred]
  );

  const filteredItems = useMemo(
    () => filterReferenceItems(cat.data, phase, mastery, searchQuery, statusFilter, starred),
    [cat.data, phase, mastery, searchQuery, statusFilter, starred]
  );

  const starredSet = useMemo(() => new Set(starred), [starred]);

  const countByFilter: Record<FilterOption, number> = {
    all: stats.total,
    starred: starredCount,
    mastered: stats.mastered,
    learning: stats.learning,
    unseen: stats.unseen,
  };

  return (
    <div className="w-full max-w-4xl px-1 sm:px-2">
      {/* Navigation Header */}
      <div className="w-full grid grid-cols-3 items-center mb-4">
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

        <div className="text-center">
          <h1 className="text-lg sm:text-xl font-extrabold text-[#E2DFD8] tracking-tight">
            {cat.label} <span className="text-[#FF3366]">Chart</span>
          </h1>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onBackToSub}
            className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-semibold transition-colors text-sm py-2 pl-2"
          >
            <List className="w-4 h-4 mr-1.5" />
            <span>Sub Menu</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-4 mb-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#9A948F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                cat.isKanji
                  ? 'Search kanji, meaning, romaji, or reading...'
                  : 'Search character or romaji...'
              }
              aria-label="Search characters"
              className="w-full pl-10 pr-9 py-2.5 bg-[#1D1918] border border-[#2A2B31] rounded-xl text-sm text-[#E2DFD8] placeholder:text-[#9A948F]/70 focus:outline-none focus:border-[#6482FF] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#9A948F] hover:text-[#E2DFD8]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div
            className="inline-flex items-center p-1 bg-[#1D1918] rounded-xl border border-[#2A2B31] overflow-x-auto"
            role="group"
            aria-label="Filter by mastery status"
          >
            {STATUS_FILTERS.map((f) => {
              const active = statusFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-[#2A2B31] text-[#E2DFD8]'
                      : 'text-[#9A948F] hover:text-[#E2DFD8]'
                  }`}
                >
                  {f.label} ({countByFilter[f.id]})
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#9A948F] tabular-nums">
          <span>
            Showing {filteredItems.length} of {cat.data.length} characters · Select any tile to
            practice
          </span>
        </div>
      </div>

      {/* Grid Results */}
      {filteredItems.length === 0 ? (
        <div className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-10 text-center">
          <p className="text-sm text-[#9A948F] mb-3">
            No characters match your current search or filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="px-4 py-2 rounded-xl bg-[#2A2B31] text-[#E2DFD8] text-xs font-bold hover:bg-[#383A43] transition-colors"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.16 }}
          className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 pb-6"
        >
          {filteredItems.map((item, idx) => {
            const status = getMasteryStatus(mastery, phase, item.char);
            const kanji = isKanjiItem(item) ? item : null;
            const subtitle = kanji ? kanji.meaning : item.romaji;
            const isStarred = starredSet.has(getMasteryKey(phase, item.char));

            const borderStyle =
              status === 'mastered'
                ? 'border-[#009966]/70 hover:border-[#2CE09B]'
                : status === 'learning'
                  ? 'border-[#8C6D23]/80 hover:border-[#E6B84C]'
                  : 'border-[#2A2B31] hover:border-[#6482FF]';

            return (
              <div
                key={`${item.char}-${idx}`}
                className={`relative bg-[#131417] border ${borderStyle} rounded-2xl transition-all hover:bg-[#191B20] group`}
              >
                <button
                  type="button"
                  onClick={() => onJumpToCharacter(item.char)}
                  aria-label={`Study ${item.char} (${subtitle})`}
                  className="w-full p-3.5 pt-7 text-left flex flex-col items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6482FF] rounded-2xl"
                >
                  <span
                    className={`font-jp font-bold text-[#E2DFD8] leading-tight whitespace-nowrap ${
                      item.char.length > 1 ? 'text-2xl py-1' : 'text-4xl'
                    }`}
                  >
                    {item.char}
                  </span>
                  <span className="mt-1.5 text-xs font-bold text-[#E2DFD8] text-center truncate w-full">
                    {subtitle}
                  </span>
                  {kanji && (
                    <span className="text-[11px] text-[#9A948F] font-mono truncate w-full text-center">
                      {kanji.romaji}
                    </span>
                  )}

                  <div className="mt-2 h-4 flex items-center justify-center text-[10px] font-semibold">
                    {status === 'mastered' && (
                      <span className="inline-flex items-center gap-0.5 text-[#2CE09B]">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        Mastered
                      </span>
                    )}
                    {status === 'learning' && (
                      <span className="inline-flex items-center gap-0.5 text-[#E6B84C]">
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        Learning
                      </span>
                    )}
                    {status === 'unseen' && (
                      <span className="text-[#9A948F]/60">New</span>
                    )}
                  </div>
                </button>

                {/* Top-Left Star Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleStar(phase, item.char);
                  }}
                  aria-pressed={isStarred}
                  aria-label={isStarred ? `Unstar ${item.char}` : `Star ${item.char}`}
                  className={`absolute top-2 left-2 w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                    isStarred
                      ? 'text-[#E6B84C] bg-[#2A2211]/80'
                      : 'text-[#9A948F]/60 hover:text-[#E6B84C] hover:bg-[#2A2B31]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-current' : ''}`} />
                </button>

                {/* Top-Right Audio Preview Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakJapanese(getSpeechTextForItem(item, cat.isKanji));
                  }}
                  aria-label={`Listen to ${item.char}`}
                  className="absolute top-2 right-2 w-7 h-7 rounded-lg flex items-center justify-center text-[#9A948F] hover:text-[#E2DFD8] hover:bg-[#2A2B31] transition-colors"
                  title="Listen"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
