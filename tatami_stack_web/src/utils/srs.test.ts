import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysToDateKey,
  getDueSrsEntries,
  getLast7DaysActivity,
  getNextUpcomingReviewDays,
  updateSrsCard,
} from './srs';
import {
  createDefaultStats,
  generateMixedQuizQuestions,
  PHASE_META,
  recordSprintBestScore,
  recordStudyActivity,
} from './studyEngine';
import { createBackupPayload, mergeBackupData, parseAndValidateBackup } from './backup';
import { DEFAULT_PREFERENCES } from './storage';
import { WORD_READING_DECKS, WORD_READING_ITEMS, getWordsForDeck } from '../data/wordReading';

test('updateSrsCard advances mastery intervals 1 -> 3 -> 7 -> 14 -> 30 and resets on learning', () => {
  const day0 = '2026-12-20';
  const s1 = updateSrsCard(undefined, 'mastered', day0);
  assert.equal(s1.intervalDays, 1);
  assert.equal(s1.nextReviewDate, '2026-12-21');
  assert.equal(s1.reviews, 1);

  const s2 = updateSrsCard(s1, 'mastered', '2026-12-21');
  assert.equal(s2.intervalDays, 3);
  assert.equal(s2.nextReviewDate, '2026-12-24');

  const s3 = updateSrsCard(s2, 'mastered', '2026-12-24');
  assert.equal(s3.intervalDays, 7);
  assert.equal(s3.nextReviewDate, '2026-12-31');

  const s4 = updateSrsCard(s3, 'mastered', '2026-12-31');
  assert.equal(s4.intervalDays, 14);

  const s5 = updateSrsCard(s4, 'mastered', addDaysToDateKey('2026-12-31', 14));
  assert.equal(s5.intervalDays, 30);

  // Reset on learning
  const reset = updateSrsCard(s5, 'learning', '2027-01-20');
  assert.equal(reset.intervalDays, 0);
  assert.equal(reset.nextReviewDate, '2027-01-20');
  assert.equal(reset.reviews, 6);
});

test('getDueSrsEntries returns overdue & due-today items sorted oldest first, and computes upcoming days', () => {
  const srs = {
    'hiragana:あ': { intervalDays: 1, nextReviewDate: '2026-12-18', reviews: 1 },
    'katakana:ア': { intervalDays: 3, nextReviewDate: '2026-12-20', reviews: 2 },
    'kanji1:一': { intervalDays: 7, nextReviewDate: '2026-12-25', reviews: 3 },
  };
  const mastery = {
    'hiragana:あ': 'mastered' as const,
    'katakana:ア': 'mastered' as const,
    'kanji1:一': 'mastered' as const,
  };

  const due = getDueSrsEntries(srs, mastery, '2026-12-20');
  assert.equal(due.length, 2);
  assert.equal(due[0].item.char, 'あ');
  assert.equal(due[1].item.char, 'ア');

  const upcoming = getNextUpcomingReviewDays(srs, '2026-12-20');
  assert.equal(upcoming, 5);
});

test('getLast7DaysActivity produces 7 ordered days ending today with recorded history', () => {
  let stats = createDefaultStats('2026-12-18');
  stats = recordStudyActivity(stats, '2026-12-18', 5);
  stats = recordStudyActivity(stats, '2026-12-20', 9);
  stats = recordSprintBestScore(stats, 14);
  assert.equal(stats.sprintBestScore, 14);

  const days = getLast7DaysActivity(stats, '2026-12-20');
  assert.equal(days.length, 7);
  assert.equal(days[6].dateKey, '2026-12-20');
  assert.equal(days[6].isToday, true);
  assert.equal(days[6].count, 9);
  assert.equal(days[4].dateKey, '2026-12-18');
  assert.equal(days[4].count, 5);
});

test('Listening and Blind Writing quiz modes generate valid questions', () => {
  const entries = PHASE_META.hiragana.data.slice(0, 10).map((item) => ({
    phase: 'hiragana' as const,
    item,
  }));

  const listeningQs = generateMixedQuizQuestions(entries, {
    direction: 'listening',
    count: 5,
    rng: () => 0.4,
  });
  assert.equal(listeningQs.length, 5);
  for (const q of listeningQs) {
    assert.equal(q.direction, 'listening');
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(q.item.char));
    assert.equal(q.correctAnswer, q.item.char);
  }

  const writingQs = generateMixedQuizQuestions(entries, {
    direction: 'writing',
    count: 5,
    rng: () => 0.3,
  });
  assert.equal(writingQs.length, 5);
  for (const q of writingQs) {
    assert.equal(q.direction, 'writing');
    assert.equal(q.options.length, 0);
    assert.equal(q.prompt, q.item.romaji);
    assert.equal(q.correctAnswer, q.item.char);
  }
});

test('Word Reading stacks cover all 6 decks with non-empty breakdowns', () => {
  assert.equal(WORD_READING_DECKS.length, 6);
  assert.ok(WORD_READING_ITEMS.length >= 72);
  for (const deck of WORD_READING_DECKS) {
    const words = getWordsForDeck(deck.id);
    assert.ok(words.length >= 12, `Deck ${deck.id} should have >= 12 words`);
    for (const w of words) {
      assert.ok(w.breakdown.length >= 2, `Word ${w.word} should have breakdown`);
      assert.ok(w.meaning.length > 0);
    }
  }
});

test('Backup round-trips and merges SRS schedules, custom notes, dailyHistory, and dailyGoal', () => {
  const current = {
    mastery: { 'hiragana:あ': 'mastered' as const },
    starred: ['hiragana:あ'],
    stats: recordStudyActivity(createDefaultStats('2026-12-20'), '2026-12-20', 4),
    preferences: { ...DEFAULT_PREFERENCES, dailyGoal: 20 },
    srs: { 'hiragana:あ': { intervalDays: 3, nextReviewDate: '2026-12-23', reviews: 2 } },
    notes: { 'hiragana:あ': 'Looks like an apple with a stem' },
  };

  const payload = createBackupPayload(current);
  const parsed = parseAndValidateBackup(JSON.stringify(payload));
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  assert.equal(parsed.data.preferences.dailyGoal, 20);
  assert.equal(parsed.data.notes?.['hiragana:あ'], 'Looks like an apple with a stem');
  assert.equal(parsed.data.srs?.['hiragana:あ']?.intervalDays, 3);

  const emptyLocal = {
    mastery: {},
    starred: [],
    stats: createDefaultStats('2026-12-20'),
    preferences: { ...DEFAULT_PREFERENCES },
    srs: {},
    notes: { 'katakana:シ': 'Smiley face looking up' },
  };

  const merged = mergeBackupData(emptyLocal, parsed.data, 'merge');
  assert.equal(merged.notes?.['hiragana:あ'], 'Looks like an apple with a stem');
  assert.equal(merged.notes?.['katakana:シ'], 'Smiley face looking up');
  assert.equal(merged.srs?.['hiragana:あ']?.intervalDays, 3);
  assert.equal(merged.stats.dailyHistory?.['2026-12-20'], 4);
});
