import { MasteryMap, Phase, RecentDestination, SrsMap, StudyStats } from '../types';
import { computeMasteryStats, getEffectiveTodayReviews, PHASE_META } from './studyEngine';
import { getDueSrsEntries } from './srs';

export type NavSection = 'today' | 'learn' | 'practice' | 'library';

export type StudioCategory = 'speaking' | 'grammar' | 'writing';

export type StudioDifficulty = 'foundations' | 'building' | 'fluency';

export interface StudioMeta {
  id: string;
  view: string;
  title: string;
  shortTitle: string;
  category: StudioCategory;
  difficulty: StudioDifficulty;
  description: string;
  cta: string;
  accent: 'pink' | 'blue' | 'green' | 'amber';
}

export const STUDIO_DIFFICULTY_GROUPS: Array<{
  id: StudioDifficulty;
  label: string;
  badge: string;
  accentClass: string;
}> = [
  {
    id: 'foundations',
    label: 'Foundations',
    badge: 'Beginner',
    accentClass: 'text-[#2CE09B]',
  },
  {
    id: 'building',
    label: 'Core Skills',
    badge: 'N5 Building',
    accentClass: 'text-[#6482FF]',
  },
  {
    id: 'fluency',
    label: 'Real-World Fluency',
    badge: 'Applied',
    accentClass: 'text-[#FF6B91]',
  },
];

export const STUDIO_CATALOG: StudioMeta[] = [
  {
    id: 'graded-stories',
    view: 'graded-stories',
    title: 'Graded Short Stories',
    shortTitle: 'Short Stories',
    category: 'speaking',
    difficulty: 'fluency',
    description: 'Read 6 beginner Japanese mini-stories with tap-any-word glossary, furigana & audio.',
    cta: 'Read Stories (6)',
    accent: 'green',
  },
  {
    id: 'phrasebook',
    view: 'phrasebook',
    title: 'Survival Phrasebook & Shadowing',
    shortTitle: 'Phrasebook',
    category: 'speaking',
    difficulty: 'fluency',
    description: '30 Japan travel phrases with full-screen Show-to-Staff cards & audio shadowing loop.',
    cta: 'Open Phrasebook',
    accent: 'pink',
  },
  {
    id: 'dialogues',
    view: 'dialogues',
    title: 'Travel Dialogues',
    shortTitle: 'Travel Dialogues',
    category: 'speaking',
    difficulty: 'fluency',
    description: 'Interactive conversations across 7 scenes: Konbini, Café, Train, Restaurant, Directions, Hotel & Shopping.',
    cta: 'Start Roleplay (7)',
    accent: 'pink',
  },
  {
    id: 'word-reading',
    view: 'word-reading',
    title: 'Real Word & Sentence Reading',
    shortTitle: 'Word Reading',
    category: 'speaking',
    difficulty: 'building',
    description: 'Practice 72 everyday words, Kanji compounds & sentences with toggleable furigana.',
    cta: 'Practice Reading',
    accent: 'blue',
  },
  {
    id: 'pitch-accent',
    view: 'pitch-accent',
    title: 'Pitch Accent & Ear Trainer',
    shortTitle: 'Pitch Accent',
    category: 'speaking',
    difficulty: 'building',
    description: 'Visual high/low pitch contours (はし, あめ), long vowels & small っ ear quiz.',
    cta: 'Train Your Ear',
    accent: 'green',
  },
  {
    id: 'speech-registers',
    view: 'speech-registers',
    title: 'Polite vs. Casual Speech Lab',
    shortTitle: 'Polite vs. Casual',
    category: 'speaking',
    difficulty: 'fluency',
    description: 'Compare Casual, Polite (です/ます) & Formal shop Japanese side-by-side + drill.',
    cta: 'Compare Registers',
    accent: 'amber',
  },
  {
    id: 'listening-lab',
    view: 'listening-lab',
    title: 'Listening & Audio Shadowing Lab',
    shortTitle: 'Listening Lab',
    category: 'speaking',
    difficulty: 'fluency',
    description: '6 real-life spoken Japanese clips with hidden-first transcripts, shadow repeat & comprehension quiz.',
    cta: 'Listen & Shadow (6)',
    accent: 'blue',
  },
  {
    id: 'dictation',
    view: 'dictation',
    title: 'Listening Dictation',
    shortTitle: 'Dictation & IME',
    category: 'speaking',
    difficulty: 'foundations',
    description: 'Hear Japanese words and type them using a live Romaji-to-Kana IME or tile bank.',
    cta: 'Practice Typing',
    accent: 'amber',
  },
  {
    id: 'grammar-patterns',
    view: 'grammar-patterns',
    title: 'N5 Grammar Patterns',
    shortTitle: 'Grammar Patterns',
    category: 'grammar',
    difficulty: 'building',
    description: '16 essential patterns (〜たい, 〜てください, 〜ている, 〜から) with formulas & quiz.',
    cta: 'Study Patterns (16)',
    accent: 'blue',
  },
  {
    id: 'typing-arcade',
    view: 'typing-arcade',
    title: 'Kana & Word Typing Arcade',
    shortTitle: 'Typing Arcade',
    category: 'grammar',
    difficulty: 'foundations',
    description: 'Fast falling-card romaji speed game for Hiragana, Katakana & N5 words with combos.',
    cta: 'Play Arcade',
    accent: 'amber',
  },
  {
    id: 'sentence-builder',
    view: 'sentence-builder',
    title: 'Sentence Builder',
    shortTitle: 'Sentence Builder',
    category: 'grammar',
    difficulty: 'building',
    description: 'Assemble 20 real Japanese sentences from scrambled word & particle tiles.',
    cta: 'Build Sentences',
    accent: 'pink',
  },
  {
    id: 'conjugation',
    view: 'conjugation',
    title: 'Conjugation Lab',
    shortTitle: 'Conjugation Lab',
    category: 'grammar',
    difficulty: 'building',
    description: 'Polite, negative, past & て-form rules and drills for 25 N5 verbs & adjectives.',
    cta: 'Explore & Drill',
    accent: 'pink',
  },
  {
    id: 'particles',
    view: 'particles',
    title: 'Particles & Phrases',
    shortTitle: 'Particles',
    category: 'grammar',
    difficulty: 'building',
    description: 'Master は, が, を, に, で, へ & fill-in-the-blank sentence drills.',
    cta: 'Study & Quiz (16)',
    accent: 'amber',
  },
  {
    id: 'numbers-time',
    view: 'numbers-time',
    title: 'Numbers, Time & Counters',
    shortTitle: 'Numbers & Time',
    category: 'grammar',
    difficulty: 'foundations',
    description: 'Interactive 0–99,999 builder, live clock readings, days & 6 essential counters.',
    cta: 'Open Studio',
    accent: 'green',
  },
  {
    id: 'counters-lab',
    view: 'counters-lab',
    title: 'Japanese Counters Lab',
    shortTitle: 'Counters Lab',
    category: 'grammar',
    difficulty: 'building',
    description: '8 everyday counters (〜つ, 〜人, 〜本, 〜枚, 〜匹, 〜杯) with sound-change charts & café drill.',
    cta: 'Master Counters (8)',
    accent: 'green',
  },
  {
    id: 'ime-typing',
    view: 'ime-typing',
    title: 'Japanese IME & Sentence Typing Lab',
    shortTitle: 'IME Typing Lab',
    category: 'grammar',
    difficulty: 'building',
    description: 'Practice real Japanese keyboard rules (っ, nn, ゃゅょ, ー, phrases) with live kana conversion & KPM.',
    cta: 'Train IME Typing',
    accent: 'amber',
  },
  {
    id: 'matching',
    view: 'matching',
    title: 'Matching Pairs',
    shortTitle: 'Matching Pairs',
    category: 'grammar',
    difficulty: 'foundations',
    description: 'Fast 4×3 & 4×4 speed board for Kana, Bridge pairs & Kanji meanings.',
    cta: 'Play Speed Board',
    accent: 'pink',
  },
  {
    id: 'writing-quiz',
    view: 'writing-quiz',
    title: 'Draw-from-Memory Writing Quiz',
    shortTitle: 'Writing Quiz',
    category: 'writing',
    difficulty: 'foundations',
    description: 'Write Kana & N5 Kanji on a blank square from memory with live stroke-order grading & hints.',
    cta: 'Start Writing Quiz',
    accent: 'pink',
  },
  {
    id: 'stroke-coach',
    view: 'stroke-coach',
    title: 'Stroke-Order Coach',
    shortTitle: 'Stroke Coach',
    category: 'writing',
    difficulty: 'foundations',
    description: 'Watch step-by-step animated strokes and trace each stroke with live feedback.',
    cta: 'Animate & Trace',
    accent: 'pink',
  },
  {
    id: 'radicals',
    view: 'radicals',
    title: 'Kanji Radicals',
    shortTitle: 'Kanji Radicals',
    category: 'writing',
    difficulty: 'foundations',
    description: 'Browse 12 radical families (日, 亻, 木, 氵) and drill them together.',
    cta: 'Browse Radicals',
    accent: 'blue',
  },
  {
    id: 'kana-bridge',
    view: 'kana-bridge',
    title: 'Kana Bridge',
    shortTitle: 'Kana Bridge',
    category: 'writing',
    difficulty: 'foundations',
    description: 'Pair Hiragana ↔ Katakana side-by-side (し/シ, つ/ツ) with recall quiz.',
    cta: 'Train Kana Pairs',
    accent: 'blue',
  },
  {
    id: 'custom-decks',
    view: 'custom-decks',
    title: 'Custom Decks & Printable Sheets',
    shortTitle: 'Custom & Print',
    category: 'writing',
    difficulty: 'fluency',
    description: 'Build personal flashcard stacks and print clean pen-and-paper tracing sheets.',
    cta: 'Open Decks & Print',
    accent: 'blue',
  },
];

export interface SwitcherGroupSection {
  id: 'pinned' | StudioDifficulty;
  label: string;
  badge?: string;
  accentClass: string;
  items: StudioMeta[];
}

export function getGroupedSwitcherStudios(pinnedIds: string[]): SwitcherGroupSection[] {
  const pinnedSet = new Set(pinnedIds);
  const pinnedItems = pinnedIds
    .map((id) => STUDIO_CATALOG.find((s) => s.id === id))
    .filter((s): s is StudioMeta => Boolean(s));

  const sections: SwitcherGroupSection[] = [];
  if (pinnedItems.length > 0) {
    sections.push({
      id: 'pinned',
      label: 'Pinned',
      badge: `${pinnedItems.length}`,
      accentClass: 'text-[#E6B84C]',
      items: pinnedItems,
    });
  }

  for (const group of STUDIO_DIFFICULTY_GROUPS) {
    const items = STUDIO_CATALOG.filter(
      (s) => s.difficulty === group.id && !pinnedSet.has(s.id)
    );
    if (items.length > 0) {
      sections.push({
        id: group.id,
        label: group.label,
        badge: group.badge,
        accentClass: group.accentClass,
        items,
      });
    }
  }

  return sections;
}

export interface LearningPathStage {
  stageNumber: number;
  id: string;
  title: string;
  subtitle: string;
  phase: Phase;
  pairedStudioIds: [string, string];
}

export const LEARNING_PATH_STAGES: LearningPathStage[] = [
  {
    stageNumber: 1,
    id: 'stage-1',
    title: 'Hiragana & Core Sounds',
    subtitle: 'Build your reading foundation and crisp stroke habits.',
    phase: 'hiragana',
    pairedStudioIds: ['stroke-coach', 'dictation'],
  },
  {
    stageNumber: 2,
    id: 'stage-2',
    title: 'Katakana & Sound Mastery',
    subtitle: 'Decode loanwords, pair both scripts, and sharpen your ear.',
    phase: 'katakana',
    pairedStudioIds: ['kana-bridge', 'pitch-accent'],
  },
  {
    stageNumber: 3,
    id: 'stage-3',
    title: 'First Kanji, Numbers & Radicals',
    subtitle: 'Read numbers, clock times, and recognize Kanji building blocks.',
    phase: 'kanji1',
    pairedStudioIds: ['numbers-time', 'radicals'],
  },
  {
    stageNumber: 4,
    id: 'stage-4',
    title: 'Particles & Sentence Order',
    subtitle: 'Connect words naturally with は, が, を, に, で and SOV order.',
    phase: 'kanji2',
    pairedStudioIds: ['particles', 'sentence-builder'],
  },
  {
    stageNumber: 5,
    id: 'stage-5',
    title: 'Verbs, Adjectives & Reading',
    subtitle: 'Conjugate polite/past/て-forms and read real sentences.',
    phase: 'kanji3',
    pairedStudioIds: ['conjugation', 'word-reading'],
  },
  {
    stageNumber: 6,
    id: 'stage-6',
    title: 'Real-World Travel Fluency',
    subtitle: 'Navigate shops, trains, restaurants, and polite vs. casual speech.',
    phase: 'kanji4',
    pairedStudioIds: ['dialogues', 'speech-registers'],
  },
];

export interface StageProgress extends LearningPathStage {
  mastered: number;
  total: number;
  percent: number;
  status: 'completed' | 'active' | 'upcoming';
}

export function computeLearningPathProgress(mastery: MasteryMap): {
  stages: StageProgress[];
  activeStage: StageProgress;
} {
  let foundActive = false;
  const stages: StageProgress[] = LEARNING_PATH_STAGES.map((stage) => {
    const meta = PHASE_META[stage.phase];
    const stats = computeMasteryStats(stage.phase, meta.data, mastery);
    let status: 'completed' | 'active' | 'upcoming';
    if (stats.percentMastered >= 85) {
      status = 'completed';
    } else if (!foundActive) {
      status = 'active';
      foundActive = true;
    } else {
      status = 'upcoming';
    }
    return {
      ...stage,
      mastered: stats.mastered,
      total: stats.total,
      percent: stats.percentMastered,
      status,
    };
  });

  const activeStage = stages.find((s) => s.status === 'active') ?? stages[stages.length - 1];
  return { stages, activeStage };
}

export interface TodayRoutineStep {
  id: string;
  stepNumber: number;
  title: string;
  subtitle: string;
  done: boolean;
  ctaLabel: string;
  action:
    | { type: 'srs' }
    | { type: 'phase'; phase: Phase }
    | { type: 'studio'; studioId: string };
}

export interface TodayPlan {
  heroTitle: string;
  heroSubtitle: string;
  heroKicker: string;
  heroCta: string;
  heroAction:
    | { type: 'srs' }
    | { type: 'phase'; phase: Phase }
    | { type: 'studio'; studioId: string };
  dueCount: number;
  todayReviews: number;
  routineSteps: TodayRoutineStep[];
}

export function computeTodayPlan(params: {
  mastery: MasteryMap;
  srs: SrsMap;
  stats: StudyStats;
  dailyGoal: number;
  recentDestinations: RecentDestination[];
}): TodayPlan {
  const { mastery, srs, stats, dailyGoal, recentDestinations } = params;
  const dueEntries = getDueSrsEntries(srs, mastery);
  const dueCount = dueEntries.length;
  const todayReviews = getEffectiveTodayReviews(stats);
  const { activeStage } = computeLearningPathProgress(mastery);
  const activePhaseMeta = PHASE_META[activeStage.phase];
  const latest = recentDestinations[0];

  let heroKicker: string;
  let heroTitle: string;
  let heroSubtitle: string;
  let heroCta: string;
  let heroAction: TodayPlan['heroAction'];

  if (dueCount >= 5) {
    heroKicker = 'Spaced Repetition Ready';
    heroTitle = `Refresh ${dueCount} Due Cards`;
    heroSubtitle = 'Reviewing cards right before they fade locks them into long-term memory fastest.';
    heroCta = `Start SRS Review (${dueCount})`;
    heroAction = { type: 'srs' };
  } else if (latest) {
    heroKicker = 'Continue Where You Left Off';
    heroTitle = latest.label;
    heroSubtitle =
      latest.kind === 'phase'
        ? `Pick up your ${latest.label} stack or run a quick quiz.`
        : `Jump right back into ${latest.label} for a focused practice session.`;
    heroCta = `Resume ${latest.label}`;
    heroAction =
      latest.kind === 'phase'
        ? { type: 'phase', phase: latest.target as Phase }
        : { type: 'studio', studioId: latest.target };
  } else {
    heroKicker = `Stage ${activeStage.stageNumber} · Recommended Next`;
    heroTitle = `Start ${activePhaseMeta.label}`;
    heroSubtitle = `${activeStage.subtitle} (${activeStage.mastered} of ${activeStage.total} mastered)`;
    heroCta = `Open ${activePhaseMeta.label}`;
    heroAction = { type: 'phase', phase: activeStage.phase };
  }

  const featuredStudioId = activeStage.pairedStudioIds[0];
  const featuredStudio =
    STUDIO_CATALOG.find((s) => s.id === featuredStudioId) ?? STUDIO_CATALOG[0];

  const routineSteps: TodayRoutineStep[] = [
    {
      id: 'step-srs',
      stepNumber: 1,
      title: dueCount > 0 ? `Review ${dueCount} due SRS cards` : 'Spaced repetition clear',
      subtitle:
        dueCount > 0
          ? 'Keep your memory sharp before adding new characters.'
          : 'All scheduled reviews are caught up for today.',
      done: dueCount === 0 && Object.keys(srs).length > 0,
      ctaLabel: dueCount > 0 ? 'Review Due' : 'Browse Learn',
      action: dueCount > 0 ? { type: 'srs' } : { type: 'phase', phase: activeStage.phase },
    },
    {
      id: 'step-learn',
      stepNumber: 2,
      title: `Practice ${activePhaseMeta.label} (Stage ${activeStage.stageNumber})`,
      subtitle: `${activeStage.mastered}/${activeStage.total} mastered · Aim for ${dailyGoal} cards today.`,
      done: todayReviews >= Math.ceil(dailyGoal / 2),
      ctaLabel: `Open ${activePhaseMeta.label}`,
      action: { type: 'phase', phase: activeStage.phase },
    },
    {
      id: 'step-studio',
      stepNumber: 3,
      title: `Quick drill: ${featuredStudio.shortTitle}`,
      subtitle: featuredStudio.description,
      done: todayReviews >= dailyGoal,
      ctaLabel: 'Launch Studio',
      action: { type: 'studio', studioId: featuredStudio.id },
    },
  ];

  return {
    heroKicker,
    heroTitle,
    heroSubtitle,
    heroCta,
    heroAction,
    dueCount,
    todayReviews,
    routineSteps,
  };
}

export function togglePinnedStudio(pinned: string[], studioId: string): string[] {
  if (pinned.includes(studioId)) {
    return pinned.filter((id) => id !== studioId);
  }
  return [studioId, ...pinned].slice(0, 6);
}

export function recordRecentDestination(
  recent: RecentDestination[],
  entry: Omit<RecentDestination, 'visitedAt'>,
  visitedAt: string = new Date().toISOString()
): RecentDestination[] {
  const filtered = recent.filter((r) => r.id !== entry.id);
  return [{ ...entry, visitedAt }, ...filtered].slice(0, 4);
}

export function getStudioById(id: string): StudioMeta | undefined {
  return STUDIO_CATALOG.find((s) => s.id === id);
}

export function getActiveNavSectionForView(viewMode: string): NavSection {
  if (viewMode === 'main-menu') return 'today';
  if (
    viewMode === 'learn-hub' ||
    viewMode === 'sub-menu' ||
    viewMode === 'study' ||
    viewMode === 'session-summary' ||
    viewMode === 'quiz-setup' ||
    viewMode === 'quiz' ||
    viewMode === 'reference'
  ) {
    return 'learn';
  }
  if (viewMode === 'library-hub' || viewMode === 'insights' || viewMode === 'custom-decks') {
    return 'library';
  }
  return 'practice';
}

export function getBreadcrumbForView(
  viewMode: string,
  currentPhase: Phase | null,
  customSessionTitle?: string | null
): { section: string; detail?: string } {
  switch (viewMode) {
    case 'main-menu':
      return { section: 'Today' };
    case 'learn-hub':
      return { section: 'Learn', detail: 'Kana, Kanji & Path' };
    case 'practice-hub':
      return { section: 'Practice', detail: 'All Studios' };
    case 'library-hub':
      return { section: 'Library', detail: 'My Collections' };
    case 'sub-menu':
      return {
        section: 'Learn',
        detail: currentPhase ? PHASE_META[currentPhase].label : 'Level',
      };
    case 'study':
      return {
        section: 'Learn',
        detail:
          customSessionTitle ||
          (currentPhase ? `${PHASE_META[currentPhase].label} Study` : 'Flashcard Session'),
      };
    case 'quiz-setup':
    case 'quiz':
      return {
        section: 'Learn',
        detail:
          customSessionTitle ||
          (currentPhase ? `${PHASE_META[currentPhase].label} Quiz` : 'Quiz'),
      };
    case 'reference':
      return {
        section: 'Learn',
        detail: currentPhase ? `${PHASE_META[currentPhase].label} Chart` : 'Reference',
      };
    case 'session-summary':
      return { section: 'Learn', detail: 'Session Summary' };
    case 'insights':
      return { section: 'Library', detail: 'Insights & Heatmap' };
    default: {
      const studio = STUDIO_CATALOG.find((s) => s.view === viewMode);
      if (studio) {
        return {
          section: studio.view === 'custom-decks' ? 'Library' : 'Practice',
          detail: studio.shortTitle,
        };
      }
      return { section: 'Tatami Stack' };
    }
  }
}
