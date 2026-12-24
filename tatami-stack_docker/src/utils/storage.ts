import {
  CustomDeck,
  MasteryMap,
  NotesMap,
  PerformanceMap,
  RecentDestination,
  SrsMap,
  StudyPreferences,
  StudyStats,
} from '../types';
import { createDefaultStats } from './studyEngine';

const MASTERY_STORAGE_KEY = 'tatami_stack_mastery_v1';
const PREFS_STORAGE_KEY = 'tatami_stack_prefs_v1';
const STARRED_STORAGE_KEY = 'tatami_stack_starred_v1';
const STATS_STORAGE_KEY = 'tatami_stack_stats_v1';
const SRS_STORAGE_KEY = 'tatami_stack_srs_v1';
const NOTES_STORAGE_KEY = 'tatami_stack_notes_v1';
const PERFORMANCE_STORAGE_KEY = 'tatami_stack_perf_v1';
const CUSTOM_DECKS_STORAGE_KEY = 'tatami_stack_custom_decks_v1';
const PINNED_STUDIOS_STORAGE_KEY = 'tatami_stack_pinned_v1';
const RECENT_DESTS_STORAGE_KEY = 'tatami_stack_recent_v1';

export const DEFAULT_PINNED_STUDIOS: string[] = [
  'dialogues',
  'sentence-builder',
  'stroke-coach',
];

export const DEFAULT_PREFERENCES: StudyPreferences = {
  shuffle: false,
  autoPlayAudio: false,
  memoryMode: false,
  showGrid: true,
  showStrokeOrder: true,
  brushSize: 'medium',
  brushColor: '#FF3366',
  dailyGoal: 15,
  speechRate: 0.9,
  voiceURI: '',
  showFurigana: true,
  theme: 'obsidian',
  zenMode: false,
};

export function loadMastery(): MasteryMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as MasteryMap;
    }
    return {};
  } catch {
    return {};
  }
}

export function saveMastery(mastery: MasteryMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(mastery));
  } catch {
    // Ignore storage errors
  }
}

export function loadPreferences(): StudyPreferences {
  if (typeof window === 'undefined') return { ...DEFAULT_PREFERENCES };
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PREFERENCES,
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(prefs: StudyPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function loadStarred(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STARRED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return Array.from(new Set(parsed.filter((v): v is string => typeof v === 'string')));
    }
    return [];
  } catch {
    return [];
  }
}

export function saveStarred(starred: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STARRED_STORAGE_KEY, JSON.stringify(starred));
  } catch {
    // Ignore storage errors
  }
}

export function loadStats(): StudyStats {
  const fallback = createDefaultStats();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        ...fallback,
        ...parsed,
        dailyHistory:
          parsed.dailyHistory && typeof parsed.dailyHistory === 'object'
            ? parsed.dailyHistory
            : {},
        sprintBestScore:
          typeof parsed.sprintBestScore === 'number' && parsed.sprintBestScore >= 0
            ? parsed.sprintBestScore
            : 0,
        matchingBestTimes:
          parsed.matchingBestTimes && typeof parsed.matchingBestTimes === 'object'
            ? parsed.matchingBestTimes
            : {},
        typingArcadeBestScores:
          parsed.typingArcadeBestScores && typeof parsed.typingArcadeBestScores === 'object'
            ? parsed.typingArcadeBestScores
            : {},
        completedStories: Array.isArray(parsed.completedStories)
          ? parsed.completedStories.filter((id: unknown): id is string => typeof id === 'string')
          : [],
      };
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function saveStats(stats: StudyStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}

export function loadSrs(): SrsMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(SRS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as SrsMap;
    }
    return {};
  } catch {
    return {};
  }
}

export function saveSrs(srs: SrsMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(srs));
  } catch {
    // Ignore storage errors
  }
}

export function loadNotes(): NotesMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as NotesMap;
    }
    return {};
  } catch {
    return {};
  }
}

export function saveNotes(notes: NotesMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage errors
  }
}

export function loadPerformance(): PerformanceMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PERFORMANCE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as PerformanceMap;
    }
    return {};
  } catch {
    return {};
  }
}

export function savePerformance(performance: PerformanceMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PERFORMANCE_STORAGE_KEY, JSON.stringify(performance));
  } catch {
    // Ignore storage errors
  }
}

export function loadCustomDecks(): CustomDeck[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_DECKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (d): d is CustomDeck =>
          Boolean(d) &&
          typeof d === 'object' &&
          typeof d.id === 'string' &&
          typeof d.name === 'string' &&
          Array.isArray(d.cards)
      );
    }
    return [];
  } catch {
    return [];
  }
}

export function saveCustomDecks(decks: CustomDeck[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_DECKS_STORAGE_KEY, JSON.stringify(decks));
  } catch {
    // Ignore storage errors
  }
}

export function loadPinnedStudios(): string[] {
  if (typeof window === 'undefined') return [...DEFAULT_PINNED_STUDIOS];
  try {
    const raw = window.localStorage.getItem(PINNED_STUDIOS_STORAGE_KEY);
    if (!raw) return [...DEFAULT_PINNED_STUDIOS];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return Array.from(
        new Set(parsed.filter((id): id is string => typeof id === 'string' && id.length > 0))
      ).slice(0, 6);
    }
    return [...DEFAULT_PINNED_STUDIOS];
  } catch {
    return [...DEFAULT_PINNED_STUDIOS];
  }
}

export function savePinnedStudios(pinned: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PINNED_STUDIOS_STORAGE_KEY, JSON.stringify(pinned));
  } catch {
    // Ignore storage errors
  }
}

export function loadRecentDestinations(): RecentDestination[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_DESTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter(
          (r): r is RecentDestination =>
            Boolean(r) &&
            typeof r === 'object' &&
            typeof r.id === 'string' &&
            typeof r.label === 'string' &&
            (r.kind === 'phase' || r.kind === 'studio') &&
            typeof r.target === 'string'
        )
        .slice(0, 4);
    }
    return [];
  } catch {
    return [];
  }
}

export function saveRecentDestinations(recent: RecentDestination[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RECENT_DESTS_STORAGE_KEY, JSON.stringify(recent));
  } catch {
    // Ignore storage errors
  }
}
