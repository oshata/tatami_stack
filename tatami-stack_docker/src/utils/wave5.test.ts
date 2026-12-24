import test from 'node:test';
import assert from 'node:assert/strict';
import { numberToJapanese, timeToJapanese, COUNTER_CATEGORIES, DAYS_OF_WEEK } from './numbersTime';
import { CONJUGATION_WORDS, conjugateWord, buildConjugationDrill } from './conjugation';
import { KANJI_RADICAL_FAMILIES, resolveRadicalMembers } from './radicals';
import { romajiToKana, splitKanaMorae, buildTileBank } from './kanaIme';
import { DICTATION_ITEMS } from '../data/dictation';
import {
  buildPrintableRowsFromPhase,
  createStarterTravelDeck,
  validateNewCard,
  validateNewDeck,
} from './customDecks';
import { createBackupPayload, mergeBackupData, parseAndValidateBackup } from './backup';
import { DEFAULT_PREFERENCES } from './storage';
import { createDefaultStats } from './studyEngine';

test('numberToJapanese handles zero, sound shifts, and large numbers', () => {
  assert.equal(numberToJapanese(0).kana, 'ぜろ');
  assert.equal(numberToJapanese(300).kana, 'さんびゃく');
  assert.equal(numberToJapanese(600).kana, 'ろっぴゃく');
  assert.equal(numberToJapanese(800).kana, 'はっぴゃく');
  assert.equal(numberToJapanese(3000).kana, 'さんぜん');
  assert.equal(numberToJapanese(8000).kana, 'はっせん');
  assert.equal(numberToJapanese(12345).kanji, '一万二千三百四十五');
  assert.equal(numberToJapanese(12345).kana, 'いちまんにせんさんびゃくよんじゅうご');
});

test('timeToJapanese handles irregular hours and minute contractions', () => {
  assert.equal(timeToJapanese(4, 0).kana, 'よじ');
  assert.equal(timeToJapanese(7, 0).kana, 'しちじ');
  assert.equal(timeToJapanese(9, 0).kana, 'くじ');
  assert.equal(timeToJapanese(1, 1).kana, 'いちじいっぷん');
  assert.equal(timeToJapanese(2, 6).kana, 'にじろっぷん');
  assert.equal(timeToJapanese(5, 8).kana, 'ごじはっぷん');
  assert.equal(timeToJapanese(9, 30).altHalfKana, 'くじはん');
  assert.equal(COUNTER_CATEGORIES.length, 6);
  assert.equal(DAYS_OF_WEEK.length, 7);
});

test('conjugateWord handles ichidan, godan, iku exception, irregulars, and adjectives', () => {
  const byId = (id: string) => CONJUGATION_WORDS.find((w) => w.id === id)!;

  // Ichidan: 食べる
  const taberu = conjugateWord(byId('v-taberu'));
  assert.equal(taberu['polite-present'].kana, 'たべます');
  assert.equal(taberu['polite-negative'].kana, 'たべません');
  assert.equal(taberu['te-form'].kana, 'たべて');

  // Godan exception: 行く -> 行って
  const iku = conjugateWord(byId('v-iku'));
  assert.equal(iku['polite-present'].kana, 'いきます');
  assert.equal(iku['te-form'].kana, 'いって');

  // Godan む -> んで (飲む) and ぐ -> いで (泳ぐ)
  assert.equal(conjugateWord(byId('v-nomu'))['te-form'].kana, 'のんで');
  assert.equal(conjugateWord(byId('v-oyogu'))['te-form'].kana, 'およいで');

  // Irregular 来る
  const kuru = conjugateWord(byId('v-kuru'));
  assert.equal(kuru['polite-present'].kana, 'きます');
  assert.equal(kuru['te-form'].kana, 'きて');

  // Irregular い-adjective いい
  const ii = conjugateWord(byId('a-ii'));
  assert.equal(ii['polite-present'].kana, 'いいです');
  assert.equal(ii['polite-negative'].kana, 'よくないです');
  assert.equal(ii['polite-past'].kana, 'よかったです');
  assert.equal(ii['te-form'].kana, 'よくて');

  // な-adjective 静か
  const shizuka = conjugateWord(byId('na-shizuka'));
  assert.equal(shizuka['polite-negative'].kana, 'しずかじゃないです');
  assert.equal(shizuka['te-form'].kana, 'しずかで');

  const drill = buildConjugationDrill('te-form', 8);
  assert.equal(drill.length, 8);
  assert.ok(drill.every((q) => q.targetForm.formId === 'te-form' && q.options.length === 4));
});

test('all Kanji radical families resolve 100% of members to valid Kanji entries', () => {
  assert.equal(KANJI_RADICAL_FAMILIES.length, 12);
  for (const family of KANJI_RADICAL_FAMILIES) {
    const resolved = resolveRadicalMembers(family, {});
    assert.equal(
      resolved.length,
      family.members.length,
      `Every member in radical family ${family.id} must exist in Kanji 1-4`
    );
  }
});

test('romajiToKana converts hiragana, katakana, sokuon, n, combos, and long vowels accurately', () => {
  assert.equal(romajiToKana('sakura', 'hiragana', true), 'さくら');
  assert.equal(romajiToKana('kitte', 'hiragana', true), 'きって');
  assert.equal(romajiToKana('matcha', 'hiragana', true), 'まっちゃ');
  assert.equal(romajiToKana('shinkansen', 'hiragana', true), 'しんかんせん');
  assert.equal(romajiToKana('gakkou', 'hiragana', true), 'がっこう');
  assert.equal(romajiToKana('ko-hi-', 'katakana', true), 'コーヒー');
  assert.equal(romajiToKana('ra-men', 'katakana', true), 'ラーメン');
  assert.equal(romajiToKana('chiketto', 'katakana', true), 'チケット');

  // Verify every dictation item round-trips cleanly from its romaji hint!
  for (const item of DICTATION_ITEMS) {
    assert.equal(
      romajiToKana(item.romaji, item.script, true),
      item.kana,
      `Dictation item ${item.id} (${item.romaji}) should convert to ${item.kana}`
    );
  }

  assert.deepEqual(splitKanaMorae('まっちゃ'), ['ま', 'っ', 'ちゃ']);
  const tiles = buildTileBank('コーヒー', 'katakana', 2);
  assert.ok(tiles.includes('コ') && tiles.includes('ー') && tiles.includes('ヒ'));
});

test('custom decks validation, printable rows, and JSON backup round-trip work', () => {
  assert.equal(validateNewDeck('   ').ok, false);
  assert.equal(validateNewDeck('My Travel Deck').ok, true);
  assert.equal(validateNewCard('', 'hello').ok, false);
  assert.equal(validateNewCard('こんにちは', '').ok, false);
  assert.equal(validateNewCard('こんにちは', 'hello').ok, true);

  const printable = buildPrintableRowsFromPhase('hiragana', 'all', 10);
  assert.equal(printable.length, 10);
  assert.equal(printable[0].char, 'あ');

  const starter = createStarterTravelDeck();
  const payload = createBackupPayload({
    mastery: {},
    starred: [],
    stats: createDefaultStats(),
    preferences: { ...DEFAULT_PREFERENCES },
    customDecks: [starter],
  });

  const parsed = parseAndValidateBackup(JSON.stringify(payload));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.customDecks?.length, 1);
    assert.equal(parsed.data.customDecks?.[0].name, starter.name);

    const merged = mergeBackupData(
      {
        mastery: {},
        starred: [],
        stats: createDefaultStats(),
        preferences: { ...DEFAULT_PREFERENCES },
        customDecks: [],
      },
      parsed.data,
      'merge'
    );
    assert.equal(merged.customDecks?.length, 1);
    assert.equal(merged.customDecks?.[0].cards.length, starter.cards.length);
  }
});
