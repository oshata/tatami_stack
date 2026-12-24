import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HIRAGANA_DATA,
  KATAKANA_DATA,
  KANJI_1_DATA,
  KANJI_2_DATA,
  KANJI_3_DATA,
  KANJI_4_DATA,
} from '../data';
import {
  describeStrokeDirection,
  getAuthenticStrokesForGlyph,
  parseSvgPathEndpoints,
} from './strokeVectors';
import { STROKE_CHARACTERS } from '../data/strokePaths';

test('parseSvgPathEndpoints accurately parses absolute and relative SVG commands', () => {
  const straight = parseSvgPathEndpoints('M 14 50 L 86 50');
  assert.deepEqual(straight.start, { x: 14, y: 50 });
  assert.deepEqual(straight.end, { x: 86, y: 50 });

  const relCubic = parseSvgPathEndpoints('M10,20c5,0,10,5,15,10l-5,15');
  assert.deepEqual(relCubic.start, { x: 10, y: 20 });
  assert.deepEqual(relCubic.end, { x: 20, y: 45 });
});

test('100% of Hiragana, Katakana, and Kanji 1-4 characters resolve authentic KanjiVG strokes', () => {
  const all = [
    ...HIRAGANA_DATA,
    ...KATAKANA_DATA,
    ...KANJI_1_DATA,
    ...KANJI_2_DATA,
    ...KANJI_3_DATA,
    ...KANJI_4_DATA,
  ];
  for (const item of all) {
    const strokes = getAuthenticStrokesForGlyph(item.char);
    assert.ok(strokes.length > 0, `Expected authentic strokes for ${item.char}`);
    for (const st of strokes) {
      assert.ok(st.d.length > 0);
      assert.ok(st.start.x >= 0 && st.start.x <= 100);
      assert.ok(st.start.y >= 0 && st.start.y <= 100);
      assert.ok(st.end.x >= 0 && st.end.x <= 100);
      assert.ok(st.end.y >= 0 && st.end.y <= 100);
    }
  }
});

test('Multi-character yoon combinations compose left and right Kana side-by-side cleanly', () => {
  const kya = getAuthenticStrokesForGlyph('きゃ');
  const ki = getAuthenticStrokesForGlyph('き');
  const smallYa = getAuthenticStrokesForGlyph('ゃ');
  assert.equal(kya.length, ki.length + smallYa.length);
  assert.ok(kya[0].transform?.includes('scale('));
  // Left character strokes start left of right character strokes
  assert.ok(kya[0].start.x < kya[kya.length - 1].start.x);
});

test('Stroke-Order Coach exposes all 46 Hiragana, 46 Katakana, and all unique N5 Kanji', () => {
  const hira = STROKE_CHARACTERS.filter((c) => c.category === 'hiragana');
  const kata = STROKE_CHARACTERS.filter((c) => c.category === 'katakana');
  const kanji = STROKE_CHARACTERS.filter((c) => c.category === 'kanji');
  assert.equal(hira.length, 46);
  assert.equal(kata.length, 46);
  assert.ok(kanji.length >= 100);
});

test('describeStrokeDirection returns meaningful coaching tips by angle', () => {
  assert.match(describeStrokeDirection({ x: 15, y: 50 }, { x: 85, y: 50 }), /horizontally/i);
  assert.match(describeStrokeDirection({ x: 50, y: 15 }, { x: 50, y: 85 }), /vertically/i);
  assert.match(describeStrokeDirection({ x: 40, y: 40 }, { x: 44, y: 44 }), /short/i);
});
