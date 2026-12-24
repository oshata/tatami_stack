import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BookmarkPlus,
  Check,
  ChevronRight,
  Layers,
  Pencil,
  Search,
  Star,
  StickyNote,
  Trash2,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import {
  CustomDeck,
  MasteryMap,
  NotesMap,
  PerformanceMap,
  Phase,
  SpeechRate,
  StudyDeckEntry,
  StudyStats,
} from '../types';
import { PHASE_META, resolveStarredEntries } from '../utils/studyEngine';
import { getTroubleSpots } from '../utils/analytics';
import { getSpeechTextForItem, speakJapanese } from '../utils/speech';
import CustomDecksView from './CustomDecksView';
import InsightsView from './InsightsView';

export type LibraryTab = 'starred' | 'notes' | 'trouble' | 'decks' | 'insights';

interface LibraryViewProps {
  initialTab?: LibraryTab;
  initialDecksSubTab?: 'decks' | 'print';
  mastery: MasteryMap;
  performance: PerformanceMap;
  stats: StudyStats;
  dailyGoal: number;
  starred: string[];
  notes: NotesMap;
  customDecks: CustomDeck[];
  speechRate: SpeechRate;
  onCycleSpeechRate: () => void;
  onUpdateDecks: (next: CustomDeck[]) => void;
  onRecordActivity: () => void;
  onToggleStar: (phase: Phase, char: string) => void;
  onSaveNote: (phase: Phase, char: string, text: string) => void;
  onStudyStarred: () => void;
  onQuizStarred: () => void;
  onLoadLookAlikes: () => void;
  onDrillTroubleSpots: (entries: StudyDeckEntry[]) => void;
  onQuizTroubleSpots: (entries: StudyDeckEntry[]) => void;
  onJumpToCharacter: (phase: Phase, char: string) => void;
  onBackToMain: () => void;
}

interface ResolvedNoteEntry {
  key: string;
  phase: Phase;
  char: string;
  romaji: string;
  meaning?: string;
  phaseLabel: string;
  isKanji: boolean;
  speechText: string;
  note: string;
}

export default function LibraryView({
  initialTab = 'starred',
  initialDecksSubTab = 'decks',
  mastery,
  performance,
  stats,
  dailyGoal,
  starred,
  notes,
  customDecks,
  speechRate,
  onCycleSpeechRate,
  onUpdateDecks,
  onRecordActivity,
  onToggleStar,
  onSaveNote,
  onStudyStarred,
  onQuizStarred,
  onLoadLookAlikes,
  onDrillTroubleSpots,
  onQuizTroubleSpots,
  onJumpToCharacter,
  onBackToMain,
}: LibraryViewProps) {
  const [activeTab, setActiveTab] = useState<LibraryTab>(initialTab);
  const [noteQuery, setNoteQuery] = useState('');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const starredEntries = useMemo(() => resolveStarredEntries(starred), [starred]);
  const troubleSpots = useMemo(
    () => getTroubleSpots(mastery, performance, 24),
    [mastery, performance]
  );

  const resolvedNotes = useMemo<ResolvedNoteEntry[]>(() => {
    const out: ResolvedNoteEntry[] = [];
    for (const [key, noteText] of Object.entries(notes)) {
      if (!noteText.trim()) continue;
      const sep = key.indexOf(':');
      if (sep <= 0) continue;
      const phase = key.slice(0, sep) as Phase;
      const char = key.slice(sep + 1);
      const meta = PHASE_META[phase];
      if (!meta) continue;
      const item = meta.data.find((d) => d.char === char);
      if (!item) continue;
      out.push({
        key,
        phase,
        char,
        romaji: item.romaji,
        meaning: 'meaning' in item ? item.meaning : undefined,
        phaseLabel: meta.label,
        isKanji: meta.isKanji,
        speechText: getSpeechTextForItem(item, meta.isKanji),
        note: noteText,
      });
    }
    return out;
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = noteQuery.trim().toLowerCase();
    if (!q) return resolvedNotes;
    return resolvedNotes.filter(
      (n) =>
        n.char.includes(q) ||
        n.romaji.toLowerCase().includes(q) ||
        (n.meaning && n.meaning.toLowerCase().includes(q)) ||
        n.note.toLowerCase().includes(q)
    );
  }, [resolvedNotes, noteQuery]);

  const tabs: Array<{
    id: LibraryTab;
    label: string;
    count?: number;
    icon: typeof Star;
  }> = [
    { id: 'starred', label: 'Starred', count: starredEntries.length, icon: Star },
    { id: 'notes', label: 'My Notes', count: resolvedNotes.length, icon: StickyNote },
    { id: 'trouble', label: 'Trouble Spots', count: troubleSpots.length, icon: AlertTriangle },
    { id: 'decks', label: 'Custom & Print', count: customDecks.length, icon: Layers },
    { id: 'insights', label: 'Progress & Heatmap', icon: BarChart3 },
  ];

  const beginEditNote = (entry: ResolvedNoteEntry) => {
    setEditingKey(entry.key);
    setEditDraft(entry.note);
  };

  const commitEditNote = (entry: ResolvedNoteEntry) => {
    onSaveNote(entry.phase, entry.char, editDraft);
    setEditingKey(null);
    setEditDraft('');
  };

  return (
    <div className="w-full max-w-5xl space-y-5" data-testid="library-view">
      {/* Header (print-hidden) */}
      <header className="no-print">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E2DFD8] tracking-tight">
          My Library
        </h1>
        <p className="text-xs sm:text-sm text-[#9A948F] mt-1">
          Your starred characters, personal mnemonic notes, trouble spots, custom decks, and
          progress heatmap in one place.
        </p>
      </header>

      {/* Tab Bar (print-hidden) */}
      <div
        role="tablist"
        aria-label="My Library sections"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 no-print"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-testid={`library-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 border ${
                isSelected
                  ? 'bg-[#212438] text-[#E2DFD8] border-[#6482FF]/60'
                  : 'bg-[#131417] text-[#9A948F] border-[#2A2B31] hover:text-[#E2DFD8]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="font-mono text-[11px] opacity-80 tabular-nums">({tab.count})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: STARRED CHARACTERS */}
      {activeTab === 'starred' && (
        <section className="space-y-4" data-testid="library-starred-panel">
          <div className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#E2DFD8]">
                Starred Review Deck ({starredEntries.length})
              </h2>
              <p className="text-xs text-[#9A948F] mt-0.5">
                Star tricky look-alikes or favorites on any flashcard to drill them together across
                all phases.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {starredEntries.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={onStudyStarred}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF3366] hover:bg-[#E02857] text-white font-bold text-xs transition-colors whitespace-nowrap"
                  >
                    <span>Study Starred</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onQuizStarred}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] text-[#E2DFD8] font-bold text-xs transition-colors whitespace-nowrap"
                  >
                    <Trophy className="w-3.5 h-3.5 text-[#E6B84C]" />
                    <span>Quiz Starred</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onLoadLookAlikes}
                data-testid="load-lookalikes-btn"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#E6B84C] text-[#E2DFD8] font-bold text-xs transition-colors whitespace-nowrap"
              >
                <BookmarkPlus className="w-3.5 h-3.5 text-[#E6B84C]" />
                <span>Load Look-Alikes (13)</span>
              </button>
            </div>
          </div>

          {starredEntries.length === 0 ? (
            <div className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-8 text-center">
              <p className="text-sm font-bold text-[#E2DFD8]">No starred characters yet</p>
              <p className="text-xs text-[#9A948F] mt-1 max-w-md mx-auto">
                Tap the star icon while studying, or load the 13 Look-Alikes starter set (シ/ツ,
                ソ/ン, ぬ/め, わ/れ/ね) to practice commonly confused pairs.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {starredEntries.map((entry) => {
                const meta = PHASE_META[entry.phase];
                const meaning = 'meaning' in entry.item ? entry.item.meaning : null;
                return (
                  <div
                    key={`${entry.phase}:${entry.item.char}`}
                    className="p-3.5 rounded-2xl bg-[#131417] border border-[#2A2B31] flex items-center justify-between gap-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => onJumpToCharacter(entry.phase, entry.item.char)}
                      className="flex items-center gap-3 min-w-0 text-left flex-1 group"
                    >
                      <span className="font-jp text-2xl font-bold text-[#E2DFD8] group-hover:text-[#FF6B91] w-9 text-center shrink-0 transition-colors">
                        {entry.item.char}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#E2DFD8] truncate">
                          {meaning ?? entry.item.romaji}
                        </div>
                        <div className="text-[11px] font-mono text-[#9A948F] truncate">
                          {meta.label} · {entry.item.romaji}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          speakJapanese(getSpeechTextForItem(entry.item, meta.isKanji))
                        }
                        aria-label={`Speak ${entry.item.char}`}
                        className="w-8 h-8 rounded-lg border border-[#2A2B31] text-[#9A948F] hover:text-[#6482FF] hover:border-[#6482FF] flex items-center justify-center transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleStar(entry.phase, entry.item.char)}
                        aria-label={`Remove ${entry.item.char} from starred`}
                        className="w-8 h-8 rounded-lg border border-[#2A2B31] text-[#E6B84C] hover:text-[#FF6B91] hover:border-[#FF3366] flex items-center justify-center transition-colors"
                      >
                        <Star className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: MY NOTES */}
      {activeTab === 'notes' && (
        <section className="space-y-4" data-testid="library-notes-panel">
          <div className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#E2DFD8]">
                Personal Mnemonic Notes ({resolvedNotes.length})
              </h2>
              <p className="text-xs text-[#9A948F] mt-0.5">
                All custom memory hooks you write on flashcards are searchable and editable here.
              </p>
            </div>

            {resolvedNotes.length > 0 && (
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#9A948F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={noteQuery}
                  onChange={(e) => setNoteQuery(e.target.value)}
                  placeholder="Filter notes..."
                  aria-label="Filter personal notes"
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] focus:border-[#6482FF] focus:outline-none text-xs text-[#E2DFD8]"
                />
              </div>
            )}
          </div>

          {resolvedNotes.length === 0 ? (
            <div className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-8 text-center">
              <p className="text-sm font-bold text-[#E2DFD8]">No personal notes saved yet</p>
              <p className="text-xs text-[#9A948F] mt-1 max-w-md mx-auto">
                Flip any flashcard in Learn and add a personal mnemonic note — it will show up here
                so you can review and refine your memory hooks anytime.
              </p>
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-6 text-center">
              <p className="text-xs text-[#9A948F]">No notes matched &ldquo;{noteQuery}&rdquo;.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredNotes.map((entry) => {
                const isEditing = editingKey === entry.key;
                return (
                  <div
                    key={entry.key}
                    className="p-4 rounded-2xl bg-[#131417] border border-[#2A2B31] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onJumpToCharacter(entry.phase, entry.char)}
                        className="flex items-center gap-3 text-left min-w-0 group"
                      >
                        <span className="font-jp text-2xl font-bold text-[#E2DFD8] group-hover:text-[#FF6B91] w-9 text-center shrink-0 transition-colors">
                          {entry.char}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#E2DFD8] truncate">
                            {entry.meaning ?? entry.romaji}
                          </div>
                          <div className="text-[11px] font-mono text-[#9A948F] truncate">
                            {entry.phaseLabel} · {entry.romaji}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakJapanese(entry.speechText)}
                          aria-label={`Speak ${entry.char}`}
                          className="w-8 h-8 rounded-lg border border-[#2A2B31] text-[#9A948F] hover:text-[#6482FF] flex items-center justify-center"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        {!isEditing && (
                          <button
                            type="button"
                            onClick={() => beginEditNote(entry)}
                            aria-label={`Edit note for ${entry.char}`}
                            className="w-8 h-8 rounded-lg border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] flex items-center justify-center"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onSaveNote(entry.phase, entry.char, '')}
                          aria-label={`Delete note for ${entry.char}`}
                          className="w-8 h-8 rounded-lg border border-[#2A2B31] text-[#9A948F] hover:text-[#FF6B91] flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="space-y-2 pt-1">
                        <textarea
                          rows={2}
                          value={editDraft}
                          onChange={(e) => setEditDraft(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#1A1C21] border border-[#6482FF] focus:outline-none text-xs text-[#E2DFD8]"
                        />
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingKey(null)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1A1C21] border border-[#2A2B31] text-xs font-semibold text-[#9A948F]"
                          >
                            <X className="w-3 h-3" />
                            <span>Cancel</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => commitEditNote(entry)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#212438] border border-[#6482FF] text-xs font-bold text-[#E2DFD8]"
                          >
                            <Check className="w-3 h-3" />
                            <span>Save</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#E2DFD8]/90 leading-relaxed bg-[#1A1C21] border border-[#2A2B31] rounded-xl p-3">
                        {entry.note}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: TROUBLE SPOTS */}
      {activeTab === 'trouble' && (
        <section className="space-y-4" data-testid="library-trouble-panel">
          <div className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#E2DFD8]">
                Trouble Spots ({troubleSpots.length})
              </h2>
              <p className="text-xs text-[#9A948F] mt-0.5">
                Characters with missed quiz answers or marked &ldquo;Still Learning&rdquo; ranked by
                priority.
              </p>
            </div>

            {troubleSpots.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onDrillTroubleSpots(troubleSpots.map((t) => t.entry))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF3366] hover:bg-[#E02857] text-white font-bold text-xs transition-colors whitespace-nowrap"
                >
                  <span>Drill Trouble Spots</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onQuizTroubleSpots(troubleSpots.map((t) => t.entry))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] hover:border-[#6482FF] text-[#E2DFD8] font-bold text-xs transition-colors whitespace-nowrap"
                >
                  <Trophy className="w-3.5 h-3.5 text-[#E6B84C]" />
                  <span>Quiz These</span>
                </button>
              </div>
            )}
          </div>

          {troubleSpots.length === 0 ? (
            <div className="bg-[#131417] border border-[#2A2B31] rounded-2xl p-8 text-center">
              <p className="text-sm font-bold text-[#E2DFD8]">No trouble spots right now</p>
              <p className="text-xs text-[#9A948F] mt-1 max-w-md mx-auto">
                Characters you miss in quizzes or rate as &ldquo;Still Learning&rdquo; appear here
                automatically for targeted review.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {troubleSpots.map((spot) => {
                const meta = PHASE_META[spot.entry.phase];
                const meaning = 'meaning' in spot.entry.item ? spot.entry.item.meaning : null;
                return (
                  <div
                    key={spot.key}
                    className="p-3.5 rounded-2xl bg-[#131417] border border-[#2A2B31] flex items-center justify-between gap-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => onJumpToCharacter(spot.entry.phase, spot.entry.item.char)}
                      className="flex items-center gap-3 min-w-0 text-left flex-1 group"
                    >
                      <span className="font-jp text-2xl font-bold text-[#E2DFD8] group-hover:text-[#FF6B91] w-9 text-center shrink-0 transition-colors">
                        {spot.entry.item.char}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#E2DFD8] truncate">
                          {meaning ?? spot.entry.item.romaji}
                        </div>
                        <div className="text-[11px] font-mono text-[#9A948F] tabular-nums truncate">
                          {meta.label} ·{' '}
                          {spot.wrong > 0 ? (
                            <span className="text-[#FF6B91]">{spot.wrong}× miss</span>
                          ) : (
                            <span className="text-[#E6B84C]">Learning</span>
                          )}
                          {spot.accuracyPercent !== null ? ` · ${spot.accuracyPercent}%` : ''}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        speakJapanese(getSpeechTextForItem(spot.entry.item, meta.isKanji))
                      }
                      aria-label={`Speak ${spot.entry.item.char}`}
                      className="w-8 h-8 rounded-lg border border-[#2A2B31] text-[#9A948F] hover:text-[#6482FF] flex items-center justify-center shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: CUSTOM DECKS & PRINTABLE SHEETS */}
      {activeTab === 'decks' && (
        <CustomDecksView
          decks={customDecks}
          speechRate={speechRate}
          initialTab={initialDecksSubTab}
          embedded
          onCycleSpeechRate={onCycleSpeechRate}
          onUpdateDecks={onUpdateDecks}
          onRecordActivity={onRecordActivity}
          onBackToMain={onBackToMain}
        />
      )}

      {/* TAB 5: PROGRESS & HEATMAP */}
      {activeTab === 'insights' && (
        <InsightsView
          mastery={mastery}
          performance={performance}
          stats={stats}
          dailyGoal={dailyGoal}
          embedded
          onDrillTroubleSpots={onDrillTroubleSpots}
          onQuizTroubleSpots={onQuizTroubleSpots}
          onBackToMain={onBackToMain}
        />
      )}
    </div>
  );
}
