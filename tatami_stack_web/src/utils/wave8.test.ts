import test from 'node:test';
import assert from 'node:assert/strict';
import { GRADED_STORIES } from '../data/gradedStories';
import { SURVIVAL_CATEGORIES, SURVIVAL_PHRASES } from '../data/survivalPhrases';
import {
  GRAMMAR_CATEGORIES,
  GRAMMAR_PATTERNS,
  GRAMMAR_QUIZ_QUESTIONS,
} from '../data/grammarPatterns';
import {
  FallingCard,
  findMatchingCard,
  getAcceptedRomajiVariants,
  getArcadeBestKey,
  getArcadePool,
  getMatchingPrefixLength,
  normalizeRomajiInput,
  scoreArcadeHit,
} from './typingArcade';
import { searchAppContent } from './globalSearch';
import {
  createBackupPayload,
  mergeBackupData,
  parseAndValidateBackup,
  ProgressBundle,
} from './backup';
import { DEFAULT_PREFERENCES } from './storage';

test('Graded Short Stories has 6 complete stories with tokens and 2 valid comprehension checks each', () => {
  assert.equal(GRADED_STORIES.length, 6);
  const ids = new Set<string>();
  for (const story of GRADED_STORIES) {
    assert.ok(!ids.has(story.id), `Duplicate story id: ${story.id}`);
    ids.add(story.id);
    assert.ok(story.sentences.length >= 4, `Story ${story.id} should have >= 4 sentences`);
    for (const s of story.sentences) {
      assert.ok(s.tokens.length >= 2, `Sentence ${s.id} should have tokenized words`);
      assert.ok(s.english.trim().length > 0);
    }
    assert.equal(story.questions.length, 2, `Story ${story.id} should have 2 questions`);
    for (const q of story.questions) {
      assert.ok(q.options.length >= 3);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    }
  }
});

test('Typing Arcade handles Romaji variants, lowest-card priority, prefix match, and scoring', () => {
  assert.equal(normalizeRomajiInput('  Kōhī! '), 'kouhii');

  const shiVariants = getAcceptedRomajiVariants('shi');
  assert.ok(shiVariants.includes('shi'));
  assert.ok(shiVariants.includes('si'));

  const tsuVariants = getAcceptedRomajiVariants('tsu');
  assert.ok(tsuVariants.includes('tsu'));
  assert.ok(tsuVariants.includes('tu'));

  const fuVariants = getAcceptedRomajiVariants('fu');
  assert.ok(fuVariants.includes('fu'));
  assert.ok(fuVariants.includes('hu'));

  const hiraganaPool = getArcadePool('hiragana');
  const katakanaPool = getArcadePool('katakana');
  const wordPool = getArcadePool('n5-words');
  assert.ok(hiraganaPool.length >= 46);
  assert.ok(katakanaPool.length >= 46);
  assert.ok(wordPool.length >= 30);

  const shiPrompt = hiraganaPool.find((p) => p.romaji === 'shi')!;
  const cards: FallingCard[] = [
    { uid: 'top', prompt: shiPrompt, xPercent: 30, yPercent: 18, speedPerSec: 10 },
    { uid: 'bottom', prompt: shiPrompt, xPercent: 60, yPercent: 62, speedPerSec: 10 },
  ];

  // Matches variant "si" and prefers lowest falling card
  const match = findMatchingCard(cards, 'si');
  assert.equal(match?.uid, 'bottom');

  assert.equal(getMatchingPrefixLength(cards[0], 'sh'), 2);
  assert.equal(getMatchingPrefixLength(cards[0], 'ka'), 0);

  assert.ok(scoreArcadeHit(5, 'turbo') > scoreArcadeHit(5, 'standard'));
  assert.ok(scoreArcadeHit(5, 'standard') > scoreArcadeHit(0, 'standard'));
  assert.equal(getArcadeBestKey('hiragana', 'turbo'), 'hiragana:turbo');
});

test('Japan Survival Phrasebook has 30 unique phrases across 5 categories', () => {
  assert.equal(SURVIVAL_CATEGORIES.length, 5);
  assert.equal(SURVIVAL_PHRASES.length, 30);
  const catCounts = new Map<string, number>();
  const ids = new Set<string>();
  for (const phrase of SURVIVAL_PHRASES) {
    assert.ok(!ids.has(phrase.id));
    ids.add(phrase.id);
    assert.ok(phrase.japanese.length > 0 && phrase.kana.length > 0 && phrase.staffNote.length > 0);
    catCounts.set(phrase.category, (catCounts.get(phrase.category) ?? 0) + 1);
  }
  for (const cat of SURVIVAL_CATEGORIES) {
    assert.equal(catCounts.get(cat.id), 6, `Category ${cat.id} should have 6 phrases`);
  }
});

test('N5 Grammar Patterns has 16 patterns across 4 categories with 3 examples each and valid quiz', () => {
  assert.equal(GRAMMAR_CATEGORIES.length, 4);
  assert.equal(GRAMMAR_PATTERNS.length, 16);
  const ids = new Set<string>();
  for (const gp of GRAMMAR_PATTERNS) {
    assert.ok(!ids.has(gp.id));
    ids.add(gp.id);
    assert.equal(gp.examples.length, 3, `Pattern ${gp.id} should have 3 examples`);
  }
  assert.ok(GRAMMAR_QUIZ_QUESTIONS.length >= 10);
  for (const q of GRAMMAR_QUIZ_QUESTIONS) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    assert.ok(ids.has(q.patternId), `Quiz patternId ${q.patternId} must reference a real pattern`);
  }
});

test('Global search indexes all 4 Wave 8 studios and their content', () => {
  assert.ok(searchAppContent('Graded Short Stories').some((r) => r.action.type === 'view' && r.action.view === 'graded-stories'));
  assert.ok(searchAppContent('Typing Arcade').some((r) => r.action.type === 'view' && r.action.view === 'typing-arcade'));
  assert.ok(searchAppContent('Survival Phrasebook').some((r) => r.action.type === 'view' && r.action.view === 'phrasebook'));
  assert.ok(searchAppContent('てください').some((r) => r.action.type === 'view' && r.action.view === 'grammar-patterns'));
  assert.ok(searchAppContent('Okaikei').some((r) => r.action.type === 'view' && r.action.view === 'phrasebook'));
});

test('Backup preserves and merges Wave 8 theme, zenMode, completedStories, and typingArcadeBestScores', () => {
  const baseBundle: ProgressBundle = {
    mastery: {},
    starred: [],
    stats: {
      totalReviews: 10,
      streakDays: 2,
      lastStudyDate: '2026-12-20',
      todayDate: '2026-12-20',
      todayReviews: 4,
      dailyHistory: { '2026-12-20': 4 },
      typingArcadeBestScores: { 'hiragana:standard': 340, 'katakana:chill': 180 },
      completedStories: ['morning-bakery'],
    },
    preferences: {
      ...DEFAULT_PREFERENCES,
      theme: 'washi',
      zenMode: true,
    },
  };

  const payload = createBackupPayload(baseBundle);
  const parsed = parseAndValidateBackup(JSON.stringify(payload));
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  assert.equal(parsed.data.preferences.theme, 'washi');
  assert.equal(parsed.data.preferences.zenMode, true);
  assert.deepEqual(parsed.data.stats.completedStories, ['morning-bakery']);
  assert.equal(parsed.data.stats.typingArcadeBestScores?.['hiragana:standard'], 340);

  const current: ProgressBundle = {
    ...baseBundle,
    stats: {
      ...baseBundle.stats,
      typingArcadeBestScores: { 'hiragana:standard': 210, 'n5-words:turbo': 500 },
      completedStories: ['cat-mochi'],
    },
  };

  const merged = mergeBackupData(current, parsed.data, 'merge');
  assert.equal(merged.stats.typingArcadeBestScores?.['hiragana:standard'], 340);
  assert.equal(merged.stats.typingArcadeBestScores?.['katakana:chill'], 180);
  assert.equal(merged.stats.typingArcadeBestScores?.['n5-words:turbo'], 500);
  assert.deepEqual(
    (merged.stats.completedStories ?? []).slice().sort(),
    ['cat-mochi', 'morning-bakery']
  );
});
