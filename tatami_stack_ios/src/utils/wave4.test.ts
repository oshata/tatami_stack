import test from 'node:test';
import assert from 'node:assert/strict';
import { WORD_READING_DECKS, WORD_READING_ITEMS, getWordsForDeck } from '../data/wordReading';
import {
  generateMatchingBoard,
  isMatchingPair,
  recordMatchingBestTime,
} from './matchingGame';
import {
  generateBridgeQuiz,
  getAllKanaBridgePairs,
  getFilteredBridgePairs,
} from './kanaBridge';
import { PARTICLE_CARDS, PARTICLE_QUIZ_ITEMS, getShuffledParticleQuiz } from '../data/particles';
import {
  computePhaseInsights,
  computeReadinessSummary,
  getLast30DaysHeatmap,
  getTroubleSpots,
  recordCharacterOutcome,
} from './analytics';
import { configureSpeech, getSpeechConfig } from './speech';
import { createBackupPayload, mergeBackupData, parseAndValidateBackup } from './backup';
import { DEFAULT_PREFERENCES } from './storage';
import { createDefaultStats, recordStudyActivity } from './studyEngine';

test('Word Reading includes 6 decks (72 items) with Kanji compounds and furigana sentences', () => {
  assert.equal(WORD_READING_DECKS.length, 6);
  assert.equal(WORD_READING_ITEMS.length, 72);

  const compounds = getWordsForDeck('kanji-compounds');
  const sentences = getWordsForDeck('everyday-sentences');
  assert.equal(compounds.length, 12);
  assert.equal(sentences.length, 12);

  for (const item of [...compounds, ...sentences]) {
    assert.ok(item.furigana && item.furigana.length > 0, `Missing furigana on ${item.id}`);
    assert.ok(item.breakdown.length > 0, `Missing breakdown on ${item.id}`);
    const hasReading = item.furigana.some((seg) => Boolean(seg.reading));
    assert.equal(hasReading, true, `Expected at least one ruby reading on ${item.id}`);
  }
});

test('Matching Pairs generates balanced boards across all 4 modes and validates pairs', () => {
  const modes = [
    'hiragana-romaji',
    'katakana-romaji',
    'hiragana-katakana',
    'kanji-meaning',
  ] as const;

  for (const mode of modes) {
    const b4x3 = generateMatchingBoard(mode, '4x3');
    assert.equal(b4x3.pairCount, 6);
    assert.equal(b4x3.tiles.length, 12);

    const b4x4 = generateMatchingBoard(mode, '4x4');
    assert.equal(b4x4.pairCount, 8);
    assert.equal(b4x4.tiles.length, 16);

    // Every pairId appears exactly twice (left + right)
    const grouped = new Map<string, typeof b4x3.tiles>();
    for (const tile of b4x3.tiles) {
      grouped.set(tile.pairId, [...(grouped.get(tile.pairId) ?? []), tile]);
    }
    assert.equal(grouped.size, 6);
    for (const pair of grouped.values()) {
      assert.equal(pair.length, 2);
      assert.equal(isMatchingPair(pair[0], pair[1]), true);
      assert.equal(isMatchingPair(pair[0], pair[0]), false);
    }
  }

  let stats = createDefaultStats('2026-12-20');
  stats = recordMatchingBestTime(stats, 'hiragana-katakana', '4x3', 18.4);
  assert.equal(stats.matchingBestTimes?.['hiragana-katakana:4x3'], 18.4);
  stats = recordMatchingBestTime(stats, 'hiragana-katakana', '4x3', 22.0);
  assert.equal(stats.matchingBestTimes?.['hiragana-katakana:4x3'], 18.4);
  stats = recordMatchingBestTime(stats, 'hiragana-katakana', '4x3', 14.2);
  assert.equal(stats.matchingBestTimes?.['hiragana-katakana:4x3'], 14.2);
  stats = recordStudyActivity(stats, '2026-12-20', 1);
  assert.equal(stats.matchingBestTimes?.['hiragana-katakana:4x3'], 14.2);
});

test('Hiragana-Katakana Bridge aligns all 104 pairs and generates bidirectional quizzes', () => {
  const all = getAllKanaBridgePairs();
  assert.equal(all.length, 104);
  assert.equal(getFilteredBridgePairs('tricky').length, 16);
  assert.equal(getFilteredBridgePairs('basic').length, 46);
  assert.equal(getFilteredBridgePairs('extended').length, 58);

  const qHtoK = generateBridgeQuiz('tricky', 'h-to-k', 10);
  assert.equal(qHtoK.length, 10);
  for (const q of qHtoK) {
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(q.correctAnswer));
    assert.equal(q.promptChar, q.pair.hiragana);
    assert.equal(q.correctAnswer, q.pair.katakana);
  }

  const qKtoH = generateBridgeQuiz('basic', 'k-to-h', 10);
  assert.equal(qKtoH.length, 10);
  for (const q of qKtoH) {
    assert.equal(q.promptChar, q.pair.katakana);
    assert.equal(q.correctAnswer, q.pair.hiragana);
  }
});

test('Particles dataset covers 10 core particles, 6 phrases, and valid fill-in-the-blank quizzes', () => {
  const core = PARTICLE_CARDS.filter((c) => c.category === 'particle');
  const phrases = PARTICLE_CARDS.filter((c) => c.category === 'phrase');
  assert.equal(core.length, 10);
  assert.equal(phrases.length, 6);

  const quiz = getShuffledParticleQuiz();
  assert.equal(quiz.length, PARTICLE_QUIZ_ITEMS.length);
  for (const q of quiz) {
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(q.correctAnswer));
    assert.ok(q.explanation.length > 5);
  }
});

test('Analytics computes 30-day heatmap, per-phase accuracy, and ranked trouble spots', () => {
  let perf = {};
  perf = recordCharacterOutcome(perf, 'hiragana', 'あ', true, '2026-12-20');
  perf = recordCharacterOutcome(perf, 'katakana', 'シ', false, '2026-12-20');
  perf = recordCharacterOutcome(perf, 'katakana', 'シ', false, '2026-12-20');
  perf = recordCharacterOutcome(perf, 'katakana', 'ツ', false, '2026-12-20');

  const mastery = {
    'hiragana:あ': 'mastered' as const,
    'katakana:シ': 'learning' as const,
    'katakana:ツ': 'learning' as const,
  };

  const insights = computePhaseInsights(mastery, perf);
  const hira = insights.find((p) => p.phase === 'hiragana');
  const kata = insights.find((p) => p.phase === 'katakana');
  assert.equal(hira?.accuracyPercent, 100);
  assert.equal(kata?.accuracyPercent, 0);

  const summary = computeReadinessSummary(mastery, perf);
  assert.equal(summary.masteredCharacters, 1);
  assert.equal(summary.overallAccuracy, 25);

  const spots = getTroubleSpots(mastery, perf, 5);
  assert.equal(spots.length, 2);
  assert.equal(spots[0].entry.item.char, 'シ');

  const stats = {
    ...createDefaultStats('2026-12-20'),
    todayReviews: 15,
    dailyHistory: { '2026-12-19': 8, '2026-12-20': 15 },
  };
  const heatmap = getLast30DaysHeatmap(stats, 15, '2026-12-20');
  assert.equal(heatmap.length, 30);
  assert.equal(heatmap[29].dateKey, '2026-12-20');
  assert.equal(heatmap[29].level, 3);
  assert.equal(heatmap[28].level, 2);
});

test('Speech configuration and backup round-trip preserve Wave 4 state', () => {
  configureSpeech({ rate: 0.7, voiceURI: 'ja-test-voice' });
  assert.deepEqual(getSpeechConfig(), { rate: 0.7, voiceURI: 'ja-test-voice' });

  const payload = createBackupPayload({
    mastery: { 'katakana:シ': 'learning' },
    starred: ['katakana:シ'],
    stats: {
      ...createDefaultStats('2026-12-20'),
      matchingBestTimes: { 'hiragana-katakana:4x3': 12.5 },
    },
    preferences: {
      ...DEFAULT_PREFERENCES,
      speechRate: 0.7,
      voiceURI: 'ja-test-voice',
      showFurigana: false,
    },
    performance: { 'katakana:シ': { correct: 1, wrong: 3, lastMissedAt: '2026-12-20' } },
  });

  const parsed = parseAndValidateBackup(JSON.stringify(payload));
  assert.equal(parsed.ok, true);
  if ('data' in parsed) {
    assert.equal(parsed.data.preferences.speechRate, 0.7);
    assert.equal(parsed.data.preferences.showFurigana, false);
    assert.equal(parsed.data.stats.matchingBestTimes?.['hiragana-katakana:4x3'], 12.5);
    assert.equal(parsed.data.performance?.['katakana:シ']?.wrong, 3);

    const merged = mergeBackupData(
      {
        mastery: {},
        starred: [],
        stats: {
          ...createDefaultStats('2026-12-20'),
          matchingBestTimes: { 'hiragana-katakana:4x3': 16.0 },
        },
        preferences: DEFAULT_PREFERENCES,
        performance: { 'katakana:シ': { correct: 2, wrong: 1 } },
      },
      parsed.data,
      'merge'
    );
    assert.equal(merged.stats.matchingBestTimes?.['hiragana-katakana:4x3'], 12.5);
    assert.equal(merged.performance?.['katakana:シ']?.correct, 2);
    assert.equal(merged.performance?.['katakana:シ']?.wrong, 3);
  }
});
