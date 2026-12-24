import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLearningPathProgress,
  computeTodayPlan,
  getActiveNavSectionForView,
  getBreadcrumbForView,
  LEARNING_PATH_STAGES,
  recordRecentDestination,
  STUDIO_CATALOG,
  togglePinnedStudio,
} from './navigation';
import {
  createBackupPayload,
  mergeBackupData,
  parseAndValidateBackup,
  ProgressBundle,
} from './backup';
import { PHASE_META } from './studyEngine';
import { MasteryMap, SrsMap, StudyStats } from '../types';

const emptyStats: StudyStats = {
  totalReviews: 0,
  streakDays: 0,
  lastStudyDate: null,
  todayDate: '',
  todayReviews: 0,
  dailyHistory: {},
};

const defaultBundle: ProgressBundle = {
  mastery: {},
  starred: [],
  stats: emptyStats,
  preferences: {
    shuffle: false,
    autoPlayAudio: false,
    memoryMode: false,
    showGrid: true,
    showStrokeOrder: true,
    brushSize: 'medium',
    brushColor: '#E2DFD8',
    dailyGoal: 15,
    speechRate: 0.9,
    voiceURI: '',
    showFurigana: true,
  },
  srs: {},
  notes: {},
  performance: {},
  customDecks: [],
  pinnedStudios: ['dialogues', 'sentence-builder'],
  recentDestinations: [
    {
      id: 'studio:dialogues',
      label: 'Travel Dialogues',
      kind: 'studio',
      target: 'dialogues',
      visitedAt: '2026-12-20T10:00:00.000Z',
    },
  ],
};

test('STUDIO_CATALOG contains all 22 studios with unique IDs and paired roadmap IDs exist', () => {
  assert.equal(STUDIO_CATALOG.length, 22);
  const ids = new Set(STUDIO_CATALOG.map((s) => s.id));
  assert.equal(ids.size, 22);

  assert.equal(LEARNING_PATH_STAGES.length, 6);
  for (const stage of LEARNING_PATH_STAGES) {
    for (const studioId of stage.pairedStudioIds) {
      assert.ok(ids.has(studioId), `Paired studio ${studioId} should exist in STUDIO_CATALOG`);
    }
  }
});

test('computeLearningPathProgress marks Stage 1 active initially and advances once Stage 1 >= 85% mastered', () => {
  const initial = computeLearningPathProgress({});
  assert.equal(initial.activeStage.stageNumber, 1);
  assert.equal(initial.stages[0].status, 'active');
  assert.equal(initial.stages[1].status, 'upcoming');

  const masteredHiragana: MasteryMap = {};
  for (const item of PHASE_META.hiragana.data) {
    masteredHiragana[`hiragana:${item.char}`] = 'mastered';
  }
  const advanced = computeLearningPathProgress(masteredHiragana);
  assert.equal(advanced.stages[0].status, 'completed');
  assert.equal(advanced.activeStage.stageNumber, 2);
  assert.equal(advanced.stages[1].status, 'active');
});

test('computeTodayPlan prioritizes due SRS >= 5, then recent destination, then active learning stage', () => {
  const freshPlan = computeTodayPlan({
    mastery: {},
    srs: {},
    stats: emptyStats,
    dailyGoal: 15,
    recentDestinations: [],
  });
  assert.equal(freshPlan.heroAction.type, 'phase');
  assert.equal(freshPlan.routineSteps.length, 3);

  const resumePlan = computeTodayPlan({
    mastery: {},
    srs: {},
    stats: emptyStats,
    dailyGoal: 15,
    recentDestinations: [
      {
        id: 'studio:stroke-coach',
        label: 'Stroke Coach',
        kind: 'studio',
        target: 'stroke-coach',
        visitedAt: '2026-12-20T12:00:00.000Z',
      },
    ],
  });
  assert.equal(resumePlan.heroAction.type, 'studio');
  if (resumePlan.heroAction.type === 'studio') {
    assert.equal(resumePlan.heroAction.studioId, 'stroke-coach');
  }

  const dueSrs: SrsMap = {};
  const mastery: MasteryMap = {};
  for (const item of PHASE_META.hiragana.data.slice(0, 6)) {
    const key = `hiragana:${item.char}`;
    mastery[key] = 'learning';
    dueSrs[key] = {
      intervalDays: 1,
      reviews: 1,
      nextReviewDate: '2020-01-01',
    };
  }
  const srsPlan = computeTodayPlan({
    mastery,
    srs: dueSrs,
    stats: emptyStats,
    dailyGoal: 15,
    recentDestinations: [],
  });
  assert.equal(srsPlan.heroAction.type, 'srs');
  assert.ok(srsPlan.dueCount >= 5);
});

test('togglePinnedStudio toggles membership and enforces max 6 pins', () => {
  let pins = ['a', 'b', 'c', 'd', 'e', 'f'];
  pins = togglePinnedStudio(pins, 'g');
  assert.equal(pins.length, 6);
  assert.equal(pins[0], 'g');
  assert.ok(!pins.includes('f'));

  pins = togglePinnedStudio(pins, 'g');
  assert.equal(pins.length, 5);
  assert.ok(!pins.includes('g'));
});

test('recordRecentDestination deduplicates and caps history at 4 entries', () => {
  let recent = recordRecentDestination([], {
    id: 'phase:hiragana',
    label: 'Hiragana',
    kind: 'phase',
    target: 'hiragana',
  }, '2026-12-20T01:00:00.000Z');
  recent = recordRecentDestination(recent, {
    id: 'studio:dialogues',
    label: 'Travel Dialogues',
    kind: 'studio',
    target: 'dialogues',
  }, '2026-12-20T02:00:00.000Z');
  recent = recordRecentDestination(recent, {
    id: 'studio:particles',
    label: 'Particles',
    kind: 'studio',
    target: 'particles',
  }, '2026-12-20T03:00:00.000Z');
  recent = recordRecentDestination(recent, {
    id: 'studio:radicals',
    label: 'Kanji Radicals',
    kind: 'studio',
    target: 'radicals',
  }, '2026-12-20T04:00:00.000Z');
  recent = recordRecentDestination(recent, {
    id: 'studio:dictation',
    label: 'Dictation & IME',
    kind: 'studio',
    target: 'dictation',
  }, '2026-12-20T05:00:00.000Z');

  assert.equal(recent.length, 4);
  assert.equal(recent[0].id, 'studio:dictation');
  assert.ok(!recent.some((r) => r.id === 'phase:hiragana'));

  // Re-visiting an existing destination moves it to index 0 without duplicating
  recent = recordRecentDestination(recent, {
    id: 'studio:dialogues',
    label: 'Travel Dialogues',
    kind: 'studio',
    target: 'dialogues',
  }, '2026-12-20T06:00:00.000Z');
  assert.equal(recent.length, 4);
  assert.equal(recent[0].id, 'studio:dialogues');
});

test('getActiveNavSectionForView and getBreadcrumbForView map all workspace routes accurately', () => {
  assert.equal(getActiveNavSectionForView('main-menu'), 'today');
  assert.equal(getActiveNavSectionForView('learn-hub'), 'learn');
  assert.equal(getActiveNavSectionForView('sub-menu'), 'learn');
  assert.equal(getActiveNavSectionForView('practice-hub'), 'practice');
  assert.equal(getActiveNavSectionForView('dialogues'), 'practice');
  assert.equal(getActiveNavSectionForView('library-hub'), 'library');
  assert.equal(getActiveNavSectionForView('insights'), 'library');

  assert.deepEqual(getBreadcrumbForView('dialogues', null), {
    section: 'Practice',
    detail: 'Travel Dialogues',
  });
  assert.deepEqual(getBreadcrumbForView('sub-menu', 'hiragana'), {
    section: 'Learn',
    detail: 'Hiragana',
  });
});

test('JSON backup preserves and merges pinnedStudios and recentDestinations', () => {
  const payload = createBackupPayload(defaultBundle);
  const parsed = parseAndValidateBackup(JSON.stringify(payload));
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  assert.deepEqual(parsed.data.pinnedStudios, ['dialogues', 'sentence-builder']);
  assert.equal(parsed.data.recentDestinations?.length, 1);

  const current: ProgressBundle = {
    ...defaultBundle,
    pinnedStudios: ['stroke-coach'],
    recentDestinations: [
      {
        id: 'phase:katakana',
        label: 'Katakana',
        kind: 'phase',
        target: 'katakana',
        visitedAt: '2026-12-20T12:00:00.000Z',
      },
    ],
  };

  const merged = mergeBackupData(current, parsed.data, 'merge');
  assert.deepEqual(merged.pinnedStudios, ['stroke-coach', 'dialogues', 'sentence-builder']);
  assert.equal(merged.recentDestinations?.[0].id, 'phase:katakana');
  assert.equal(merged.recentDestinations?.[1].id, 'studio:dialogues');

  const replaced = mergeBackupData(current, parsed.data, 'replace');
  assert.deepEqual(replaced.pinnedStudios, ['dialogues', 'sentence-builder']);
  assert.equal(replaced.recentDestinations?.[0].id, 'studio:dialogues');
});
