import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FolderPlus,
  Gauge,
  Layers,
  LayoutGrid,
  Plus,
  Printer,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { CustomCard, CustomDeck, Phase, SpeechRate } from '../types';
import { speakJapanese } from '../utils/speech';
import { PHASE_META, PHASE_ORDER } from '../utils/studyEngine';
import {
  buildPrintableRowsFromCustomDeck,
  buildPrintableRowsFromPhase,
  createDeckId,
  createStarterTravelDeck,
  phaseItemToCustomCard,
  PrintableRowItem,
  validateNewCard,
  validateNewDeck,
} from '../utils/customDecks';

interface CustomDecksViewProps {
  decks: CustomDeck[];
  speechRate: SpeechRate;
  initialTab?: 'decks' | 'print';
  embedded?: boolean;
  onCycleSpeechRate: () => void;
  onUpdateDecks: (next: CustomDeck[]) => void;
  onRecordActivity: () => void;
  onBackToMain: () => void;
}

export default function CustomDecksView({
  decks,
  speechRate,
  initialTab = 'decks',
  embedded = false,
  onCycleSpeechRate,
  onUpdateDecks,
  onRecordActivity,
  onBackToMain,
}: CustomDecksViewProps) {
  const [studioTab, setStudioTab] = useState<'decks' | 'print'>(initialTab);
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(decks[0]?.id ?? null);

  // Create deck form
  const [newDeckName, setNewDeckName] = useState('');
  const [newDeckDesc, setNewDeckDesc] = useState('');
  const [deckError, setDeckError] = useState<string | null>(null);

  // Add card form
  const [cardFront, setCardFront] = useState('');
  const [cardReading, setCardReading] = useState('');
  const [cardRomaji, setCardRomaji] = useState('');
  const [cardMeaning, setCardMeaning] = useState('');
  const [cardNote, setCardNote] = useState('');
  const [cardError, setCardError] = useState<string | null>(null);

  // Quick-add from existing phase
  const [pickerPhase, setPickerPhase] = useState<Phase>('hiragana');

  // Study mode for a custom deck
  const [studyingDeckId, setStudyingDeckId] = useState<string | null>(null);
  const [studyOrder, setStudyOrder] = useState<CustomCard[]>([]);
  const [studyIndex, setStudyIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Printable Writing Sheet options
  const [printSource, setPrintSource] = useState<Phase | `custom:${string}`>('hiragana');
  const [printGroupId, setPrintGroupId] = useState<string>('first-group');
  const [boxesPerRow, setBoxesPerRow] = useState<6 | 8>(6);
  const [faintTraceCount, setFaintTraceCount] = useState<0 | 1 | 3>(3);
  const [showCrosshair, setShowCrosshair] = useState(true);

  const activeDeck = useMemo(
    () => decks.find((d) => d.id === selectedDeckId) ?? decks[0] ?? null,
    [decks, selectedDeckId]
  );

  const studyingDeck = useMemo(
    () => decks.find((d) => d.id === studyingDeckId) ?? null,
    [decks, studyingDeckId]
  );

  const handleCreateDeck = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateNewDeck(newDeckName);
    if (!res.ok) {
      setDeckError('error' in res ? res.error : 'Invalid deck name.');
      return;
    }
    const created: CustomDeck = {
      id: createDeckId('deck'),
      name: res.cleanName,
      description: newDeckDesc.trim().slice(0, 160),
      createdAt: new Date().toISOString(),
      cards: [],
    };
    onUpdateDecks([created, ...decks]);
    setSelectedDeckId(created.id);
    setNewDeckName('');
    setNewDeckDesc('');
    setDeckError(null);
  };

  const handleAddStarterDeck = () => {
    const starter = createStarterTravelDeck();
    const exists = decks.some((d) => d.id === starter.id);
    if (exists) {
      setSelectedDeckId(starter.id);
      return;
    }
    onUpdateDecks([starter, ...decks]);
    setSelectedDeckId(starter.id);
  };

  const handleDeleteDeck = (deckId: string) => {
    const remaining = decks.filter((d) => d.id !== deckId);
    onUpdateDecks(remaining);
    if (selectedDeckId === deckId) {
      setSelectedDeckId(remaining[0]?.id ?? null);
    }
    if (studyingDeckId === deckId) {
      setStudyingDeckId(null);
    }
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDeck) return;
    const res = validateNewCard(cardFront, cardMeaning);
    if (!res.ok) {
      setCardError('error' in res ? res.error : 'Invalid card.');
      return;
    }

    const newCard: CustomCard = {
      id: createDeckId('card'),
      front: res.cleanFront,
      reading: cardReading.trim() || res.cleanFront,
      romaji: cardRomaji.trim(),
      meaning: res.cleanMeaning,
      note: cardNote.trim() || undefined,
    };

    onUpdateDecks(
      decks.map((d) =>
        d.id === activeDeck.id ? { ...d, cards: [...d.cards, newCard] } : d
      )
    );
    setCardFront('');
    setCardReading('');
    setCardRomaji('');
    setCardMeaning('');
    setCardNote('');
    setCardError(null);
  };

  const handleQuickPickChar = (char: string) => {
    if (!activeDeck) return;
    const card = phaseItemToCustomCard(pickerPhase, char);
    if (!card) return;
    if (activeDeck.cards.some((c) => c.front === card.front)) return;
    onUpdateDecks(
      decks.map((d) =>
        d.id === activeDeck.id ? { ...d, cards: [...d.cards, card] } : d
      )
    );
  };

  const handleRemoveCard = (cardId: string) => {
    if (!activeDeck) return;
    onUpdateDecks(
      decks.map((d) =>
        d.id === activeDeck.id
          ? { ...d, cards: d.cards.filter((c) => c.id !== cardId) }
          : d
      )
    );
  };

  const handleStartStudy = (deck: CustomDeck) => {
    if (deck.cards.length === 0) return;
    setStudyingDeckId(deck.id);
    setStudyOrder([...deck.cards]);
    setStudyIndex(0);
    setFlipped(false);
  };

  const handleShuffleStudy = () => {
    if (!studyingDeck) return;
    const shuffled = [...studyingDeck.cards].sort(() => Math.random() - 0.5);
    setStudyOrder(shuffled);
    setStudyIndex(0);
    setFlipped(false);
  };

  // Printable sheet rows computation
  const printPhaseGroups = useMemo(() => {
    if (printSource.startsWith('custom:')) return [];
    return PHASE_META[printSource as Phase].groups;
  }, [printSource]);

  const printableRows: PrintableRowItem[] = useMemo(() => {
    if (printSource.startsWith('custom:')) {
      const id = printSource.replace('custom:', '');
      const deck = decks.find((d) => d.id === id);
      return deck ? buildPrintableRowsFromCustomDeck(deck, 20) : [];
    }
    const phase = printSource as Phase;
    if (printGroupId === 'all') {
      return buildPrintableRowsFromPhase(phase, 'all', 20);
    }
    const group =
      printGroupId === 'first-group'
        ? PHASE_META[phase].groups[0]
        : PHASE_META[phase].groups.find((g) => g.id === printGroupId) ??
          PHASE_META[phase].groups[0];
    return buildPrintableRowsFromPhase(phase, group ?? 'all', 20);
  }, [printSource, printGroupId, decks]);

  const printSheetTitle = useMemo(() => {
    if (printSource.startsWith('custom:')) {
      const id = printSource.replace('custom:', '');
      const deck = decks.find((d) => d.id === id);
      return deck ? `${deck.name} — Writing Sheet` : 'Custom Writing Sheet';
    }
    const phase = printSource as Phase;
    const meta = PHASE_META[phase];
    const group =
      printGroupId === 'all'
        ? null
        : printGroupId === 'first-group'
          ? meta.groups[0]
          : meta.groups.find((g) => g.id === printGroupId) ?? meta.groups[0];
    return `${meta.label} · ${group ? group.name : 'First 20 Characters'}`;
  }, [printSource, printGroupId, decks]);

  // If currently studying a custom deck, render the focused study player
  if (studyingDeck && studyOrder.length > 0) {
    const activeCard = studyOrder[studyIndex] ?? studyOrder[0];
    return (
      <div className="w-full max-w-xl px-2 sm:px-4 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStudyingDeckId(null)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors py-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Decks</span>
          </button>

          <div className="text-center">
            <h1 className="text-sm sm:text-base font-extrabold text-[#E2DFD8] truncate max-w-[200px]">
              {studyingDeck.name}
            </h1>
            <div className="text-[11px] font-mono text-[#9A948F] tabular-nums">
              {studyIndex + 1} / {studyOrder.length}
            </div>
          </div>

          <button
            type="button"
            onClick={handleShuffleStudy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs font-bold text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Shuffle</span>
          </button>
        </div>

        <div
          data-testid="custom-study-card"
          className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-6 sm:p-8 text-center space-y-5"
        >
          <div className="flex items-center justify-between text-xs text-[#9A948F]">
            <span>{flipped ? 'Answer' : 'Front'}</span>
            <button
              type="button"
              onClick={() => speakJapanese(activeCard.reading || activeCard.front)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs font-bold text-[#E2DFD8] hover:border-[#6482FF]"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" />
              <span>Speak</span>
            </button>
          </div>

          <div className="py-6 space-y-3">
            <div className="font-jp text-5xl sm:text-6xl font-black text-[#E2DFD8]">
              {activeCard.front}
            </div>

            {flipped ? (
              <div className="space-y-2 pt-3 border-t border-[#2A2B31]" data-testid="custom-card-back">
                {activeCard.reading && activeCard.reading !== activeCard.front && (
                  <div className="font-jp text-xl font-bold text-[#FF6B91]">
                    {activeCard.reading}
                  </div>
                )}
                {activeCard.romaji && (
                  <div className="font-mono text-sm font-semibold text-[#6482FF]">
                    {activeCard.romaji}
                  </div>
                )}
                <div className="text-lg font-extrabold text-[#2CE09B]">
                  {activeCard.meaning}
                </div>
                {activeCard.note && (
                  <p className="text-xs text-[#9A948F] max-w-md mx-auto pt-1">
                    {activeCard.note}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#9A948F]">
                Try reading &amp; recalling the meaning, then flip the card.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              disabled={studyIndex === 0}
              onClick={() => {
                setStudyIndex((i) => Math.max(0, i - 1));
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs sm:text-sm font-bold text-[#E2DFD8] disabled:opacity-40 hover:border-[#6482FF]"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFlipped((f) => !f);
                if (!flipped) onRecordActivity();
              }}
              className="px-6 py-2.5 rounded-xl bg-[#FF3366] text-white font-bold text-sm hover:bg-[#E02857] transition-colors"
            >
              {flipped ? 'Hide Answer' : 'Flip Card'}
            </button>

            <button
              type="button"
              onClick={() => {
                setStudyIndex((i) => (i + 1) % studyOrder.length);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[#212438] border border-[#6482FF]/70 text-xs sm:text-sm font-bold text-[#E2DFD8] hover:bg-[#2B304D]"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={embedded ? 'w-full space-y-5' : 'w-full max-w-5xl px-2 sm:px-4 space-y-5'}>
      {/* Header (hidden when printing or embedded inside Library) */}
      {!embedded && (
        <div className="flex items-center justify-between gap-3 no-print">
          <button
            type="button"
            onClick={onBackToMain}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A948F] hover:text-[#E2DFD8] transition-colors py-1.5"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Main Menu</span>
          </button>

          <h1 className="text-lg sm:text-xl font-extrabold text-[#E2DFD8] tracking-tight text-center">
            Custom Decks &amp; Printable Sheets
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
      )}

      {/* Studio Tab Switch */}
      <div
        role="tablist"
        aria-label="Custom decks and printable sheets"
        className="flex items-center gap-1.5 p-1.5 bg-[#131417] border border-[#2A2B31] rounded-2xl max-w-md mx-auto no-print"
      >
        <button
          type="button"
          role="tab"
          aria-selected={studioTab === 'decks'}
          onClick={() => setStudioTab('decks')}
          className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
            studioTab === 'decks'
              ? 'bg-[#212438] text-[#E2DFD8] border border-[#6482FF]/60'
              : 'text-[#9A948F] hover:text-[#E2DFD8]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Custom Decks ({decks.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={studioTab === 'print'}
          onClick={() => setStudioTab('print')}
          className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
            studioTab === 'print'
              ? 'bg-[#FF3366] text-white'
              : 'text-[#9A948F] hover:text-[#E2DFD8]'
          }`}
        >
          <Printer className="w-4 h-4" />
          <span>Printable Sheets</span>
        </button>
      </div>

      {/* TAB 1: CUSTOM DECK BUILDER */}
      {studioTab === 'decks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start no-print">
          {/* Left Column: Deck List + Create New Deck */}
          <aside className="lg:col-span-4 space-y-4">
            <form
              onSubmit={handleCreateDeck}
              className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#E2DFD8]">
                <FolderPlus className="w-4 h-4 text-[#FF6B91]" />
                <span>Create Custom Deck</span>
              </div>

              <div className="space-y-2">
                <label htmlFor="new-deck-name" className="text-xs font-semibold text-[#9A948F] block">
                  Deck name
                </label>
                <input
                  id="new-deck-name"
                  type="text"
                  value={newDeckName}
                  onChange={(e) => {
                    setNewDeckName(e.target.value);
                    if (deckError) setDeckError(null);
                  }}
                  placeholder="e.g., Restaurant Menu Words"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1D1918] border border-[#2A2B31] focus:border-[#6482FF] focus:outline-none text-sm text-[#E2DFD8]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="new-deck-desc" className="text-xs font-semibold text-[#9A948F] block">
                  Short note (optional)
                </label>
                <input
                  id="new-deck-desc"
                  type="text"
                  value={newDeckDesc}
                  onChange={(e) => setNewDeckDesc(e.target.value)}
                  placeholder="What is this stack for?"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#1D1918] border border-[#2A2B31] focus:border-[#6482FF] focus:outline-none text-xs text-[#E2DFD8]"
                />
              </div>

              {deckError && (
                <p role="alert" className="text-xs font-semibold text-[#FF6B91]">
                  {deckError}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#2D1B8F] text-white font-bold text-xs sm:text-sm hover:bg-[#432ED4] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Create Deck</span>
              </button>
            </form>

            {/* Saved Decks List */}
            <div className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-extrabold text-[#9A948F]">Your Saved Decks</h2>
                <button
                  type="button"
                  onClick={handleAddStarterDeck}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6482FF] hover:text-[#8CA3FF]"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Load Travel Starter</span>
                </button>
              </div>

              {decks.length === 0 ? (
                <p className="text-xs text-[#9A948F] py-3 leading-relaxed">
                  No custom decks yet. Create one above or load the Tokyo Travel Starter deck. All
                  custom decks are included in your JSON backup!
                </p>
              ) : (
                <div className="space-y-2" data-testid="custom-decks-list">
                  {decks.map((deck) => {
                    const isSelected = activeDeck?.id === deck.id;
                    return (
                      <div
                        key={deck.id}
                        className={`rounded-2xl border p-3 transition-colors flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-[#212438] border-[#6482FF]'
                            : 'bg-[#1A1C21] border-[#2A2B31] hover:border-[#55524F]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedDeckId(deck.id)}
                          className="text-left flex-1 min-w-0"
                        >
                          <div className="text-sm font-extrabold text-[#E2DFD8] truncate">
                            {deck.name}
                          </div>
                          <div className="text-[11px] font-mono text-[#9A948F] tabular-nums">
                            {deck.cards.length} {deck.cards.length === 1 ? 'card' : 'cards'}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDeck(deck.id)}
                          aria-label={`Delete deck ${deck.name}`}
                          className="w-8 h-8 rounded-lg border border-[#2A2B31] text-[#9A948F] hover:text-[#FF6B91] hover:border-[#FF3366] flex items-center justify-center shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>

          {/* Right Column: Selected Deck Editor & Cards */}
          <section className="lg:col-span-8 bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 sm:p-6 space-y-5">
            {!activeDeck ? (
              <div className="text-center py-10 space-y-3">
                <h2 className="text-lg font-extrabold text-[#E2DFD8]">
                  Build Your Own Flashcard Stack
                </h2>
                <p className="text-xs sm:text-sm text-[#9A948F] max-w-md mx-auto">
                  Mix custom vocabulary words with Hiragana, Katakana, or Kanji characters, study
                  them as flip cards, or print them as tracing sheets.
                </p>
                <button
                  type="button"
                  onClick={handleAddStarterDeck}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#212438] border border-[#6482FF] text-sm font-bold text-[#E2DFD8] hover:bg-[#2B304D]"
                >
                  <Sparkles className="w-4 h-4 text-[#E6B84C]" />
                  <span>Load Tokyo Travel Starter (6 cards)</span>
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#2A2B31]">
                  <div className="min-w-0">
                    <h2
                      className="text-xl font-extrabold text-[#E2DFD8] truncate"
                      data-testid="active-custom-deck-title"
                    >
                      {activeDeck.name}
                    </h2>
                    {activeDeck.description && (
                      <p className="text-xs text-[#9A948F] mt-0.5">{activeDeck.description}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={activeDeck.cards.length === 0}
                      onClick={() => handleStartStudy(activeDeck)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF3366] text-white font-bold text-xs sm:text-sm hover:bg-[#E02857] disabled:opacity-40 transition-colors whitespace-nowrap"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Study Deck ({activeDeck.cards.length})</span>
                    </button>
                    <button
                      type="button"
                      disabled={activeDeck.cards.length === 0}
                      onClick={() => {
                        setPrintSource(`custom:${activeDeck.id}`);
                        setStudioTab('print');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs sm:text-sm font-bold text-[#E2DFD8] hover:border-[#6482FF] disabled:opacity-40 transition-colors whitespace-nowrap"
                    >
                      <Printer className="w-4 h-4 text-[#6482FF]" />
                      <span>Print Sheet</span>
                    </button>
                  </div>
                </div>

                {/* Add Custom Card Form */}
                <form
                  onSubmit={handleAddCard}
                  className="bg-[#1A1C21] border border-[#2A2B31] rounded-2xl p-4 space-y-3"
                >
                  <div className="text-xs font-extrabold text-[#E2DFD8]">Add a Custom Card</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="card-front" className="text-[11px] font-semibold text-[#9A948F] block mb-1">
                        Front (Japanese) *
                      </label>
                      <input
                        id="card-front"
                        type="text"
                        value={cardFront}
                        onChange={(e) => {
                          setCardFront(e.target.value);
                          if (cardError) setCardError(null);
                        }}
                        placeholder="e.g., ラーメン or すみません"
                        className="w-full px-3 py-2 rounded-xl bg-[#131417] border border-[#2A2B31] focus:border-[#6482FF] focus:outline-none font-jp text-sm text-[#E2DFD8]"
                      />
                    </div>
                    <div>
                      <label htmlFor="card-meaning" className="text-[11px] font-semibold text-[#9A948F] block mb-1">
                        Meaning *
                      </label>
                      <input
                        id="card-meaning"
                        type="text"
                        value={cardMeaning}
                        onChange={(e) => {
                          setCardMeaning(e.target.value);
                          if (cardError) setCardError(null);
                        }}
                        placeholder="e.g., Ramen / Excuse me"
                        className="w-full px-3 py-2 rounded-xl bg-[#131417] border border-[#2A2B31] focus:border-[#6482FF] focus:outline-none text-sm text-[#E2DFD8]"
                      />
                    </div>
                    <div>
                      <label htmlFor="card-reading" className="text-[11px] font-semibold text-[#9A948F] block mb-1">
                        Kana Reading (for Kanji)
                      </label>
                      <input
                        id="card-reading"
                        type="text"
                        value={cardReading}
                        onChange={(e) => setCardReading(e.target.value)}
                        placeholder="e.g., でぐち"
                        className="w-full px-3 py-2 rounded-xl bg-[#131417] border border-[#2A2B31] focus:border-[#6482FF] focus:outline-none font-jp text-sm text-[#E2DFD8]"
                      />
                    </div>
                    <div>
                      <label htmlFor="card-romaji" className="text-[11px] font-semibold text-[#9A948F] block mb-1">
                        Romaji
                      </label>
                      <input
                        id="card-romaji"
                        type="text"
                        value={cardRomaji}
                        onChange={(e) => setCardRomaji(e.target.value)}
                        placeholder="e.g., deguchi"
                        className="w-full px-3 py-2 rounded-xl bg-[#131417] border border-[#2A2B31] focus:border-[#6482FF] focus:outline-none font-mono text-sm text-[#E2DFD8]"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="card-note" className="text-[11px] font-semibold text-[#9A948F] block mb-1">
                      Mnemonic / Usage Note (optional)
                    </label>
                    <input
                      id="card-note"
                      type="text"
                      value={cardNote}
                      onChange={(e) => setCardNote(e.target.value)}
                      placeholder="Memory hook or context tip..."
                      className="w-full px-3 py-2 rounded-xl bg-[#131417] border border-[#2A2B31] focus:border-[#6482FF] focus:outline-none text-xs text-[#E2DFD8]"
                    />
                  </div>

                  {cardError && (
                    <p role="alert" className="text-xs font-semibold text-[#FF6B91]">
                      {cardError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#212438] border border-[#6482FF] text-xs font-bold text-[#E2DFD8] hover:bg-[#2B304D]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Card to Deck</span>
                  </button>
                </form>

                {/* Quick-Pick Characters from Built-In Phases */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#9A948F]">
                      Quick-add built-in characters
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {PHASE_ORDER.map((ph) => (
                        <button
                          key={ph}
                          type="button"
                          onClick={() => setPickerPhase(ph)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                            pickerPhase === ph
                              ? 'bg-[#212438] text-[#E2DFD8] border border-[#6482FF]/60'
                              : 'bg-[#1A1C21] text-[#9A948F] hover:text-[#E2DFD8]'
                          }`}
                        >
                          {PHASE_META[ph].label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31]">
                    {PHASE_META[pickerPhase].data.slice(0, 46).map((item) => {
                      const alreadyIn = activeDeck.cards.some((c) => c.front === item.char);
                      return (
                        <button
                          key={item.char}
                          type="button"
                          disabled={alreadyIn}
                          onClick={() => handleQuickPickChar(item.char)}
                          title={`${item.char} (${item.romaji})`}
                          className={`w-9 h-9 rounded-lg border font-jp text-base font-bold transition-colors ${
                            alreadyIn
                              ? 'bg-[#0B291F] border-[#009966]/60 text-[#2CE09B]'
                              : 'bg-[#131417] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF]'
                          }`}
                        >
                          {item.char}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cards inside Active Deck */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#9A948F] tabular-nums">
                    Cards in this deck ({activeDeck.cards.length})
                  </div>
                  {activeDeck.cards.length === 0 ? (
                    <p className="text-xs text-[#9A948F] py-3">
                      Add custom words above or tap built-in characters to populate this deck.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" data-testid="custom-deck-cards">
                      {activeDeck.cards.map((card) => (
                        <div
                          key={card.id}
                          className="p-3.5 rounded-2xl bg-[#1A1C21] border border-[#2A2B31] flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-baseline gap-2">
                              <span className="font-jp text-xl font-black text-[#E2DFD8]">
                                {card.front}
                              </span>
                              {card.romaji && (
                                <span className="font-mono text-xs text-[#6482FF]">
                                  {card.romaji}
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-semibold text-[#2CE09B] mt-0.5">
                              {card.meaning}
                            </div>
                            {card.note && (
                              <div className="text-[11px] text-[#9A948F] truncate mt-0.5">
                                {card.note}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => speakJapanese(card.reading || card.front)}
                              aria-label={`Speak ${card.front}`}
                              className="w-8 h-8 rounded-lg border border-[#2A2B31] text-[#9A948F] hover:text-[#6482FF] flex items-center justify-center"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveCard(card.id)}
                              aria-label={`Remove card ${card.front}`}
                              className="w-8 h-8 rounded-lg border border-[#2A2B31] text-[#9A948F] hover:text-[#FF6B91] flex items-center justify-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: PRINTABLE WRITING SHEETS */}
      {studioTab === 'print' && (
        <div className="space-y-5">
          {/* Print Controls (hidden in print) */}
          <section className="bg-[#131417] border border-[#2A2B31] rounded-3xl p-5 space-y-4 no-print">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-extrabold text-[#E2DFD8]">
                  Pen-and-Paper Tracing Sheet Generator
                </h2>
                <p className="text-xs text-[#9A948F] mt-0.5">
                  Configure a clean white tracing sheet for any level or custom deck, then print or
                  save as PDF.
                </p>
              </div>
              <button
                type="button"
                disabled={printableRows.length === 0}
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF3366] text-white font-bold text-sm hover:bg-[#E02857] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              {/* Source Select */}
              <div>
                <label htmlFor="print-source" className="text-[11px] font-bold text-[#9A948F] block mb-1">
                  Character Set
                </label>
                <select
                  id="print-source"
                  value={printSource}
                  onChange={(e) => {
                    setPrintSource(e.target.value as Phase | `custom:${string}`);
                    setPrintGroupId('first-group');
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs font-bold text-[#E2DFD8]"
                >
                  {PHASE_ORDER.map((ph) => (
                    <option key={ph} value={ph}>
                      {PHASE_META[ph].label}
                    </option>
                  ))}
                  {decks.map((d) => (
                    <option key={d.id} value={`custom:${d.id}`}>
                      Custom: {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Group Select */}
              <div>
                <label htmlFor="print-group" className="text-[11px] font-bold text-[#9A948F] block mb-1">
                  Row / Group
                </label>
                <select
                  id="print-group"
                  disabled={printSource.startsWith('custom:')}
                  value={printGroupId}
                  onChange={(e) => setPrintGroupId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-xs font-bold text-[#E2DFD8] disabled:opacity-40"
                >
                  {printPhaseGroups.map((g, idx) => (
                    <option key={g.id} value={idx === 0 ? 'first-group' : g.id}>
                      {g.name}
                    </option>
                  ))}
                  <option value="all">First 20 Characters</option>
                </select>
              </div>

              {/* Boxes Per Row */}
              <div>
                <div className="text-[11px] font-bold text-[#9A948F] mb-1">Practice Boxes / Row</div>
                <div className="flex gap-1.5">
                  {([6, 8] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setBoxesPerRow(n)}
                      className={`flex-1 py-2 rounded-xl border text-xs font-bold transition-colors ${
                        boxesPerRow === n
                          ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                          : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F]'
                      }`}
                    >
                      {n} Boxes
                    </button>
                  ))}
                </div>
              </div>

              {/* Trace Guide Density */}
              <div>
                <div className="text-[11px] font-bold text-[#9A948F] mb-1">Tracing Guides</div>
                <div className="flex gap-1.5">
                  {(
                    [
                      { val: 3, label: '3 Trace' },
                      { val: 1, label: '1 Trace' },
                      { val: 0, label: 'Blank' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setFaintTraceCount(opt.val)}
                      className={`flex-1 py-2 rounded-xl border text-xs font-bold transition-colors ${
                        faintTraceCount === opt.val
                          ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                          : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#9A948F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCrosshair}
                  onChange={(e) => setShowCrosshair(e.target.checked)}
                  className="accent-[#6482FF] rounded"
                />
                <span>Show 4-quadrant alignment crosshairs inside each square</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setBoxesPerRow(6);
                  setFaintTraceCount(3);
                  setShowCrosshair(true);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset layout</span>
              </button>
            </div>
          </section>

          {/* Crisp Printable Paper Preview */}
          <article
            data-testid="printable-sheet-preview"
            className="print-sheet-container bg-white text-neutral-900 rounded-3xl p-6 sm:p-8 shadow-xl border border-[#2A2B31] space-y-5"
          >
            <header className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b-2 border-neutral-900">
              <div>
                <div className="text-[11px] font-bold tracking-widest uppercase text-neutral-500">
                  Tatami Stack · Japanese Writing Practice
                </div>
                <h2 className="text-xl font-extrabold text-neutral-900 mt-0.5">
                  {printSheetTitle}
                </h2>
              </div>
              <div className="text-xs text-neutral-600 font-medium">
                Name: ______________________ &nbsp;&nbsp; Date: ____________
              </div>
            </header>

            {printableRows.length === 0 ? (
              <p className="text-sm text-neutral-500 py-8 text-center">
                No cards in the selected deck yet. Add cards first or choose a built-in level.
              </p>
            ) : (
              <div className="space-y-3">
                {printableRows.map((row, rowIdx) => (
                  <div
                    key={`${row.char}-${rowIdx}`}
                    className="print-avoid-break flex items-center gap-2.5"
                  >
                    {/* Label Column */}
                    <div className="w-24 sm:w-28 shrink-0 pr-1">
                      <div className="font-mono text-sm font-bold text-neutral-900 truncate">
                        {row.reading}
                      </div>
                      {row.meaning && (
                        <div className="text-xs text-neutral-500 truncate">{row.meaning}</div>
                      )}
                    </div>

                    {/* Square Tracing Grid */}
                    <div
                      className="flex-1 grid gap-1.5"
                      style={{
                        gridTemplateColumns: `repeat(${boxesPerRow}, minmax(0, 1fr))`,
                      }}
                    >
                      {Array.from({ length: boxesPerRow }).map((_, colIdx) => {
                        const isModel = colIdx === 0;
                        const isTrace = !isModel && colIdx <= faintTraceCount;
                        const isMultiChar = row.char.length > 1;
                        return (
                          <div
                            key={colIdx}
                            className={`relative aspect-square border flex items-center justify-center select-none overflow-hidden ${
                              isModel
                                ? 'border-neutral-900 bg-neutral-100'
                                : 'border-neutral-400 bg-white'
                            }`}
                          >
                            {showCrosshair && (
                              <>
                                <div
                                  aria-hidden="true"
                                  className="absolute inset-x-0 top-1/2 border-t border-dashed border-neutral-300 pointer-events-none"
                                />
                                <div
                                  aria-hidden="true"
                                  className="absolute inset-y-0 left-1/2 border-l border-dashed border-neutral-300 pointer-events-none"
                                />
                              </>
                            )}
                            {(isModel || isTrace) && (
                              <span
                                className={`font-jp font-bold relative z-10 leading-none ${
                                  isMultiChar
                                    ? 'text-xs sm:text-base px-1 text-center'
                                    : boxesPerRow === 6
                                      ? 'text-4xl sm:text-5xl'
                                      : 'text-3xl sm:text-4xl'
                                } ${isModel ? 'text-neutral-900' : 'text-neutral-300'}`}
                              >
                                {row.char}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
        </div>
      )}
    </div>
  );
}
