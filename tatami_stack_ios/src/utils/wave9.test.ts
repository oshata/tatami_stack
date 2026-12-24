import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWritingQuizDeck, summarizeWritingQuiz } from '../data/writingQuiz';
import {
  COUNTER_DRILL_QUESTIONS,
  COUNTER_GROUPS,
  getCounterReading,
} from '../data/countersLab';
import { LISTENING_TRACKS } from '../data/listeningLab';
import {
  computeTypingKpm,
  evaluateImeTyping,
  IME_PROMPTS,
  IME_TRACKS,
} from '../data/imeTyping';
import { searchAppContent } from './globalSearch';
import { getGroupedSwitcherStudios, STUDIO_CATALOG } from './navigation';
import { STUDIO_ICON_MAP } from '../components/studioIcons';

test('Writing Quiz deck builder and summary scoring work across categories', () => {
  const hiraDeck = buildWritingQuizDeck('hiragana', 8, 42);
  assert.equal(hiraDeck.length, 8);
  assert.ok(hiraDeck.every((c) => c.category === 'hiragana' && c.strokes.length > 0));

  const kanjiDeck = buildWritingQuizDeck('kanji', 6, 99);
  assert.equal(kanjiDeck.length, 6);
  assert.ok(kanjiDeck.every((c) => c.category === 'kanji' && Boolean(c.meaning)));

  const summary = summarizeWritingQuiz([
    { char: 'あ', reading: 'a', category: 'hiragana', status: 'clean', mistakes: 0, hintsUsed: 0 },
    { char: 'い', reading: 'i', category: 'hiragana', status: 'assisted', mistakes: 1, hintsUsed: 1 },
    { char: 'う', reading: 'u', category: 'hiragana', status: 'skipped', mistakes: 2, hintsUsed: 1 },
  ]);
  assert.equal(summary.total, 3);
  assert.equal(summary.cleanCount, 1);
  assert.equal(summary.assistedCount, 1);
  assert.equal(summary.skippedCount, 1);
  assert.equal(summary.accuracyPercent, 53);
  assert.deepEqual(summary.missedChars, ['う']);
});

test('Japanese Counters Lab has 8 complete 1–10 counters and 10 valid drill questions', () => {
  assert.equal(COUNTER_GROUPS.length, 8);
  for (const group of COUNTER_GROUPS) {
    assert.equal(group.quantities.length, 10, `Counter ${group.id} should have 1..10`);
    for (let n = 1; n <= 10; n++) {
      assert.equal(group.quantities[n - 1].n, n);
    }
  }

  // Spot-check key sound changes
  const sanbon = getCounterReading('hon', 3);
  assert.equal(sanbon?.kana, 'さんぼん');
  assert.equal(sanbon?.change, 'rendaku');

  const roppiki = getCounterReading('hiki', 6);
  assert.equal(roppiki?.kana, 'ろっぴき');
  assert.equal(roppiki?.change, 'sokuon');

  const futari = getCounterReading('nin', 2);
  assert.equal(futari?.kana, 'ふたり');
  assert.equal(futari?.change, 'irregular');

  assert.equal(COUNTER_DRILL_QUESTIONS.length, 10);
  for (const q of COUNTER_DRILL_QUESTIONS) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
  }
});

test('Listening & Shadowing Lab has 6 clips with spoken lines and 3 valid comprehension questions each', () => {
  assert.equal(LISTENING_TRACKS.length, 6);
  const ids = new Set<string>();
  for (const track of LISTENING_TRACKS) {
    assert.ok(!ids.has(track.id));
    ids.add(track.id);
    assert.ok(track.lines.length >= 4);
    assert.equal(track.questions.length, 3);
    for (const q of track.questions) {
      assert.equal(q.options.length, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
      assert.ok(q.hintLineIndex >= 0 && q.hintLineIndex < track.lines.length);
    }
  }
});

test('Japanese IME Typing Lab has 5 tracks (40 prompts) and evaluates live Romaji-to-Kana accurately', () => {
  assert.equal(IME_TRACKS.length, 5);
  assert.equal(IME_PROMPTS.length, 40);

  // Verify every single prompt's sampleRomaji actually converts to its exact targetKana!
  for (const p of IME_PROMPTS) {
    const res = evaluateImeTyping(p.sampleRomaji, p.targetKana, p.script);
    assert.equal(
      res.isExactMatch,
      true,
      `Prompt ${p.id} sample "${p.sampleRomaji}" should convert to "${p.targetKana}" (got "${res.convertedLive}")`
    );
  }

  // Mid-word unfinished romaji should NOT flag as mismatch
  const partial = evaluateImeTyping('kit', 'きって', 'hiragana');
  assert.equal(partial.matchedCharCount, 1);
  assert.equal(partial.hasMismatch, false);

  // Wrong syllable should flag mismatch
  const wrong = evaluateImeTyping('ka', 'きって', 'hiragana');
  assert.equal(wrong.hasMismatch, true);

  assert.equal(computeTypingKpm(30, 30_000), 60);
});

test('Global Quick Search indexes all 4 new Wave 9 studios and content', () => {
  assert.ok(
    searchAppContent('Writing Quiz').some(
      (r) => r.action.type === 'view' && r.action.view === 'writing-quiz'
    )
  );
  assert.ok(
    searchAppContent('sanbon').some(
      (r) => r.action.type === 'view' && r.action.view === 'counters-lab'
    )
  );
  assert.ok(
    searchAppContent('Yamanote').some(
      (r) => r.action.type === 'view' && r.action.view === 'listening-lab'
    )
  );
  assert.ok(
    searchAppContent('IME Typing').some(
      (r) => r.action.type === 'view' && r.action.view === 'ime-typing'
    )
  );
});

test('Switch Studio menu groups by skill/difficulty with pinned studios at top and zero duplicates', () => {
  const withPinned = getGroupedSwitcherStudios(['dialogues', 'stroke-coach']);
  assert.deepEqual(
    withPinned.map((s) => s.id),
    ['pinned', 'foundations', 'building', 'fluency']
  );
  assert.deepEqual(
    withPinned[0].items.map((s) => s.id),
    ['dialogues', 'stroke-coach']
  );

  const seen = new Set<string>();
  for (const section of withPinned) {
    for (const studio of section.items) {
      assert.ok(!seen.has(studio.id), `Duplicate studio in switcher: ${studio.id}`);
      seen.add(studio.id);
    }
  }
  assert.equal(seen.size, STUDIO_CATALOG.length);

  const withoutPinned = getGroupedSwitcherStudios([]);
  assert.deepEqual(
    withoutPinned.map((s) => s.id),
    ['foundations', 'building', 'fluency']
  );
  const unpinnedTotal = withoutPinned.reduce((sum, s) => sum + s.items.length, 0);
  assert.equal(unpinnedTotal, STUDIO_CATALOG.length);
});

test('Every Practice studio has its own unique custom icon component', () => {
  const usedIcons = new Set<unknown>();
  for (const studio of STUDIO_CATALOG) {
    const icon = STUDIO_ICON_MAP[studio.id];
    assert.ok(icon, `Missing custom icon for studio: ${studio.id}`);
    assert.ok(!usedIcons.has(icon), `Duplicate icon component reused for studio: ${studio.id}`);
    usedIcons.add(icon);
  }
  assert.equal(usedIcons.size, STUDIO_CATALOG.length);
});

