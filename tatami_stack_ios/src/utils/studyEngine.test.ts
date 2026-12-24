import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStudyDeck,
  cleanReadingForSpeech,
  computeMasteryStats,
  createDefaultStats,
  enqueueLearningCard,
  filterReferenceItems,
  generateMixedQuizQuestions,
  generateQuizQuestions,
  getEffectiveStreak,
  getGroupItems,
  getMasteryKey,
  isTypingAnswerCorrect,
  LOOK_ALIKE_STARTER_KEYS,
  PHASE_META,
  recordStudyActivity,
  resolveStarredEntries,
  shuffleDeck,
} from './studyEngine';
import { getKanjiExamples } from '../data/kanjiExamples';
import { MasteryMap } from '../types';

function makeSeededRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

test('Hiragana and Katakana include basic, dakuten, combo, and voiced combo stacks', () => {
  assert.equal(PHASE_META.hiragana.data.length, 104);
  assert.equal(PHASE_META.katakana.data.length, 104);
  assert.equal(PHASE_META.hiragana.groups.length, 8);
  assert.equal(PHASE_META.katakana.groups.length, 8);

  const hDakuten = getGroupItems('hiragana', PHASE_META.hiragana.groups[5]);
  assert.equal(hDakuten[0].char, 'が');
  assert.equal(hDakuten[hDakuten.length - 1].char, 'ぽ');

  const kCombos = getGroupItems('katakana', PHASE_META.katakana.groups[6]);
  assert.equal(kCombos[0].char, 'キャ');
  assert.equal(kCombos[kCombos.length - 1].char, 'リョ');
});

test('Every unique Kanji across Kanji 1-4 has at least 2 example vocabulary words', () => {
  const kanjiPhases = ['kanji1', 'kanji2', 'kanji3', 'kanji4'] as const;
  for (const phase of kanjiPhases) {
    for (const item of PHASE_META[phase].data) {
      const examples = getKanjiExamples(item.char);
      assert.ok(
        examples.length >= 2,
        `Expected >= 2 example words for ${item.char} (${phase}), got ${examples.length}`
      );
    }
  }
});

test('shuffleDeck preserves elements and avoids repeating the first card when requested', () => {
  const sample = PHASE_META.hiragana.data.slice(0, 10);
  const shuffled = shuffleDeck(sample, makeSeededRng(42), sample[0].char);

  assert.equal(shuffled.length, sample.length);
  assert.notEqual(shuffled[0].char, sample[0].char);

  const originalChars = sample.map((c) => c.char).sort();
  const shuffledChars = shuffled.map((c) => c.char).sort();
  assert.deepEqual(shuffledChars, originalChars);
});

test('buildStudyDeck respects sequential startAtChar and shuffled startAtChar', () => {
  const sample = PHASE_META.kanji1.data.slice(0, 10);
  const seq = buildStudyDeck(sample, { shuffled: false, startAtChar: '五' });
  assert.equal(seq.startIndex, 4);
  assert.equal(seq.deck[seq.startIndex].char, '五');

  const shuf = buildStudyDeck(sample, {
    shuffled: true,
    startAtChar: '五',
    rng: makeSeededRng(7),
  });
  assert.equal(shuf.startIndex, 0);
  assert.equal(shuf.deck[0].char, '五');
  assert.equal(shuf.deck.length, sample.length);
});

test('enqueueLearningCard inserts current card ahead without creating immediate duplicates', () => {
  const sample = PHASE_META.hiragana.data.slice(0, 6);
  const queuedOnce = enqueueLearningCard(sample, 0, 3);
  assert.equal(queuedOnce.length, 7);
  assert.equal(queuedOnce[4].char, sample[0].char);

  const queuedTwice = enqueueLearningCard(queuedOnce, 0, 3);
  assert.equal(queuedTwice.length, 7);
});

test('computeMasteryStats accurately counts mastered, learning, and unseen items', () => {
  const group = PHASE_META.hiragana.groups[0];
  const items = getGroupItems('hiragana', group);
  const mastery: MasteryMap = {
    [getMasteryKey('hiragana', items[0].char)]: 'mastered',
    [getMasteryKey('hiragana', items[1].char)]: 'mastered',
    [getMasteryKey('hiragana', items[2].char)]: 'learning',
  };

  const stats = computeMasteryStats('hiragana', items, mastery);
  assert.equal(stats.total, 10);
  assert.equal(stats.mastered, 2);
  assert.equal(stats.learning, 1);
  assert.equal(stats.unseen, 7);
  assert.equal(stats.percentMastered, 20);
});

test('generateQuizQuestions supports subgroup scope, clamping, reverse mode, and typing mode', () => {
  const smallGroup = PHASE_META.kanji4.groups[0];
  const pool = getGroupItems('kanji4', smallGroup);

  const reverseQs = generateQuizQuestions(pool, PHASE_META.kanji4.data, {
    phase: 'kanji4',
    direction: 'reverse',
    count: 10,
    rng: makeSeededRng(99),
  });

  assert.equal(reverseQs.length, 3);
  for (const q of reverseQs) {
    assert.equal(q.direction, 'reverse');
    assert.equal(q.correctAnswer, q.item.char);
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.correctAnswer));
  }

  const typingQs = generateQuizQuestions(pool, PHASE_META.kanji4.data, {
    phase: 'kanji4',
    direction: 'typing',
    count: 2,
    rng: makeSeededRng(11),
  });
  assert.equal(typingQs.length, 2);
  assert.equal(typingQs[0].options.length, 0);
  assert.equal(typingQs[0].direction, 'typing');
});

test('isTypingAnswerCorrect handles romaji variants and Kanji slash meanings', () => {
  const shi = PHASE_META.hiragana.data.find((c) => c.char === 'し')!;
  assert.equal(isTypingAnswerCorrect('shi', shi, false), true);
  assert.equal(isTypingAnswerCorrect('  SI ', shi, false), true);
  assert.equal(isTypingAnswerCorrect('ka', shi, false), false);

  const sun = PHASE_META.kanji1.data.find((c) => c.char === '日')!;
  assert.equal(isTypingAnswerCorrect('sun', sun, true), true);
  assert.equal(isTypingAnswerCorrect('Day', sun, true), true);
  assert.equal(isTypingAnswerCorrect('hi', sun, true), true);
  assert.equal(isTypingAnswerCorrect('moon', sun, true), false);
});

test('resolveStarredEntries and mixed-phase quiz work with Look-Alikes starter deck', () => {
  const entries = resolveStarredEntries([...LOOK_ALIKE_STARTER_KEYS, 'invalid:x']);
  assert.equal(entries.length, LOOK_ALIKE_STARTER_KEYS.length);

  const mixedQs = generateMixedQuizQuestions(entries, {
    direction: 'standard',
    count: 5,
    rng: makeSeededRng(5),
  });
  assert.equal(mixedQs.length, 5);
  for (const q of mixedQs) {
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(q.correctAnswer));
  }
});

test('recordStudyActivity tracks consecutive daily streaks and resets after skipped days', () => {
  let stats = createDefaultStats('2026-12-20');
  stats = recordStudyActivity(stats, '2026-12-20');
  assert.equal(stats.streakDays, 1);
  assert.equal(stats.todayReviews, 1);

  // Same day adds to todayReviews without bumping streak
  stats = recordStudyActivity(stats, '2026-12-20');
  assert.equal(stats.streakDays, 1);
  assert.equal(stats.todayReviews, 2);

  // Next consecutive day increments streak and resets todayReviews
  stats = recordStudyActivity(stats, '2026-12-21');
  assert.equal(stats.streakDays, 2);
  assert.equal(stats.todayReviews, 1);
  assert.equal(getEffectiveStreak(stats, '2026-12-22'), 2);

  // Skipping a full day drops effective streak to 0 and restarts at 1 on next review
  assert.equal(getEffectiveStreak(stats, '2026-12-23'), 0);
  stats = recordStudyActivity(stats, '2026-12-23');
  assert.equal(stats.streakDays, 1);
});

test('filterReferenceItems filters by kanji meaning, mastery status, and starred state', () => {
  const kanji1 = PHASE_META.kanji1.data;
  const mastery: MasteryMap = {
    [getMasteryKey('kanji1', '山')]: 'mastered',
    [getMasteryKey('kanji1', '川')]: 'learning',
  };
  const starred = [getMasteryKey('kanji1', '川')];

  const byMeaning = filterReferenceItems(kanji1, 'kanji1', mastery, 'mountain', 'all', starred);
  assert.equal(byMeaning.length, 1);
  assert.equal(byMeaning[0].char, '山');

  const onlyStarred = filterReferenceItems(kanji1, 'kanji1', mastery, '', 'starred', starred);
  assert.equal(onlyStarred.length, 1);
  assert.equal(onlyStarred[0].char, '川');
});

test('cleanReadingForSpeech removes parenthetical okurigana markers', () => {
  assert.equal(cleanReadingForSpeech('た(べる)'), 'たべる');
  assert.equal(cleanReadingForSpeech('ひと(つ)'), 'ひとつ');
  assert.equal(cleanReadingForSpeech('あ'), 'あ');
});
