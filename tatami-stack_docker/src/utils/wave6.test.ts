import test from 'node:test';
import assert from 'node:assert/strict';
import { DIALOGUE_SCENARIOS } from '../data/dialogues';
import { evaluateDrawnStroke, STROKE_CHARACTERS } from '../data/strokePaths';
import {
  checkSentenceAnswer,
  SENTENCE_PUZZLES,
  shuffleSentenceTiles,
} from '../data/sentenceBuilder';
import { buildPitchContour, MINIMAL_PAIRS } from '../data/pitchAccent';
import { buildRegisterDrill, SPEECH_EXPRESSIONS } from '../data/speechRegisters';
import { searchAppContent } from './globalSearch';

test('Travel Dialogues: 7 scenarios with 4 turns each and exactly 1 correct choice per turn', () => {
  assert.equal(DIALOGUE_SCENARIOS.length, 7);
  for (const sc of DIALOGUE_SCENARIOS) {
    assert.equal(sc.turns.length, 4, `Scenario ${sc.id} should have 4 turns`);
    for (const turn of sc.turns) {
      assert.ok(turn.jp.length > 0 && turn.en.length > 0);
      assert.equal(turn.choices.length, 3);
      const correctCount = turn.choices.filter((c) => c.isCorrect).length;
      assert.equal(correctCount, 1, `Turn ${turn.id} must have exactly 1 correct choice`);
    }
  }
});

test('Stroke-Order Coach: stroke datasets are complete and evaluateDrawnStroke detects accurate vs reversed strokes', () => {
  assert.ok(STROKE_CHARACTERS.length >= 25);
  for (const ch of STROKE_CHARACTERS) {
    assert.ok(ch.strokes.length >= 1, `${ch.char} should have at least 1 stroke`);
    for (const st of ch.strokes) {
      assert.ok(/^[Mm]/.test(st.d), `SVG path for ${ch.char} must start with M`);
      assert.ok(st.tip.length > 5);
    }
  }

  const ichiStroke = STROKE_CHARACTERS.find((c) => c.char === '一')!.strokes[0];
  const good = evaluateDrawnStroke(
    [
      { x: 15, y: 50 },
      { x: 50, y: 50 },
      { x: 85, y: 50 },
    ],
    ichiStroke
  );
  assert.equal(good.passed, true);
  assert.ok(good.score >= 85);

  const reversed = evaluateDrawnStroke(
    [
      { x: 85, y: 50 },
      { x: 50, y: 50 },
      { x: 15, y: 50 },
    ],
    ichiStroke
  );
  assert.equal(reversed.passed, false);
  assert.match(reversed.feedback, /Reversed/i);

  const offTarget = evaluateDrawnStroke(
    [
      { x: 10, y: 10 },
      { x: 15, y: 12 },
    ],
    ichiStroke
  );
  assert.equal(offTarget.passed, false);
});

test('Sentence Builder: 20 puzzles shuffle validly and checkSentenceAnswer validates order', () => {
  assert.equal(SENTENCE_PUZZLES.length, 20);
  for (const puzzle of SENTENCE_PUZZLES) {
    assert.ok(puzzle.tiles.length >= 2);
    const shuffled = shuffleSentenceTiles(puzzle, false, () => 0.42);
    assert.equal(shuffled.length, puzzle.tiles.length);

    const withDecoys = shuffleSentenceTiles(puzzle, true, () => 0.42);
    assert.equal(withDecoys.length, puzzle.tiles.length + puzzle.distractors.length);

    const solvedIds = puzzle.tiles.map((t) => t.id);
    const exact = checkSentenceAnswer(puzzle, solvedIds);
    assert.equal(exact.isCorrect, true);
    assert.deepEqual(exact.mismatchedIndices, []);

    const swapped = [...solvedIds];
    [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
    const wrong = checkSentenceAnswer(puzzle, swapped);
    assert.equal(wrong.isCorrect, false);
    assert.ok(wrong.mismatchedIndices.includes(0));
  }
});

test('Pitch Accent: 14 minimal pairs have matching mora/pattern lengths and buildPitchContour marks downsteps', () => {
  assert.equal(MINIMAL_PAIRS.length, 14);
  for (const item of MINIMAL_PAIRS) {
    for (const w of item.pair) {
      assert.equal(
        w.morae.length,
        w.pattern.length,
        `Mora/pattern mismatch on ${w.jp}`
      );
      const contour = buildPitchContour(w);
      assert.equal(contour.length, w.morae.length + 1);
      assert.equal(contour[contour.length - 1].isParticle, true);
    }
  }

  // Verify はし (chopsticks = H-L) drops right after first mora
  const chopsticks = MINIMAL_PAIRS[0].pair[0];
  const contour = buildPitchContour(chopsticks);
  assert.equal(contour[0].isDownstep, true);
  assert.equal(contour[1].isDownstep, false);
});

test('Polite vs. Casual Speech Lab: 20 expressions and 10-question register drill', () => {
  assert.equal(SPEECH_EXPRESSIONS.length, 20);
  for (const expr of SPEECH_EXPRESSIONS) {
    assert.ok(expr.casual.jp && expr.polite.jp && expr.formal.jp);
  }

  const drill = buildRegisterDrill(10, () => 0.3);
  assert.equal(drill.length, 10);
  for (const q of drill) {
    assert.equal(q.choices.length, 3);
    assert.ok(q.choices.some((c) => c.register === q.targetRegister));
  }
});

test('Global Quick Search finds Kanji, verbs, studios, and custom deck cards accurately', () => {
  const waterResults = searchAppContent('水');
  assert.ok(
    waterResults.some((r) => r.kind === 'character' && r.primary === '水'),
    'Should find Kanji 水'
  );
  assert.ok(
    waterResults.some((r) => r.kind === 'radical'),
    'Should find Water radical family'
  );

  const verbResults = searchAppContent('taberu');
  assert.ok(
    verbResults.some((r) => r.kind === 'conjugation' && r.primary === '食べる'),
    'Should find 食べる in conjugation index'
  );

  const konbiniResults = searchAppContent('konbini');
  assert.ok(
    konbiniResults.some((r) => r.action.type === 'view' && r.action.view === 'dialogues'),
    'Should find Travel Dialogues for konbini'
  );

  const customResults = searchAppContent('matcha', [
    {
      id: 'd-1',
      name: 'Cafe Favs',
      description: 'My cafe words',
      createdAt: '2026-01-01T00:00:00.000Z',
      cards: [
        {
          id: 'c-1',
          front: '抹茶',
          reading: 'まっちゃ',
          romaji: 'matcha',
          meaning: 'Matcha green tea',
        },
      ],
    },
  ]);
  assert.ok(
    customResults.some((r) => r.kind === 'custom' && r.primary === '抹茶'),
    'Should index custom deck cards'
  );
});
