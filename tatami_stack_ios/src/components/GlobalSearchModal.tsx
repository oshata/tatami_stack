import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, Volume2, X } from 'lucide-react';
import { CustomDeck, Phase } from '../types';
import {
  GlobalSearchResult,
  searchAppContent,
  SearchResultKind,
} from '../utils/globalSearch';
import { speakJapanese } from '../utils/speech';

interface GlobalSearchModalProps {
  customDecks: CustomDeck[];
  onSelectCharacter: (phase: Phase, char: string) => void;
  onSelectView: (view: string) => void;
  onClose: () => void;
}

const FILTER_TABS: Array<{ id: SearchResultKind | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'character', label: 'Characters' },
  { id: 'word', label: 'Words & Phrases' },
  { id: 'radical', label: 'Radicals' },
  { id: 'conjugation', label: 'Verbs & Adj' },
  { id: 'studio', label: 'Studios' },
  { id: 'custom', label: 'Custom' },
];

export default function GlobalSearchModal({
  customDecks,
  onSelectCharacter,
  onSelectView,
  onClose,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<SearchResultKind | 'all'>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(
    () => searchAppContent(query, customDecks, kindFilter, 24),
    [query, customDecks, kindFilter]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, kindFilter]);

  const handleActivate = (result: GlobalSearchResult) => {
    if (result.action.type === 'character') {
      onSelectCharacter(result.action.phase, result.action.char);
    } else {
      onSelectView(result.action.view);
    }
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev + 1) % results.length : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      handleActivate(results[activeIndex]);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search across Tatami Stack"
      data-testid="global-search-modal"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center px-3 pt-12 sm:pt-20 pb-6"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        className="w-full max-w-2xl bg-[#131417] border border-[#2E3038] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#2A2B31]">
          <Search className="w-5 h-5 text-[#6482FF] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Kanji, Kana, romaji, meanings, particles, or studios..."
            aria-label="Search characters, words, or studios"
            className="flex-1 bg-transparent text-sm sm:text-base text-[#E2DFD8] placeholder-[#7A7570] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] px-2 py-1"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="p-1.5 rounded-lg bg-[#1A1C22] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[#2A2B31] overflow-x-auto">
          {FILTER_TABS.map((tab) => {
            const active = kindFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKindFilter(tab.id)}
                aria-pressed={active}
                className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                    : 'bg-[#181A20] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Results List */}
        <div className="overflow-y-auto flex-1 p-2" data-testid="global-search-results">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#9A948F]">
              No matches for “{query}”. Try searching a Kanji (like 水), romaji (like taberu), or studio name (like konbini).
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <li key={item.id} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleActivate(item)}
                      className={`flex-1 text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                        isSelected
                          ? 'bg-[#212438] text-[#E2DFD8]'
                          : 'hover:bg-[#1A1C22] text-[#E2DFD8]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="font-jp font-bold text-base text-[#E2DFD8] truncate">
                            {item.primary}
                          </span>
                          <span className="text-xs text-[#6482FF] font-semibold shrink-0">
                            {item.meta}
                          </span>
                        </div>
                        <p className="text-xs text-[#9A948F] truncate mt-0.5">
                          {item.secondary}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#9A948F] shrink-0" />
                    </button>

                    {item.speechText && (
                      <button
                        type="button"
                        onClick={() => speakJapanese(item.speechText!)}
                        aria-label={`Play pronunciation for ${item.primary}`}
                        className="p-2.5 rounded-xl bg-[#1A1C22] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] transition-colors shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 border-t border-[#2A2B31] bg-[#101114] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7A7570] font-mono">
          <span>↑↓ navigate · Enter open · Esc close</span>
          <span className="tabular-nums">{results.length} shown</span>
        </div>
      </div>
    </div>
  );
}
