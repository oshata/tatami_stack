/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AppTheme,
  CustomDeck,
  MasteryMap,
  NotesMap,
  PerformanceMap,
  Phase,
  QuizConfig,
  QuizDirection,
  RecentDestination,
  SessionSummaryData,
  SpeechRate,
  SrsMap,
  StudyDeckEntry,
  StudyGroup,
  StudyPreferences,
  StudyStats,
} from './types';
import AppShell from './components/AppShell';
import TodayView from './components/TodayView';
import LearnView from './components/LearnView';
import PracticeHubView, { PracticeFilterTab } from './components/PracticeHubView';
import LibraryView, { LibraryTab } from './components/LibraryView';
import SubMenu from './components/SubMenu';
import Flashcard from './components/Flashcard';
import Quiz from './components/Quiz';
import QuizSetup from './components/QuizSetup';
import CharacterGrid from './components/CharacterGrid';
import SessionSummary from './components/SessionSummary';
import BackupModal from './components/BackupModal';
import WordReadingView from './components/WordReadingView';
import MatchingGameView from './components/MatchingGameView';
import KanaBridgeView from './components/KanaBridgeView';
import ParticlesView from './components/ParticlesView';
import InsightsView from './components/InsightsView';
import NumbersTimeView from './components/NumbersTimeView';
import ConjugationView from './components/ConjugationView';
import RadicalsView from './components/RadicalsView';
import DictationView from './components/DictationView';
import CustomDecksView from './components/CustomDecksView';
import DialoguesView from './components/DialoguesView';
import StrokeCoachView from './components/StrokeCoachView';
import SentenceBuilderView from './components/SentenceBuilderView';
import PitchAccentView from './components/PitchAccentView';
import SpeechRegistersView from './components/SpeechRegistersView';
import GradedStoriesView from './components/GradedStoriesView';
import TypingArcadeView from './components/TypingArcadeView';
import PhrasebookView from './components/PhrasebookView';
import GrammarPatternsView from './components/GrammarPatternsView';
import WritingQuizView from './components/WritingQuizView';
import CountersLabView from './components/CountersLabView';
import ListeningLabView from './components/ListeningLabView';
import ImeTypingLabView from './components/ImeTypingLabView';
import GlobalSearchModal from './components/GlobalSearchModal';
import AudioSettingsModal from './components/AudioSettingsModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  Gauge,
  LayoutGrid,
  List,
  Shuffle,
  RefreshCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  buildEntryStudyDeck,
  enqueueLearningCard,
  getEffectiveStreak,
  getEffectiveTodayReviews,
  getGroupItems,
  getMasteryKey,
  getMasteryStatus,
  LOOK_ALIKE_STARTER_KEYS,
  PHASE_META,
  recordSprintBestScore,
  recordStudyActivity,
  resolveStarredEntries,
  shuffleDeck,
} from './utils/studyEngine';
import { getDueSrsEntries, updateSrsCard } from './utils/srs';
import { recordCharacterOutcome } from './utils/analytics';
import {
  MatchingGridSize,
  MatchingMode,
  recordMatchingBestTime,
} from './utils/matchingGame';
import { configureSpeech } from './utils/speech';
import {
  loadCustomDecks,
  loadMastery,
  loadNotes,
  loadPerformance,
  loadPinnedStudios,
  loadPreferences,
  loadRecentDestinations,
  loadSrs,
  loadStarred,
  loadStats,
  saveCustomDecks,
  saveMastery,
  saveNotes,
  savePerformance,
  savePinnedStudios,
  savePreferences,
  saveRecentDestinations,
  saveSrs,
  saveStarred,
  saveStats,
} from './utils/storage';
import {
  getStudioById,
  NavSection,
  recordRecentDestination,
  STUDIO_CATALOG,
  StudioCategory,
  togglePinnedStudio,
} from './utils/navigation';
import { ProgressBundle } from './utils/backup';

type ViewMode =
  | 'main-menu'
  | 'learn-hub'
  | 'practice-hub'
  | 'library-hub'
  | 'sub-menu'
  | 'study'
  | 'session-summary'
  | 'quiz-setup'
  | 'quiz'
  | 'reference'
  | 'word-reading'
  | 'matching'
  | 'kana-bridge'
  | 'particles'
  | 'insights'
  | 'numbers-time'
  | 'conjugation'
  | 'radicals'
  | 'dictation'
  | 'custom-decks'
  | 'dialogues'
  | 'stroke-coach'
  | 'sentence-builder'
  | 'pitch-accent'
  | 'speech-registers'
  | 'graded-stories'
  | 'phrasebook'
  | 'grammar-patterns'
  | 'typing-arcade'
  | 'writing-quiz'
  | 'counters-lab'
  | 'listening-lab'
  | 'ime-typing';

const SPEECH_RATE_CYCLE: SpeechRate[] = [0.7, 0.9, 1.0];

export default function App() {
  const [mastery, setMastery] = useState<MasteryMap>(() => loadMastery());
  const [preferences, setPreferences] = useState<StudyPreferences>(() => loadPreferences());
  const [starred, setStarred] = useState<string[]>(() => loadStarred());
  const [stats, setStats] = useState<StudyStats>(() => loadStats());
  const [srs, setSrs] = useState<SrsMap>(() => loadSrs());
  const [notes, setNotes] = useState<NotesMap>(() => loadNotes());
  const [performance, setPerformance] = useState<PerformanceMap>(() => loadPerformance());
  const [customDecks, setCustomDecks] = useState<CustomDeck[]>(() => loadCustomDecks());
  const [pinnedStudios, setPinnedStudios] = useState<string[]>(() => loadPinnedStudios());
  const [recentDestinations, setRecentDestinations] = useState<RecentDestination[]>(() =>
    loadRecentDestinations()
  );
  const [libraryInitialTab, setLibraryInitialTab] = useState<LibraryTab>('starred');
  const [libraryMountKey, setLibraryMountKey] = useState(0);
  const [practiceInitialFilter, setPracticeInitialFilter] = useState<PracticeFilterTab>('all');
  const [practiceMountKey, setPracticeMountKey] = useState(0);

  const [currentPhase, setCurrentPhase] = useState<Phase | null>(null);
  const [currentGroup, setCurrentGroup] = useState<
    StudyGroup | 'all' | 'learning' | 'starred' | null
  >(null);
  const [isMixedStarredMode, setIsMixedStarredMode] = useState(false);
  const [isDueSrsMode, setIsDueSrsMode] = useState(false);
  const [isTroubleMode, setIsTroubleMode] = useState(false);
  const [customSessionTitle, setCustomSessionTitle] = useState<string | null>(null);
  const [customDecksTab, setCustomDecksTab] = useState<'decks' | 'print'>('decks');
  const [viewMode, setViewMode] = useState<ViewMode>('main-menu');
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showAudioModal, setShowAudioModal] = useState(false);
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);

  const [studyDeck, setStudyDeck] = useState<StudyDeckEntry[]>([]);
  const [baseStudyEntries, setBaseStudyEntries] = useState<StudyDeckEntry[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [requeuedNotice, setRequeuedNotice] = useState(false);

  // Per-session tally for End-of-Deck SessionSummary
  const sessionCountersRef = useRef({ reviewed: 0, mastered: 0, learning: 0 });
  const [sessionSummary, setSessionSummary] = useState<SessionSummaryData | null>(null);

  const [quizEntries, setQuizEntries] = useState<StudyDeckEntry[]>([]);
  const [quizDirection, setQuizDirection] = useState<QuizDirection>('standard');
  const [quizCount, setQuizCount] = useState<number | 'all'>(10);
  const [quizTimedSprint, setQuizTimedSprint] = useState(false);
  const [quizScopeLabel, setQuizScopeLabel] = useState('All Characters');
  const [quizSessionId, setQuizSessionId] = useState(0);

  // Sync global speech settings whenever preferences change
  useEffect(() => {
    configureSpeech({
      rate: preferences.speechRate ?? 0.9,
      voiceURI: preferences.voiceURI ?? '',
    });
  }, [preferences.speechRate, preferences.voiceURI]);

  // Sync Japanese color theme on document root and mobile browser status bar theme-color
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const activeTheme = preferences.theme ?? 'obsidian';
      document.documentElement.dataset.theme = activeTheme;
      const themeColors: Record<AppTheme, string> = {
        obsidian: '#1D1918',
        washi: '#F4EFE6',
        matcha: '#131B17',
        indigo: '#111524',
      };
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', themeColors[activeTheme] ?? '#1D1918');
      }
    }
  }, [preferences.theme]);

  // Handle PWA home-screen shortcut deep links (e.g. /?view=practice-hub, /?view=hiragana, /?view=stroke-coach)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const shortcutView = params.get('view');
    if (!shortcutView) return;

    if (shortcutView === 'practice-hub') {
      setViewMode('practice-hub');
    } else if (shortcutView === 'hiragana' || shortcutView === 'katakana') {
      setCurrentPhase(shortcutView);
      setViewMode('sub-menu');
    } else if (STUDIO_CATALOG.some((s) => s.view === shortcutView)) {
      setViewMode(shortcutView as ViewMode);
    }

    window.history.replaceState({}, '', window.location.pathname);
  }, []);

  // Reset viewport scroll on view navigation
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0 });
    }
  }, [viewMode]);

  // Global Quick Search keyboard shortcuts (Cmd/Ctrl+K or / when not in an input)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowGlobalSearch((prev) => !prev);
        return;
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        const isEditable =
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          Boolean((e.target as HTMLElement | null)?.isContentEditable);
        if (!isEditable && !showGlobalSearch && !showBackupModal && !showAudioModal) {
          e.preventDefault();
          setShowGlobalSearch(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGlobalSearch, showBackupModal, showAudioModal]);

  // Persist to localStorage
  useEffect(() => {
    saveMastery(mastery);
  }, [mastery]);

  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    saveStarred(starred);
  }, [starred]);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  useEffect(() => {
    saveSrs(srs);
  }, [srs]);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    savePerformance(performance);
  }, [performance]);

  useEffect(() => {
    saveCustomDecks(customDecks);
  }, [customDecks]);

  useEffect(() => {
    savePinnedStudios(pinnedStudios);
  }, [pinnedStudios]);

  useEffect(() => {
    saveRecentDestinations(recentDestinations);
  }, [recentDestinations]);

  // Support ?autostart=1 to jump directly into Hiragana study
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const entries: StudyDeckEntry[] = getGroupItems('hiragana', 'all').map((item) => ({
        phase: 'hiragana',
        item,
      }));
      const { deck, startIndex } = buildEntryStudyDeck(entries, {
        shuffled: preferences.shuffle,
      });
      setCurrentPhase('hiragana');
      setCurrentGroup('all');
      setIsMixedStarredMode(false);
      setBaseStudyEntries(entries);
      setStudyDeck(deck);
      setCardIndex(startIndex);
      setViewMode('study');
    }
    // Run once on initial mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updatePreferences = useCallback((patch: Partial<StudyPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const cycleSpeechRate = useCallback(() => {
    setPreferences((prev) => {
      const idx = SPEECH_RATE_CYCLE.indexOf(prev.speechRate ?? 0.9);
      const nextRate = SPEECH_RATE_CYCLE[(idx + 1) % SPEECH_RATE_CYCLE.length];
      return { ...prev, speechRate: nextRate };
    });
  }, []);

  const toggleStar = useCallback((phase: Phase, char: string) => {
    const key = getMasteryKey(phase, char);
    setStarred((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }, []);

  const handleLoadLookAlikes = () => {
    setStarred((prev) => Array.from(new Set([...prev, ...LOOK_ALIKE_STARTER_KEYS])));
  };

  const handleApplyBackup = (next: ProgressBundle) => {
    setMastery(next.mastery);
    setStarred(next.starred);
    setStats(next.stats);
    setPreferences(next.preferences);
    if (next.srs) setSrs(next.srs);
    if (next.notes) setNotes(next.notes);
    if (next.performance) setPerformance(next.performance);
    if (next.customDecks) setCustomDecks(next.customDecks);
    if (next.pinnedStudios) setPinnedStudios(next.pinnedStudios);
    if (next.recentDestinations) setRecentDestinations(next.recentDestinations);
  };

  const handleSaveNote = useCallback((phase: Phase, char: string, text: string) => {
    const key = getMasteryKey(phase, char);
    setNotes((prev) => {
      const next = { ...prev };
      if (!text.trim()) {
        delete next[key];
      } else {
        next[key] = text.trim().slice(0, 300);
      }
      return next;
    });
  }, []);

  const handleTogglePinStudio = useCallback((studioId: string) => {
    setPinnedStudios((prev) => togglePinnedStudio(prev, studioId));
  }, []);

  const handleSelectPhase = (phase: Phase) => {
    setRecentDestinations((prev) =>
      recordRecentDestination(prev, {
        id: `phase:${phase}`,
        label: PHASE_META[phase].label,
        kind: 'phase',
        target: phase,
      })
    );
    setCurrentPhase(phase);
    setCurrentGroup(null);
    setIsMixedStarredMode(false);
    setIsDueSrsMode(false);
    setIsTroubleMode(false);
    setViewMode('sub-menu');
  };

  const handleOpenStudio = (studioId: string) => {
    const studio = getStudioById(studioId);
    if (!studio) return;
    setRecentDestinations((prev) =>
      recordRecentDestination(prev, {
        id: `studio:${studio.id}`,
        label: studio.shortTitle,
        kind: 'studio',
        target: studio.id,
      })
    );
    if (studio.view === 'custom-decks') {
      setCustomDecksTab('decks');
    }
    setViewMode(studio.view as ViewMode);
  };

  const handleOpenLibraryTab = (tab: LibraryTab, decksSubTab: 'decks' | 'print' = 'decks') => {
    setLibraryInitialTab(tab);
    setCustomDecksTab(decksSubTab);
    setLibraryMountKey((k) => k + 1);
    setViewMode('library-hub');
  };

  const handleOpenPracticeCategory = (category: StudioCategory) => {
    setPracticeInitialFilter(category);
    setPracticeMountKey((k) => k + 1);
    setViewMode('practice-hub');
  };

  const handleNavigateSection = (section: NavSection) => {
    if (section === 'today') {
      handleBackToMain();
    } else if (section === 'learn') {
      setViewMode('learn-hub');
    } else if (section === 'practice') {
      setPracticeInitialFilter('all');
      setPracticeMountKey((k) => k + 1);
      setViewMode('practice-hub');
    } else if (section === 'library') {
      handleOpenLibraryTab('starred');
    }
  };

  const launchStudyEntries = useCallback(
    (
      entries: StudyDeckEntry[],
      meta: {
        phase: Phase | null;
        group: StudyGroup | 'all' | 'learning' | 'starred' | null;
        mixedStarred: boolean;
        dueSrs?: boolean;
        troubleSpots?: boolean;
        customTitle?: string | null;
        startAtChar?: string;
        shuffledOverride?: boolean;
      }
    ) => {
      if (entries.length === 0) return;

      const useShuffle = meta.shuffledOverride ?? preferences.shuffle;
      const { deck, startIndex } = buildEntryStudyDeck(entries, {
        shuffled: useShuffle,
        startAtChar: meta.startAtChar,
      });

      sessionCountersRef.current = { reviewed: 0, mastered: 0, learning: 0 };
      setCurrentPhase(meta.phase);
      setCurrentGroup(meta.group);
      setIsMixedStarredMode(meta.mixedStarred);
      setIsDueSrsMode(Boolean(meta.dueSrs));
      setIsTroubleMode(Boolean(meta.troubleSpots));
      setCustomSessionTitle(meta.customTitle ?? null);
      setBaseStudyEntries(entries);
      setStudyDeck(deck);
      setCardIndex(startIndex);
      setRequeuedNotice(false);
      setSessionSummary(null);
      setViewMode('study');
    },
    [preferences.shuffle]
  );

  const handleSelectGroup = (group: StudyGroup | 'all' | 'learning' | 'starred') => {
    if (!currentPhase) return;
    const items = getGroupItems(currentPhase, group, mastery, starred);
    const entries: StudyDeckEntry[] = items.map((item) => ({ phase: currentPhase, item }));
    launchStudyEntries(entries, {
      phase: currentPhase,
      group,
      mixedStarred: false,
      dueSrs: false,
      troubleSpots: false,
    });
  };

  const handleStudyDueSrs = () => {
    const entries = getDueSrsEntries(srs, mastery);
    if (entries.length === 0) return;
    launchStudyEntries(entries, {
      phase: null,
      group: null,
      mixedStarred: false,
      dueSrs: true,
    });
  };

  const handleQuizDueSrs = () => {
    const entries = getDueSrsEntries(srs, mastery);
    if (entries.length === 0) return;
    setCurrentPhase(null);
    setIsMixedStarredMode(false);
    setIsDueSrsMode(true);
    setIsTroubleMode(false);
    setQuizEntries(entries);
    setQuizDirection('standard');
    setQuizCount(Math.min(10, entries.length));
    setQuizTimedSprint(false);
    setQuizScopeLabel('SRS Due Today');
    setQuizSessionId((id) => id + 1);
    setViewMode('quiz');
  };

  const handleDrillTroubleSpots = (entries: StudyDeckEntry[]) => {
    if (entries.length === 0) return;
    launchStudyEntries(entries, {
      phase: null,
      group: null,
      mixedStarred: false,
      dueSrs: false,
      troubleSpots: true,
    });
  };

  const handleQuizTroubleSpots = (entries: StudyDeckEntry[]) => {
    if (entries.length === 0) return;
    setCurrentPhase(null);
    setIsMixedStarredMode(false);
    setIsDueSrsMode(false);
    setIsTroubleMode(true);
    setCustomSessionTitle(null);
    setQuizEntries(entries);
    setQuizDirection('standard');
    setQuizCount(Math.min(10, entries.length));
    setQuizTimedSprint(false);
    setQuizScopeLabel('Trouble Spots');
    setQuizSessionId((id) => id + 1);
    setViewMode('quiz');
  };

  const handleStudyRadicalFamily = (entries: StudyDeckEntry[], title: string) => {
    if (entries.length === 0) return;
    launchStudyEntries(entries, {
      phase: null,
      group: null,
      mixedStarred: false,
      dueSrs: false,
      troubleSpots: false,
      customTitle: title,
    });
  };

  const handleQuizRadicalFamily = (entries: StudyDeckEntry[], title: string) => {
    if (entries.length === 0) return;
    setCurrentPhase(null);
    setIsMixedStarredMode(false);
    setIsDueSrsMode(false);
    setIsTroubleMode(false);
    setCustomSessionTitle(title);
    setQuizEntries(entries);
    setQuizDirection('standard');
    setQuizCount(Math.min(10, entries.length));
    setQuizTimedSprint(false);
    setQuizScopeLabel(title);
    setQuizSessionId((id) => id + 1);
    setViewMode('quiz');
  };

  const handleStudyStarredMixed = () => {
    const entries = resolveStarredEntries(starred);
    if (entries.length === 0) return;
    launchStudyEntries(entries, {
      phase: null,
      group: 'starred',
      mixedStarred: true,
      dueSrs: false,
    });
  };

  const handleQuizStarredMixed = () => {
    const entries = resolveStarredEntries(starred);
    if (entries.length === 0) return;
    setCurrentPhase(null);
    setIsMixedStarredMode(true);
    setIsDueSrsMode(false);
    setIsTroubleMode(false);
    setQuizEntries(entries);
    setQuizDirection('standard');
    setQuizCount(Math.min(10, entries.length));
    setQuizTimedSprint(false);
    setQuizScopeLabel('Starred Deck');
    setQuizSessionId((id) => id + 1);
    setViewMode('quiz');
  };

  const handleJumpFromReference = (char: string) => {
    if (!currentPhase) return;
    const entries: StudyDeckEntry[] = getGroupItems(currentPhase, 'all').map((item) => ({
      phase: currentPhase,
      item,
    }));
    launchStudyEntries(entries, {
      phase: currentPhase,
      group: 'all',
      mixedStarred: false,
      startAtChar: char,
    });
  };

  const handleGlobalSearchCharacter = (phase: Phase, char: string) => {
    const entries: StudyDeckEntry[] = getGroupItems(phase, 'all').map((item) => ({
      phase,
      item,
    }));
    launchStudyEntries(entries, {
      phase,
      group: 'all',
      mixedStarred: false,
      startAtChar: char,
      shuffledOverride: false,
    });
  };

  const handleGlobalSearchView = (view: string) => {
    const studio = STUDIO_CATALOG.find((s) => s.view === view);
    if (studio) {
      handleOpenStudio(studio.id);
      return;
    }
    if (view === 'insights') {
      handleOpenLibraryTab('insights');
      return;
    }
    const allowed: ViewMode[] = [
      'word-reading',
      'matching',
      'kana-bridge',
      'particles',
      'insights',
      'numbers-time',
      'conjugation',
      'radicals',
      'dictation',
      'custom-decks',
      'dialogues',
      'stroke-coach',
      'sentence-builder',
      'pitch-accent',
      'speech-registers',
      'graded-stories',
      'phrasebook',
      'grammar-patterns',
      'typing-arcade',
      'writing-quiz',
      'counters-lab',
      'listening-lab',
      'ime-typing',
    ];
    if (allowed.includes(view as ViewMode)) {
      setViewMode(view as ViewMode);
    }
  };

  const handleToggleStudyShuffle = () => {
    if (baseStudyEntries.length === 0) return;
    const nextShuffled = !preferences.shuffle;
    updatePreferences({ shuffle: nextShuffled });

    const currentChar = studyDeck[cardIndex]?.item.char;
    if (nextShuffled) {
      const reshuffled = shuffleDeck(baseStudyEntries, Math.random, currentChar);
      setStudyDeck(reshuffled);
      setCardIndex(0);
    } else {
      const { deck, startIndex } = buildEntryStudyDeck(baseStudyEntries, {
        shuffled: false,
        startAtChar: currentChar,
      });
      setStudyDeck(deck);
      setCardIndex(startIndex);
    }
    setRequeuedNotice(false);
  };

  const handleReshuffleDeck = () => {
    if (baseStudyEntries.length === 0) return;
    const currentChar = studyDeck[cardIndex]?.item.char;
    if (!preferences.shuffle) {
      updatePreferences({ shuffle: true });
    }
    const reshuffled = shuffleDeck(baseStudyEntries, Math.random, currentChar);
    setStudyDeck(reshuffled);
    setCardIndex(0);
    setRequeuedNotice(false);
  };

  const getScopeLabel = (group: StudyGroup | 'all' | 'learning' | 'starred' | null) => {
    if (group === 'all' || !group) return 'All Characters';
    if (group === 'learning') return 'Still Learning';
    if (group === 'starred') return 'Starred Deck';
    return group.name;
  };

  const handleStartQuiz = (config: QuizConfig) => {
    if (!currentPhase) return;
    const snapshotItems = getGroupItems(currentPhase, config.group, mastery, starred);
    if (snapshotItems.length === 0) return;
    const entries: StudyDeckEntry[] = snapshotItems.map((item) => ({
      phase: currentPhase,
      item,
    }));
    setIsMixedStarredMode(false);
    setIsDueSrsMode(false);
    setIsTroubleMode(false);
    setQuizEntries(entries);
    setQuizDirection(config.direction);
    setQuizCount(config.questionCount);
    setQuizTimedSprint(Boolean(config.timedSprint));
    setQuizScopeLabel(getScopeLabel(config.group));
    setQuizSessionId((id) => id + 1);
    setViewMode('quiz');
  };

  const handleBackToMain = () => {
    setCurrentPhase(null);
    setCurrentGroup(null);
    setIsMixedStarredMode(false);
    setIsDueSrsMode(false);
    setIsTroubleMode(false);
    setCustomSessionTitle(null);
    setViewMode('main-menu');
  };

  const handleBackToSub = () => {
    if (!currentPhase) {
      handleBackToMain();
      return;
    }
    setCurrentGroup(null);
    setViewMode('sub-menu');
  };

  const finishStudySession = useCallback(() => {
    const counters = sessionCountersRef.current;
    const title = customSessionTitle
      ? customSessionTitle
      : isTroubleMode
        ? 'Trouble Spots Drill'
        : isDueSrsMode
          ? 'SRS Due Review'
          : isMixedStarredMode
            ? 'Starred Review Deck'
            : `${currentPhase ? PHASE_META[currentPhase].label : ''} · ${getScopeLabel(currentGroup)}`;

    setSessionSummary({
      title,
      reviewedCount: Math.max(counters.reviewed, baseStudyEntries.length),
      masteredCount: counters.mastered,
      learningCount: counters.learning,
      entries: baseStudyEntries,
    });
    setViewMode('session-summary');
  }, [baseStudyEntries, currentGroup, currentPhase, customSessionTitle, isMixedStarredMode, isDueSrsMode, isTroubleMode]);

  const handleNext = useCallback(() => {
    setRequeuedNotice(false);
    if (cardIndex < studyDeck.length - 1) {
      setCardIndex((prev) => prev + 1);
    } else {
      finishStudySession();
    }
  }, [cardIndex, studyDeck.length, finishStudySession]);

  const handleBack = useCallback(() => {
    setRequeuedNotice(false);
    setCardIndex((prev) => (prev > 0 ? prev - 1 : 0));
  }, []);

  const handleRateCard = useCallback(
    (status: 'learning' | 'mastered') => {
      const entry = studyDeck[cardIndex];
      if (!entry) return;
      const key = getMasteryKey(entry.phase, entry.item.char);

      setMastery((prev) => ({
        ...prev,
        [key]: status,
      }));
      setSrs((prev) => ({
        ...prev,
        [key]: updateSrsCard(prev[key], status),
      }));
      setPerformance((prev) =>
        recordCharacterOutcome(prev, entry.phase, entry.item.char, status === 'mastered')
      );
      setStats((prev) => recordStudyActivity(prev));

      sessionCountersRef.current.reviewed += 1;
      if (status === 'mastered') sessionCountersRef.current.mastered += 1;
      else sessionCountersRef.current.learning += 1;

      if (status === 'learning') {
        const updatedDeck = enqueueLearningCard(studyDeck, cardIndex, 3);
        const wasQueued = updatedDeck.length > studyDeck.length;
        setStudyDeck(updatedDeck);
        setRequeuedNotice(wasQueued);
        if (cardIndex < updatedDeck.length - 1) {
          setCardIndex((prev) => prev + 1);
        } else {
          finishStudySession();
        }
      } else {
        setRequeuedNotice(false);
        if (cardIndex < studyDeck.length - 1) {
          setCardIndex((prev) => prev + 1);
        } else {
          finishStudySession();
        }
      }
    },
    [studyDeck, cardIndex, finishStudySession]
  );

  const handleQuizAnswer = useCallback((phase: Phase, char: string, isCorrect: boolean) => {
    const key = getMasteryKey(phase, char);
    const outcome = isCorrect ? 'mastered' : 'learning';
    setMastery((prev) => ({
      ...prev,
      [key]: outcome,
    }));
    setSrs((prev) => ({
      ...prev,
      [key]: updateSrsCard(prev[key], outcome),
    }));
    setPerformance((prev) => recordCharacterOutcome(prev, phase, char, isCorrect));
    setStats((prev) => recordStudyActivity(prev));
  }, []);

  const handleSprintComplete = useCallback((score: number) => {
    setStats((prev) => recordSprintBestScore(prev, score));
  }, []);

  const handleMatchingBestTime = useCallback(
    (mode: MatchingMode, gridSize: MatchingGridSize, elapsedSeconds: number) => {
      setStats((prev) => recordMatchingBestTime(prev, mode, gridSize, elapsedSeconds));
    },
    []
  );

  const handleRecordGenericActivity = useCallback(() => {
    setStats((prev) => recordStudyActivity(prev));
  }, []);

  const handleCompleteStory = useCallback((storyId: string) => {
    setStats((prev) => {
      const nextBase = recordStudyActivity(prev);
      const existing = nextBase.completedStories ?? [];
      if (existing.includes(storyId)) return nextBase;
      return {
        ...nextBase,
        completedStories: [...existing, storyId],
      };
    });
  }, []);

  const handleRecordArcadeScore = useCallback((bestKey: string, score: number) => {
    setStats((prev) => {
      const nextBase = recordStudyActivity(prev);
      const currentBest = nextBase.typingArcadeBestScores?.[bestKey] ?? 0;
      if (score <= currentBest) return nextBase;
      return {
        ...nextBase,
        typingArcadeBestScores: {
          ...(nextBase.typingArcadeBestScores ?? {}),
          [bestKey]: Math.floor(score),
        },
      };
    });
  }, []);

  const handleResetPhaseMastery = () => {
    if (!currentPhase) return;
    const prefix = `${currentPhase}:`;
    setMastery((prev) => {
      const next: MasteryMap = {};
      for (const k of Object.keys(prev)) {
        if (!k.startsWith(prefix)) {
          next[k] = prev[k];
        }
      }
      return next;
    });
    setSrs((prev) => {
      const next: SrsMap = {};
      for (const k of Object.keys(prev)) {
        if (!k.startsWith(prefix)) {
          next[k] = prev[k];
        }
      }
      return next;
    });
  };

  const handleQuizFromSummary = () => {
    if (!sessionSummary || sessionSummary.entries.length === 0) return;
    setQuizEntries(sessionSummary.entries);
    setQuizDirection('standard');
    setQuizCount(Math.min(10, sessionSummary.entries.length));
    setQuizTimedSprint(false);
    setQuizScopeLabel(sessionSummary.title);
    setQuizSessionId((id) => id + 1);
    setViewMode('quiz');
  };

  const handleStudyAgainFromSummary = () => {
    if (!sessionSummary || sessionSummary.entries.length === 0) return;
    launchStudyEntries(sessionSummary.entries, {
      phase: currentPhase,
      group: currentGroup,
      mixedStarred: isMixedStarredMode,
      dueSrs: isDueSrsMode,
      troubleSpots: isTroubleMode,
      shuffledOverride: true,
    });
  };

  const activeEntry = studyDeck[cardIndex];
  const activeKey = activeEntry ? getMasteryKey(activeEntry.phase, activeEntry.item.char) : '';
  const activeMastery = activeEntry
    ? getMasteryStatus(mastery, activeEntry.phase, activeEntry.item.char)
    : 'unseen';
  const activeStarred = activeEntry ? starred.includes(activeKey) : false;
  const activeNote = activeEntry ? notes[activeKey] ?? '' : '';
  const activeSrsInterval = activeEntry ? srs[activeKey]?.intervalDays : undefined;

  const dueSrsCount = getDueSrsEntries(srs, mastery).length;

  return (
    <>
      <AppShell
        viewMode={viewMode}
        currentPhase={currentPhase}
        customSessionTitle={customSessionTitle}
        dueSrsCount={dueSrsCount}
        starredCount={starred.length}
        speechRate={preferences.speechRate ?? 0.9}
        pinnedStudios={pinnedStudios}
        theme={(preferences.theme ?? 'obsidian') as AppTheme}
        zenMode={Boolean(preferences.zenMode)}
        onChangeTheme={(theme) => updatePreferences({ theme })}
        onToggleZenMode={() => updatePreferences({ zenMode: !preferences.zenMode })}
        onNavigateSection={handleNavigateSection}
        onOpenStudio={handleOpenStudio}
        onTogglePinStudio={handleTogglePinStudio}
        onOpenInsights={() => handleOpenLibraryTab('insights')}
        onOpenAudioSettings={() => setShowAudioModal(true)}
        onOpenBackup={() => setShowBackupModal(true)}
        onOpenGlobalSearch={() => setShowGlobalSearch(true)}
      >
        <AnimatePresence mode="wait">
          {viewMode === 'main-menu' && (
            <motion.div
              key="main-menu"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.14 }}
              className="w-full flex justify-center"
            >
              <TodayView
                mastery={mastery}
                srs={srs}
                stats={stats}
                dailyGoal={preferences.dailyGoal}
                starredCount={starred.length}
                notesCount={Object.keys(notes).length}
                customDecksCount={customDecks.length}
                pinnedStudios={pinnedStudios}
                recentDestinations={recentDestinations}
                onUpdateDailyGoal={(dailyGoal) => updatePreferences({ dailyGoal })}
                onSelectPhase={handleSelectPhase}
                onOpenStudio={handleOpenStudio}
                onOpenPracticeCategory={handleOpenPracticeCategory}
                onStudyDueSrs={handleStudyDueSrs}
                onQuizDueSrs={handleQuizDueSrs}
                onNavigateSection={handleNavigateSection}
              />
            </motion.div>
          )}

          {viewMode === 'learn-hub' && (
            <motion.div
              key="learn-hub"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.14 }}
              className="w-full flex justify-center"
            >
              <LearnView
                mastery={mastery}
                onSelectPhase={handleSelectPhase}
                onOpenStudio={handleOpenStudio}
              />
            </motion.div>
          )}

          {viewMode === 'practice-hub' && (
            <motion.div
              key={`practice-hub-${practiceMountKey}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.14 }}
              className="w-full flex justify-center"
            >
              <PracticeHubView
                initialFilter={practiceInitialFilter}
                pinnedStudios={pinnedStudios}
                recentDestinations={recentDestinations}
                customDecksCount={customDecks.length}
                onTogglePin={handleTogglePinStudio}
                onOpenStudio={handleOpenStudio}
                onOpenPrintableSheets={() => handleOpenLibraryTab('decks', 'print')}
              />
            </motion.div>
          )}

          {viewMode === 'library-hub' && (
            <motion.div
              key={`library-hub-${libraryMountKey}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.14 }}
              className="w-full flex justify-center"
            >
              <LibraryView
                initialTab={libraryInitialTab}
                initialDecksSubTab={customDecksTab}
                mastery={mastery}
                performance={performance}
                stats={stats}
                dailyGoal={preferences.dailyGoal}
                starred={starred}
                notes={notes}
                customDecks={customDecks}
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onUpdateDecks={setCustomDecks}
                onRecordActivity={handleRecordGenericActivity}
                onToggleStar={toggleStar}
                onSaveNote={handleSaveNote}
                onStudyStarred={handleStudyStarredMixed}
                onQuizStarred={handleQuizStarredMixed}
                onLoadLookAlikes={handleLoadLookAlikes}
                onDrillTroubleSpots={handleDrillTroubleSpots}
                onQuizTroubleSpots={handleQuizTroubleSpots}
                onJumpToCharacter={handleGlobalSearchCharacter}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'word-reading' && (
            <motion.div
              key="word-reading"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <WordReadingView
                autoPlayAudio={preferences.autoPlayAudio}
                showFurigana={preferences.showFurigana ?? true}
                speechRate={preferences.speechRate ?? 0.9}
                onToggleAutoPlay={() =>
                  updatePreferences({ autoPlayAudio: !preferences.autoPlayAudio })
                }
                onToggleFurigana={() =>
                  updatePreferences({ showFurigana: !(preferences.showFurigana ?? true) })
                }
                onCycleSpeechRate={cycleSpeechRate}
                onRecordWordReviewed={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'matching' && (
            <motion.div
              key="matching"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <MatchingGameView
                bestTimes={stats.matchingBestTimes ?? {}}
                onRecordBestTime={handleMatchingBestTime}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'kana-bridge' && (
            <motion.div
              key="kana-bridge"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <KanaBridgeView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'particles' && (
            <motion.div
              key="particles"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <ParticlesView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'insights' && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <InsightsView
                mastery={mastery}
                performance={performance}
                stats={stats}
                dailyGoal={preferences.dailyGoal}
                onDrillTroubleSpots={handleDrillTroubleSpots}
                onQuizTroubleSpots={handleQuizTroubleSpots}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'numbers-time' && (
            <motion.div
              key="numbers-time"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <NumbersTimeView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'conjugation' && (
            <motion.div
              key="conjugation"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <ConjugationView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'radicals' && (
            <motion.div
              key="radicals"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <RadicalsView
                mastery={mastery}
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onStudyFamily={handleStudyRadicalFamily}
                onQuizFamily={handleQuizRadicalFamily}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'dictation' && (
            <motion.div
              key="dictation"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <DictationView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'custom-decks' && (
            <motion.div
              key="custom-decks"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <CustomDecksView
                decks={customDecks}
                speechRate={preferences.speechRate ?? 0.9}
                initialTab={customDecksTab}
                onCycleSpeechRate={cycleSpeechRate}
                onUpdateDecks={setCustomDecks}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'dialogues' && (
            <motion.div
              key="dialogues"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <DialoguesView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'stroke-coach' && (
            <motion.div
              key="stroke-coach"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <StrokeCoachView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'sentence-builder' && (
            <motion.div
              key="sentence-builder"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <SentenceBuilderView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'pitch-accent' && (
            <motion.div
              key="pitch-accent"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <PitchAccentView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'speech-registers' && (
            <motion.div
              key="speech-registers"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <SpeechRegistersView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'graded-stories' && (
            <motion.div
              key="graded-stories"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <GradedStoriesView
                speechRate={preferences.speechRate ?? 0.9}
                showFurigana={preferences.showFurigana ?? true}
                completedStories={stats.completedStories ?? []}
                onToggleFurigana={() =>
                  updatePreferences({ showFurigana: !(preferences.showFurigana ?? true) })
                }
                onCycleSpeechRate={cycleSpeechRate}
                onCompleteStory={handleCompleteStory}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'typing-arcade' && (
            <motion.div
              key="typing-arcade"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <TypingArcadeView
                bestScores={stats.typingArcadeBestScores ?? {}}
                onRecordBestScore={handleRecordArcadeScore}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'phrasebook' && (
            <motion.div
              key="phrasebook"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <PhrasebookView
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'grammar-patterns' && (
            <motion.div
              key="grammar-patterns"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <GrammarPatternsView
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'writing-quiz' && (
            <motion.div
              key="writing-quiz"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <WritingQuizView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'counters-lab' && (
            <motion.div
              key="counters-lab"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <CountersLabView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'listening-lab' && (
            <motion.div
              key="listening-lab"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <ListeningLabView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'ime-typing' && (
            <motion.div
              key="ime-typing"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <ImeTypingLabView
                speechRate={preferences.speechRate ?? 0.9}
                onCycleSpeechRate={cycleSpeechRate}
                onRecordActivity={handleRecordGenericActivity}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'sub-menu' && currentPhase && (
            <motion.div
              key="sub-menu"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <SubMenu
                phase={currentPhase}
                mastery={mastery}
                starred={starred}
                shuffled={preferences.shuffle}
                onToggleShuffle={(shuffled) => updatePreferences({ shuffle: shuffled })}
                onSelectGroup={handleSelectGroup}
                onOpenQuizSetup={() => setViewMode('quiz-setup')}
                onOpenReference={() => setViewMode('reference')}
                onResetPhaseMastery={handleResetPhaseMastery}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'quiz-setup' && currentPhase && (
            <motion.div
              key="quiz-setup"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <QuizSetup
                phase={currentPhase}
                mastery={mastery}
                starred={starred}
                sprintBestScore={stats.sprintBestScore ?? 0}
                onStartQuiz={handleStartQuiz}
                onBack={handleBackToSub}
              />
            </motion.div>
          )}

          {viewMode === 'quiz' && quizEntries.length > 0 && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.16 }}
              className="flex flex-col items-center w-full max-w-xl"
            >
              <div className="w-full grid grid-cols-3 items-center mb-4">
                <div className="flex justify-start">
                  <button
                    type="button"
                    onClick={handleBackToMain}
                    className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-semibold transition-colors text-sm py-2 pr-2"
                  >
                    <LayoutGrid className="w-4 h-4 mr-1.5" />
                    <span className="hidden sm:inline">Main Menu</span>
                    <span className="sm:hidden">Home</span>
                  </button>
                </div>
                <div className="text-center">
                  <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#E2DFD8] leading-none">
                    {customSessionTitle
                      ? customSessionTitle
                      : isTroubleMode
                        ? 'Trouble Spots Quiz'
                        : isDueSrsMode
                          ? 'SRS Due Quiz'
                          : currentPhase
                            ? `${PHASE_META[currentPhase].label} Quiz`
                            : 'Starred Quiz'}
                  </h2>
                </div>
                <div className="flex justify-end">
                  {currentPhase ? (
                    <button
                      type="button"
                      onClick={handleBackToSub}
                      className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-semibold transition-colors text-sm py-2 pl-2"
                    >
                      <List className="w-4 h-4 mr-1.5" />
                      <span>Sub Menu</span>
                    </button>
                  ) : null}
                </div>
              </div>

              <Quiz
                sessionId={quizSessionId}
                entries={quizEntries}
                direction={quizDirection}
                questionCount={quizCount}
                timedSprint={quizTimedSprint}
                sprintBestScore={stats.sprintBestScore ?? 0}
                scopeLabel={quizScopeLabel}
                starred={starred}
                brushSize={preferences.brushSize}
                brushColor={preferences.brushColor}
                onToggleStar={toggleStar}
                onRecordAnswer={handleQuizAnswer}
                onSprintComplete={handleSprintComplete}
                onOpenSetup={currentPhase ? () => setViewMode('quiz-setup') : undefined}
                onExit={currentPhase ? handleBackToSub : handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'reference' && currentPhase && (
            <motion.div
              key="reference"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <CharacterGrid
                phase={currentPhase}
                mastery={mastery}
                starred={starred}
                onToggleStar={toggleStar}
                onJumpToCharacter={handleJumpFromReference}
                onBackToSub={handleBackToSub}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'session-summary' && sessionSummary && (
            <motion.div
              key="session-summary"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="w-full flex justify-center"
            >
              <SessionSummary
                summary={sessionSummary}
                streakDays={getEffectiveStreak(stats)}
                todayReviews={getEffectiveTodayReviews(stats)}
                onQuizStack={handleQuizFromSummary}
                onStudyAgain={handleStudyAgainFromSummary}
                onBack={currentPhase ? handleBackToSub : handleBackToMain}
                backLabel={currentPhase ? 'Sub Menu' : 'Main Menu'}
              />
            </motion.div>
          )}

          {viewMode === 'study' && activeEntry && (
            <motion.div
              key="study"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.16 }}
              className="flex flex-col items-center w-full max-w-lg"
            >
              {/* Study Top Header */}
              <div className="w-full grid grid-cols-3 items-center mb-3">
                <div className="flex justify-start">
                  <button
                    type="button"
                    onClick={handleBackToMain}
                    className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-semibold transition-colors text-sm py-2 pr-2"
                  >
                    <LayoutGrid className="w-4 h-4 mr-1.5" />
                    <span className="hidden sm:inline">Main Menu</span>
                    <span className="sm:hidden">Home</span>
                  </button>
                </div>

                <div className="text-center flex flex-col items-center gap-0.5">
                  <h2 className="text-sm font-extrabold text-[#E2DFD8] leading-tight">
                    {customSessionTitle
                      ? customSessionTitle
                      : isTroubleMode
                        ? 'Trouble Spots'
                        : isDueSrsMode
                          ? 'SRS Due Review'
                          : isMixedStarredMode
                            ? 'Starred Deck'
                            : currentPhase
                              ? PHASE_META[currentPhase].label
                              : ''}
                  </h2>
                  <div className="text-xs font-semibold text-[#6482FF] leading-tight truncate max-w-[165px]">
                    {customSessionTitle
                      ? 'Kanji Radical Family'
                      : isDueSrsMode || isMixedStarredMode || isTroubleMode
                        ? 'Mixed Phases'
                        : getScopeLabel(currentGroup)}
                  </div>
                  <p
                    className="text-[11px] text-[#9A948F] font-mono font-bold tabular-nums"
                    data-testid="card-counter"
                  >
                    {cardIndex + 1} / {studyDeck.length}
                  </p>
                </div>

                <div className="flex justify-end">
                  {currentPhase ? (
                    <button
                      type="button"
                      onClick={handleBackToSub}
                      className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-semibold transition-colors text-sm py-2 pl-2"
                    >
                      <List className="w-4 h-4 mr-1.5" />
                      <span>Sub Menu</span>
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Study Session Controls */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleToggleStudyShuffle}
                    aria-pressed={preferences.shuffle}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                      preferences.shuffle
                        ? 'bg-[#2B1620] border-[#FF3366]/70 text-[#FF6B91]'
                        : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                    }`}
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>{preferences.shuffle ? 'Shuffled' : 'In order'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReshuffleDeck}
                    aria-label="Reshuffle deck"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#131417] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] transition-colors whitespace-nowrap active:scale-95"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Reshuffle</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={cycleSpeechRate}
                    aria-label={`Change audio speed (currently ${(preferences.speechRate ?? 0.9).toFixed(1)}x)`}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold border transition-colors whitespace-nowrap ${
                      (preferences.speechRate ?? 0.9) === 0.7
                        ? 'bg-[#2B1620] border-[#FF3366]/70 text-[#FF6B91]'
                        : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                    }`}
                  >
                    <Gauge className="w-3.5 h-3.5" />
                    <span>{(preferences.speechRate ?? 0.9).toFixed(1)}×</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updatePreferences({ autoPlayAudio: !preferences.autoPlayAudio })
                    }
                    aria-pressed={preferences.autoPlayAudio}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                      preferences.autoPlayAudio
                        ? 'bg-[#212438] border-[#6482FF]/70 text-[#E2DFD8]'
                        : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                    }`}
                  >
                    {preferences.autoPlayAudio ? (
                      <Volume2 className="w-3.5 h-3.5 text-[#6482FF]" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" />
                    )}
                    <span>Auto-audio</span>
                  </button>
                </div>
              </div>

              <Flashcard
                item={activeEntry.item}
                phaseLabel={
                  isMixedStarredMode || isDueSrsMode || isTroubleMode
                    ? PHASE_META[activeEntry.phase].label
                    : undefined
                }
                isKanji={PHASE_META[activeEntry.phase].isKanji}
                isFirst={cardIndex === 0}
                masteryStatus={activeMastery}
                srsIntervalDays={activeSrsInterval}
                isStarred={activeStarred}
                onToggleStar={() => toggleStar(activeEntry.phase, activeEntry.item.char)}
                customNote={activeNote}
                onSaveNote={(noteText) =>
                  handleSaveNote(activeEntry.phase, activeEntry.item.char, noteText)
                }
                preferences={preferences}
                onUpdatePreferences={updatePreferences}
                onRate={handleRateCard}
                onNext={handleNext}
                onBack={handleBack}
                requeuedNotice={requeuedNotice}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </AppShell>

      <OfflineIndicator />

      {showBackupModal && (
        <BackupModal
          bundle={{
            mastery,
            starred,
            stats,
            preferences,
            srs,
            notes,
            performance,
            customDecks,
            pinnedStudios,
            recentDestinations,
          }}
          onApplyBundle={handleApplyBackup}
          onClose={() => setShowBackupModal(false)}
        />
      )}

      {showAudioModal && (
        <AudioSettingsModal
          speechRate={preferences.speechRate ?? 0.9}
          voiceURI={preferences.voiceURI ?? ''}
          autoPlayAudio={preferences.autoPlayAudio}
          onUpdateSpeechRate={(speechRate) => updatePreferences({ speechRate })}
          onUpdateVoiceURI={(voiceURI) => updatePreferences({ voiceURI })}
          onToggleAutoPlay={() =>
            updatePreferences({ autoPlayAudio: !preferences.autoPlayAudio })
          }
          onClose={() => setShowAudioModal(false)}
        />
      )}

      {showGlobalSearch && (
        <GlobalSearchModal
          customDecks={customDecks}
          onSelectCharacter={handleGlobalSearchCharacter}
          onSelectView={handleGlobalSearchView}
          onClose={() => setShowGlobalSearch(false)}
        />
      )}
    </>
  );
}
