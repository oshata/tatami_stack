import {
  AppTheme,
  BrushColor,
  BrushSize,
  CustomCard,
  CustomDeck,
  MasteryMap,
  MasteryStatus,
  NotesMap,
  PerformanceMap,
  ProgressBackupV1,
  RecentDestination,
  SpeechRate,
  SrsMap,
  StudyPreferences,
  StudyStats,
} from '../types';
import { DEFAULT_PREFERENCES } from './storage';
import { createDefaultStats, getLocalDateKey } from './studyEngine';

export interface ProgressBundle {
  mastery: MasteryMap;
  starred: string[];
  stats: StudyStats;
  preferences: StudyPreferences;
  srs?: SrsMap;
  notes?: NotesMap;
  performance?: PerformanceMap;
  customDecks?: CustomDeck[];
  pinnedStudios?: string[];
  recentDestinations?: RecentDestination[];
}

const VALID_MASTERY: ReadonlySet<string> = new Set(['unseen', 'learning', 'mastered']);
const VALID_BRUSH_SIZES: ReadonlySet<string> = new Set(['fine', 'medium', 'bold']);
const VALID_BRUSH_COLORS: ReadonlySet<string> = new Set([
  '#FF3366',
  '#E2DFD8',
  '#6482FF',
  '#E6B84C',
]);
const VALID_SPEECH_RATES: ReadonlySet<number> = new Set([0.7, 0.9, 1.0]);
const VALID_THEMES: ReadonlySet<string> = new Set(['obsidian', 'washi', 'matcha', 'indigo']);

const MASTERY_RANK: Record<MasteryStatus, number> = {
  unseen: 0,
  learning: 1,
  mastered: 2,
};

export function createBackupPayload(
  bundle: ProgressBundle,
  exportedAt: string = new Date().toISOString()
): ProgressBackupV1 {
  return {
    version: 1,
    app: 'tatami-stack',
    exportedAt,
    mastery: { ...bundle.mastery },
    starred: Array.from(new Set(bundle.starred)),
    stats: {
      ...bundle.stats,
      dailyHistory: { ...(bundle.stats.dailyHistory ?? {}) },
      sprintBestScore: bundle.stats.sprintBestScore ?? 0,
      matchingBestTimes: { ...(bundle.stats.matchingBestTimes ?? {}) },
      typingArcadeBestScores: { ...(bundle.stats.typingArcadeBestScores ?? {}) },
      completedStories: Array.from(new Set(bundle.stats.completedStories ?? [])),
    },
    preferences: { ...bundle.preferences },
    srs: { ...(bundle.srs ?? {}) },
    notes: { ...(bundle.notes ?? {}) },
    performance: { ...(bundle.performance ?? {}) },
    customDecks: (bundle.customDecks ?? []).map((deck) => ({
      ...deck,
      cards: deck.cards.map((c) => ({ ...c })),
    })),
    pinnedStudios: bundle.pinnedStudios ? Array.from(new Set(bundle.pinnedStudios)) : undefined,
    recentDestinations: bundle.recentDestinations
      ? bundle.recentDestinations.map((r) => ({ ...r }))
      : undefined,
  };
}

export function parseAndValidateBackup(
  rawText: string
): { ok: true; data: ProgressBackupV1 } | { ok: false; error: string } {
  if (!rawText || !rawText.trim()) {
    return { ok: false, error: 'The selected file is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Invalid JSON file. Please choose a Tatami Stack backup file.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Unrecognized backup format.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.app !== 'tatami-stack' || obj.version !== 1) {
    return {
      ok: false,
      error: 'This file is not a valid Tatami Stack v1 backup.',
    };
  }

  if (!obj.mastery || typeof obj.mastery !== 'object' || Array.isArray(obj.mastery)) {
    return { ok: false, error: 'Backup file is missing mastery progress data.' };
  }

  const cleanMastery: MasteryMap = {};
  for (const [k, v] of Object.entries(obj.mastery as Record<string, unknown>)) {
    if (typeof k === 'string' && typeof v === 'string' && VALID_MASTERY.has(v)) {
      cleanMastery[k] = v as MasteryStatus;
    }
  }

  const cleanStarred = Array.isArray(obj.starred)
    ? Array.from(new Set(obj.starred.filter((s): s is string => typeof s === 'string')))
    : [];

  const defaultStats = createDefaultStats();
  const rawStats =
    obj.stats && typeof obj.stats === 'object' && !Array.isArray(obj.stats)
      ? (obj.stats as Record<string, unknown>)
      : {};

  const cleanDailyHistory: Record<string, number> = {};
  if (
    rawStats.dailyHistory &&
    typeof rawStats.dailyHistory === 'object' &&
    !Array.isArray(rawStats.dailyHistory)
  ) {
    for (const [dk, val] of Object.entries(rawStats.dailyHistory as Record<string, unknown>)) {
      if (typeof dk === 'string' && typeof val === 'number' && val >= 0) {
        cleanDailyHistory[dk] = Math.floor(val);
      }
    }
  }

  const cleanMatchingBestTimes: Record<string, number> = {};
  if (
    rawStats.matchingBestTimes &&
    typeof rawStats.matchingBestTimes === 'object' &&
    !Array.isArray(rawStats.matchingBestTimes)
  ) {
    for (const [mk, val] of Object.entries(
      rawStats.matchingBestTimes as Record<string, unknown>
    )) {
      if (typeof mk === 'string' && typeof val === 'number' && val > 0) {
        cleanMatchingBestTimes[mk] = Math.round(val * 10) / 10;
      }
    }
  }

  const cleanArcadeBestScores: Record<string, number> = {};
  if (
    rawStats.typingArcadeBestScores &&
    typeof rawStats.typingArcadeBestScores === 'object' &&
    !Array.isArray(rawStats.typingArcadeBestScores)
  ) {
    for (const [ak, val] of Object.entries(
      rawStats.typingArcadeBestScores as Record<string, unknown>
    )) {
      if (typeof ak === 'string' && typeof val === 'number' && val >= 0) {
        cleanArcadeBestScores[ak] = Math.floor(val);
      }
    }
  }

  const cleanCompletedStories = Array.isArray(rawStats.completedStories)
    ? Array.from(
        new Set(rawStats.completedStories.filter((s): s is string => typeof s === 'string'))
      )
    : [];

  const cleanStats: StudyStats = {
    streakDays:
      typeof rawStats.streakDays === 'number' && rawStats.streakDays >= 0
        ? Math.floor(rawStats.streakDays)
        : defaultStats.streakDays,
    lastStudyDate:
      typeof rawStats.lastStudyDate === 'string' ? rawStats.lastStudyDate : null,
    todayDate:
      typeof rawStats.todayDate === 'string' ? rawStats.todayDate : defaultStats.todayDate,
    todayReviews:
      typeof rawStats.todayReviews === 'number' && rawStats.todayReviews >= 0
        ? Math.floor(rawStats.todayReviews)
        : 0,
    totalReviews:
      typeof rawStats.totalReviews === 'number' && rawStats.totalReviews >= 0
        ? Math.floor(rawStats.totalReviews)
        : 0,
    dailyHistory: cleanDailyHistory,
    sprintBestScore:
      typeof rawStats.sprintBestScore === 'number' && rawStats.sprintBestScore >= 0
        ? Math.floor(rawStats.sprintBestScore)
        : 0,
    matchingBestTimes: cleanMatchingBestTimes,
    typingArcadeBestScores: cleanArcadeBestScores,
    completedStories: cleanCompletedStories,
  };

  const rawPrefs =
    obj.preferences && typeof obj.preferences === 'object' && !Array.isArray(obj.preferences)
      ? (obj.preferences as Record<string, unknown>)
      : {};

  const cleanPrefs: StudyPreferences = {
    shuffle:
      typeof rawPrefs.shuffle === 'boolean' ? rawPrefs.shuffle : DEFAULT_PREFERENCES.shuffle,
    autoPlayAudio:
      typeof rawPrefs.autoPlayAudio === 'boolean'
        ? rawPrefs.autoPlayAudio
        : DEFAULT_PREFERENCES.autoPlayAudio,
    memoryMode:
      typeof rawPrefs.memoryMode === 'boolean'
        ? rawPrefs.memoryMode
        : DEFAULT_PREFERENCES.memoryMode,
    showGrid:
      typeof rawPrefs.showGrid === 'boolean' ? rawPrefs.showGrid : DEFAULT_PREFERENCES.showGrid,
    showStrokeOrder:
      typeof rawPrefs.showStrokeOrder === 'boolean'
        ? rawPrefs.showStrokeOrder
        : DEFAULT_PREFERENCES.showStrokeOrder,
    brushSize:
      typeof rawPrefs.brushSize === 'string' && VALID_BRUSH_SIZES.has(rawPrefs.brushSize)
        ? (rawPrefs.brushSize as BrushSize)
        : DEFAULT_PREFERENCES.brushSize,
    brushColor:
      typeof rawPrefs.brushColor === 'string' && VALID_BRUSH_COLORS.has(rawPrefs.brushColor)
        ? (rawPrefs.brushColor as BrushColor)
        : DEFAULT_PREFERENCES.brushColor,
    dailyGoal:
      typeof rawPrefs.dailyGoal === 'number' && rawPrefs.dailyGoal >= 5 && rawPrefs.dailyGoal <= 200
        ? Math.floor(rawPrefs.dailyGoal)
        : DEFAULT_PREFERENCES.dailyGoal,
    speechRate:
      typeof rawPrefs.speechRate === 'number' && VALID_SPEECH_RATES.has(rawPrefs.speechRate)
        ? (rawPrefs.speechRate as SpeechRate)
        : DEFAULT_PREFERENCES.speechRate,
    voiceURI:
      typeof rawPrefs.voiceURI === 'string' ? rawPrefs.voiceURI : DEFAULT_PREFERENCES.voiceURI,
    showFurigana:
      typeof rawPrefs.showFurigana === 'boolean'
        ? rawPrefs.showFurigana
        : DEFAULT_PREFERENCES.showFurigana,
    theme:
      typeof rawPrefs.theme === 'string' && VALID_THEMES.has(rawPrefs.theme)
        ? (rawPrefs.theme as AppTheme)
        : DEFAULT_PREFERENCES.theme,
    zenMode:
      typeof rawPrefs.zenMode === 'boolean' ? rawPrefs.zenMode : DEFAULT_PREFERENCES.zenMode,
  };

  const cleanSrs: SrsMap = {};
  if (obj.srs && typeof obj.srs === 'object' && !Array.isArray(obj.srs)) {
    for (const [k, v] of Object.entries(obj.srs as Record<string, unknown>)) {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const entry = v as Record<string, unknown>;
        if (
          typeof entry.nextReviewDate === 'string' &&
          typeof entry.intervalDays === 'number' &&
          entry.intervalDays >= 0
        ) {
          cleanSrs[k] = {
            intervalDays: Math.floor(entry.intervalDays),
            nextReviewDate: entry.nextReviewDate,
            reviews:
              typeof entry.reviews === 'number' && entry.reviews >= 0
                ? Math.floor(entry.reviews)
                : 1,
          };
        }
      }
    }
  }

  const cleanNotes: NotesMap = {};
  if (obj.notes && typeof obj.notes === 'object' && !Array.isArray(obj.notes)) {
    for (const [k, v] of Object.entries(obj.notes as Record<string, unknown>)) {
      if (typeof k === 'string' && typeof v === 'string' && v.trim()) {
        cleanNotes[k] = v.trim().slice(0, 300);
      }
    }
  }

  const cleanPerf: PerformanceMap = {};
  if (obj.performance && typeof obj.performance === 'object' && !Array.isArray(obj.performance)) {
    for (const [k, v] of Object.entries(obj.performance as Record<string, unknown>)) {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const p = v as Record<string, unknown>;
        const correct =
          typeof p.correct === 'number' && p.correct >= 0 ? Math.floor(p.correct) : 0;
        const wrong = typeof p.wrong === 'number' && p.wrong >= 0 ? Math.floor(p.wrong) : 0;
        if (correct > 0 || wrong > 0) {
          cleanPerf[k] = {
            correct,
            wrong,
            lastMissedAt: typeof p.lastMissedAt === 'string' ? p.lastMissedAt : undefined,
          };
        }
      }
    }
  }

  const cleanCustomDecks: CustomDeck[] = [];
  if (Array.isArray(obj.customDecks)) {
    for (const rawDeck of obj.customDecks) {
      if (!rawDeck || typeof rawDeck !== 'object' || Array.isArray(rawDeck)) continue;
      const d = rawDeck as Record<string, unknown>;
      if (typeof d.id !== 'string' || typeof d.name !== 'string' || !d.name.trim()) continue;
      const cards: CustomCard[] = [];
      if (Array.isArray(d.cards)) {
        for (const rawCard of d.cards) {
          if (!rawCard || typeof rawCard !== 'object' || Array.isArray(rawCard)) continue;
          const c = rawCard as Record<string, unknown>;
          if (typeof c.front !== 'string' || !c.front.trim()) continue;
          cards.push({
            id: typeof c.id === 'string' && c.id ? c.id : `card-${cards.length + 1}`,
            front: c.front.trim().slice(0, 60),
            reading: typeof c.reading === 'string' ? c.reading.trim().slice(0, 80) : '',
            romaji: typeof c.romaji === 'string' ? c.romaji.trim().slice(0, 80) : '',
            meaning: typeof c.meaning === 'string' ? c.meaning.trim().slice(0, 120) : '',
            note: typeof c.note === 'string' && c.note.trim() ? c.note.trim().slice(0, 200) : undefined,
          });
        }
      }
      cleanCustomDecks.push({
        id: d.id,
        name: d.name.trim().slice(0, 60),
        description: typeof d.description === 'string' ? d.description.trim().slice(0, 160) : '',
        createdAt: typeof d.createdAt === 'string' ? d.createdAt : new Date().toISOString(),
        cards,
      });
    }
  }

  const cleanPinnedStudios = Array.isArray(obj.pinnedStudios)
    ? Array.from(
        new Set(
          obj.pinnedStudios.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        )
      ).slice(0, 6)
    : undefined;

  const cleanRecent: RecentDestination[] | undefined = Array.isArray(obj.recentDestinations)
    ? obj.recentDestinations
        .filter(
          (r): r is RecentDestination =>
            Boolean(r) &&
            typeof r === 'object' &&
            typeof (r as Record<string, unknown>).id === 'string' &&
            typeof (r as Record<string, unknown>).label === 'string' &&
            ((r as Record<string, unknown>).kind === 'phase' ||
              (r as Record<string, unknown>).kind === 'studio') &&
            typeof (r as Record<string, unknown>).target === 'string'
        )
        .slice(0, 4)
        .map((r) => ({
          id: r.id,
          label: r.label,
          kind: r.kind,
          target: r.target,
          visitedAt: typeof r.visitedAt === 'string' ? r.visitedAt : new Date().toISOString(),
        }))
    : undefined;

  return {
    ok: true,
    data: {
      version: 1,
      app: 'tatami-stack',
      exportedAt:
        typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      mastery: cleanMastery,
      starred: cleanStarred,
      stats: cleanStats,
      preferences: cleanPrefs,
      srs: cleanSrs,
      notes: cleanNotes,
      performance: cleanPerf,
      customDecks: cleanCustomDecks,
      pinnedStudios: cleanPinnedStudios,
      recentDestinations: cleanRecent,
    },
  };
}

export function mergeBackupData(
  current: ProgressBundle,
  incoming: ProgressBackupV1,
  mode: 'merge' | 'replace'
): ProgressBundle {
  if (mode === 'replace') {
    return {
      mastery: { ...incoming.mastery },
      starred: [...incoming.starred],
      stats: {
        ...incoming.stats,
        dailyHistory: { ...(incoming.stats.dailyHistory ?? {}) },
        matchingBestTimes: { ...(incoming.stats.matchingBestTimes ?? {}) },
        typingArcadeBestScores: { ...(incoming.stats.typingArcadeBestScores ?? {}) },
        completedStories: Array.from(new Set(incoming.stats.completedStories ?? [])),
      },
      preferences: { ...incoming.preferences },
      srs: { ...(incoming.srs ?? {}) },
      notes: { ...(incoming.notes ?? {}) },
      performance: { ...(incoming.performance ?? {}) },
      customDecks: (incoming.customDecks ?? []).map((d) => ({
        ...d,
        cards: d.cards.map((c) => ({ ...c })),
      })),
      pinnedStudios: incoming.pinnedStudios ? [...incoming.pinnedStudios] : current.pinnedStudios,
      recentDestinations: incoming.recentDestinations
        ? incoming.recentDestinations.map((r) => ({ ...r }))
        : current.recentDestinations,
    };
  }

  const mergedMastery: MasteryMap = { ...current.mastery };
  for (const key of Object.keys(incoming.mastery)) {
    const status = incoming.mastery[key];
    const existing = mergedMastery[key] ?? 'unseen';
    if (MASTERY_RANK[status] >= MASTERY_RANK[existing]) {
      mergedMastery[key] = status;
    }
  }

  const mergedStarred = Array.from(new Set([...current.starred, ...incoming.starred]));

  const latestDate =
    !current.stats.lastStudyDate
      ? incoming.stats.lastStudyDate
      : !incoming.stats.lastStudyDate
        ? current.stats.lastStudyDate
        : current.stats.lastStudyDate >= incoming.stats.lastStudyDate
          ? current.stats.lastStudyDate
          : incoming.stats.lastStudyDate;

  const mergedHistory: Record<string, number> = { ...(current.stats.dailyHistory ?? {}) };
  const incomingHistory = incoming.stats.dailyHistory ?? {};
  for (const dk of Object.keys(incomingHistory)) {
    mergedHistory[dk] = Math.max(mergedHistory[dk] ?? 0, incomingHistory[dk] ?? 0);
  }

  const mergedBestTimes: Record<string, number> = { ...(current.stats.matchingBestTimes ?? {}) };
  const incomingBestTimes = incoming.stats.matchingBestTimes ?? {};
  for (const mk of Object.keys(incomingBestTimes)) {
    const curVal = mergedBestTimes[mk];
    const incVal = incomingBestTimes[mk];
    if (typeof incVal === 'number' && incVal > 0) {
      mergedBestTimes[mk] = curVal ? Math.min(curVal, incVal) : incVal;
    }
  }

  const mergedArcadeBest: Record<string, number> = {
    ...(current.stats.typingArcadeBestScores ?? {}),
  };
  const incomingArcadeBest = incoming.stats.typingArcadeBestScores ?? {};
  for (const ak of Object.keys(incomingArcadeBest)) {
    const incVal = incomingArcadeBest[ak];
    if (typeof incVal === 'number' && incVal >= 0) {
      mergedArcadeBest[ak] = Math.max(mergedArcadeBest[ak] ?? 0, Math.floor(incVal));
    }
  }

  const mergedCompletedStories = Array.from(
    new Set([
      ...(current.stats.completedStories ?? []),
      ...(incoming.stats.completedStories ?? []),
    ])
  );

  const mergedStats: StudyStats = {
    streakDays: Math.max(current.stats.streakDays, incoming.stats.streakDays),
    lastStudyDate: latestDate,
    todayDate:
      current.stats.todayDate >= incoming.stats.todayDate
        ? current.stats.todayDate
        : incoming.stats.todayDate,
    todayReviews: Math.max(current.stats.todayReviews, incoming.stats.todayReviews),
    totalReviews: Math.max(current.stats.totalReviews, incoming.stats.totalReviews),
    dailyHistory: mergedHistory,
    sprintBestScore: Math.max(
      current.stats.sprintBestScore ?? 0,
      incoming.stats.sprintBestScore ?? 0
    ),
    matchingBestTimes: mergedBestTimes,
    typingArcadeBestScores: mergedArcadeBest,
    completedStories: mergedCompletedStories,
  };

  const mergedSrs: SrsMap = { ...(current.srs ?? {}) };
  const incomingSrs = incoming.srs ?? {};
  for (const key of Object.keys(incomingSrs)) {
    const inc = incomingSrs[key];
    const cur = mergedSrs[key];
    if (!cur || inc.reviews > cur.reviews || inc.intervalDays > cur.intervalDays) {
      mergedSrs[key] = { ...inc };
    }
  }

  const mergedNotes: NotesMap = { ...(incoming.notes ?? {}), ...(current.notes ?? {}) };

  const mergedPerf: PerformanceMap = { ...(current.performance ?? {}) };
  const incomingPerf = incoming.performance ?? {};
  for (const key of Object.keys(incomingPerf)) {
    const inc = incomingPerf[key];
    const cur = mergedPerf[key];
    if (!cur) {
      mergedPerf[key] = { ...inc };
    } else {
      mergedPerf[key] = {
        correct: Math.max(cur.correct, inc.correct),
        wrong: Math.max(cur.wrong, inc.wrong),
        lastMissedAt: cur.lastMissedAt || inc.lastMissedAt,
      };
    }
  }

  const deckMap = new Map<string, CustomDeck>();
  for (const d of current.customDecks ?? []) {
    deckMap.set(d.id, { ...d, cards: d.cards.map((c) => ({ ...c })) });
  }
  for (const inc of incoming.customDecks ?? []) {
    const existing = deckMap.get(inc.id);
    if (!existing) {
      deckMap.set(inc.id, { ...inc, cards: inc.cards.map((c) => ({ ...c })) });
    } else {
      const seenFronts = new Set(existing.cards.map((c) => c.front));
      const mergedCards = [...existing.cards];
      for (const c of inc.cards) {
        if (!seenFronts.has(c.front)) {
          mergedCards.push({ ...c });
          seenFronts.add(c.front);
        }
      }
      deckMap.set(inc.id, { ...existing, cards: mergedCards });
    }
  }

  const mergedPinned =
    current.pinnedStudios || incoming.pinnedStudios
      ? Array.from(
          new Set([...(current.pinnedStudios ?? []), ...(incoming.pinnedStudios ?? [])])
        ).slice(0, 6)
      : undefined;

  const mergedRecent =
    current.recentDestinations || incoming.recentDestinations
      ? Array.from(
          new Map(
            [...(current.recentDestinations ?? []), ...(incoming.recentDestinations ?? [])]
              .sort((a, b) => (b.visitedAt || '').localeCompare(a.visitedAt || ''))
              .map((r) => [r.id, r])
          ).values()
        ).slice(0, 4)
      : undefined;

  return {
    mastery: mergedMastery,
    starred: mergedStarred,
    stats: mergedStats,
    preferences: { ...current.preferences },
    srs: mergedSrs,
    notes: mergedNotes,
    performance: mergedPerf,
    customDecks: Array.from(deckMap.values()),
    pinnedStudios: mergedPinned,
    recentDestinations: mergedRecent,
  };
}

export function downloadBackupFile(bundle: ProgressBundle): string {
  const payload = createBackupPayload(bundle);
  const filename = `tatami-stack-backup-${getLocalDateKey()}.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  return filename;
}
