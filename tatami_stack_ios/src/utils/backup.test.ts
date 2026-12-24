import test from 'node:test';
import assert from 'node:assert/strict';
import { createBackupPayload, mergeBackupData, parseAndValidateBackup } from './backup';
import { DEFAULT_PREFERENCES } from './storage';
import { createDefaultStats } from './studyEngine';

test('backup payload round-trips cleanly through parseAndValidateBackup', () => {
  const payload = createBackupPayload(
    {
      mastery: { 'hiragana:あ': 'mastered', 'kanji1:山': 'learning' },
      starred: ['katakana:シ', 'katakana:ツ'],
      stats: {
        streakDays: 4,
        lastStudyDate: '2026-12-20',
        todayDate: '2026-12-20',
        todayReviews: 12,
        totalReviews: 88,
      },
      preferences: { ...DEFAULT_PREFERENCES, shuffle: true, brushColor: '#6482FF' },
    },
    '2026-12-20T12:00:00.000Z'
  );

  const parsed = parseAndValidateBackup(JSON.stringify(payload));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.mastery['hiragana:あ'], 'mastered');
    assert.deepEqual(parsed.data.starred, ['katakana:シ', 'katakana:ツ']);
    assert.equal(parsed.data.stats.streakDays, 4);
    assert.equal(parsed.data.preferences.brushColor, '#6482FF');
  }
});

test('parseAndValidateBackup rejects malformed JSON and non-Tatami files', () => {
  const badJson = parseAndValidateBackup('{not json');
  assert.equal(badJson.ok, false);

  const wrongApp = parseAndValidateBackup(JSON.stringify({ app: 'other', version: 1, mastery: {} }));
  assert.equal(wrongApp.ok, false);
});

test('mergeBackupData merges higher mastery ranks and unions starred items while replace overwrites', () => {
  const current = {
    mastery: { 'hiragana:あ': 'mastered' as const, 'hiragana:い': 'learning' as const },
    starred: ['katakana:シ'],
    stats: createDefaultStats('2026-12-20'),
    preferences: { ...DEFAULT_PREFERENCES },
  };

  const incoming = createBackupPayload({
    mastery: { 'hiragana:あ': 'learning', 'hiragana:い': 'mastered', 'kanji1:山': 'mastered' },
    starred: ['katakana:シ', 'katakana:ツ'],
    stats: {
      streakDays: 5,
      lastStudyDate: '2026-12-20',
      todayDate: '2026-12-20',
      todayReviews: 9,
      totalReviews: 40,
    },
    preferences: { ...DEFAULT_PREFERENCES, shuffle: true },
  });

  const merged = mergeBackupData(current, incoming, 'merge');
  assert.equal(merged.mastery['hiragana:あ'], 'mastered'); // kept higher rank
  assert.equal(merged.mastery['hiragana:い'], 'mastered'); // upgraded
  assert.equal(merged.mastery['kanji1:山'], 'mastered'); // added
  assert.deepEqual(merged.starred, ['katakana:シ', 'katakana:ツ']);
  assert.equal(merged.stats.streakDays, 5);

  const replaced = mergeBackupData(current, incoming, 'replace');
  assert.equal(replaced.mastery['hiragana:あ'], 'learning');
  assert.equal(replaced.preferences.shuffle, true);
});
