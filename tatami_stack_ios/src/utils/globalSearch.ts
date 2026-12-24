import { CustomDeck, KanjiCharacter, Phase } from '../types';
import { PHASE_META, PHASE_ORDER } from './studyEngine';
import { WORD_READING_ITEMS } from '../data/wordReading';
import { PARTICLE_CARDS } from '../data/particles';
import { KANJI_RADICAL_FAMILIES } from './radicals';
import { CONJUGATION_WORDS } from './conjugation';
import { DIALOGUE_SCENARIOS } from '../data/dialogues';
import { STROKE_CHARACTERS } from '../data/strokePaths';
import { MINIMAL_PAIRS } from '../data/pitchAccent';
import { SPEECH_EXPRESSIONS } from '../data/speechRegisters';
import { GRADED_STORIES } from '../data/gradedStories';
import { SURVIVAL_PHRASES } from '../data/survivalPhrases';
import { GRAMMAR_PATTERNS } from '../data/grammarPatterns';
import { COUNTER_GROUPS } from '../data/countersLab';
import { LISTENING_TRACKS } from '../data/listeningLab';

export type SearchResultKind =
  | 'character'
  | 'word'
  | 'particle'
  | 'radical'
  | 'conjugation'
  | 'custom'
  | 'studio';

export interface GlobalSearchResult {
  id: string;
  kind: SearchResultKind;
  primary: string;
  secondary: string;
  meta: string;
  speechText?: string;
  action:
    | { type: 'character'; phase: Phase; char: string }
    | { type: 'view'; view: string };
}

const STUDIO_SHORTCUTS: Array<{
  id: string;
  title: string;
  keywords: string;
  subtitle: string;
  view: string;
}> = [
  { id: 'st-dialogues', title: 'Travel Dialogues', keywords: 'konbini cafe train hotel restaurant conversation roleplay', subtitle: '7 real-world Japanese conversations', view: 'dialogues' },
  { id: 'st-stroke', title: 'Stroke-Order Coach', keywords: 'stroke order animator drawing trace calligraphy writing', subtitle: 'Animated stroke playback & guided tracing', view: 'stroke-coach' },
  { id: 'st-sentence', title: 'Sentence Builder', keywords: 'sentence tiles grammar order sov assembly', subtitle: 'Assemble Japanese sentences with word tiles', view: 'sentence-builder' },
  { id: 'st-pitch', title: 'Pitch Accent & Ear Trainer', keywords: 'pitch accent minimal pairs long vowel sokuon audio ear', subtitle: 'High/low pitch diagrams & ear quiz', view: 'pitch-accent' },
  { id: 'st-register', title: 'Polite vs. Casual Speech Lab', keywords: 'keigo casual polite formal desu masu speech register', subtitle: 'Compare Casual, Polite, and Formal Japanese', view: 'speech-registers' },
  { id: 'st-numbers', title: 'Numbers, Time & Counters', keywords: 'clock time counters days week yen number', subtitle: 'Interactive clock, 0–99,999 & 6 counters', view: 'numbers-time' },
  { id: 'st-conj', title: 'Verb & Adjective Conjugation', keywords: 'verb adjective te form past negative godan ichidan', subtitle: 'Rules & drills for N5 verbs and adjectives', view: 'conjugation' },
  { id: 'st-radicals', title: 'Kanji Radicals Explorer', keywords: 'radical components kanji family parts', subtitle: '12 radical families wired to flashcards', view: 'radicals' },
  { id: 'st-dictation', title: 'Listening Dictation & IME', keywords: 'typing dictation romaji kana ime listening', subtitle: 'Hear words & spell with live Romaji-to-Kana', view: 'dictation' },
  { id: 'st-words', title: 'Real Word & Sentence Reading', keywords: 'reading furigana vocabulary compounds sentences', subtitle: 'Everyday words & sentences with furigana', view: 'word-reading' },
  { id: 'st-matching', title: 'Matching Pairs Speed Board', keywords: 'game matching speed memory pairs', subtitle: '4×3 and 4×4 matching board', view: 'matching' },
  { id: 'st-bridge', title: 'Kana Bridge (Hiragana ↔ Katakana)', keywords: 'bridge hiragana katakana pairs', subtitle: 'Side-by-side Kana conversion trainer', view: 'kana-bridge' },
  { id: 'st-particles', title: 'Particles & Phrases', keywords: 'wa ga wo ni de e particle grammar', subtitle: 'Master は, が, を, に, で, へ', view: 'particles' },
  { id: 'st-stories', title: 'Graded Short Stories', keywords: 'stories reader beginner reading furigana comprehension glossary', subtitle: '6 mini-stories with tap-to-define glossary & audio', view: 'graded-stories' },
  { id: 'st-phrasebook', title: 'Japan Survival Phrasebook', keywords: 'travel phrasebook shadowing staff dining train hotel emergency konbini', subtitle: '30 travel phrases with Show-to-Staff & shadowing loop', view: 'phrasebook' },
  { id: 'st-grammar', title: 'N5 Grammar Patterns Studio', keywords: 'grammar n5 jlpt patterns tai tekudasai teiru kara quiz', subtitle: '16 core JLPT N5 patterns with formulas & 10-question drill', view: 'grammar-patterns' },
  { id: 'st-arcade', title: 'Kana & Word Typing Arcade', keywords: 'typing arcade game romaji falling cards hiragana katakana speed', subtitle: 'Fast-paced falling-card Romaji typing challenge', view: 'typing-arcade' },
  { id: 'st-writing-quiz', title: 'Draw-from-Memory Writing Quiz', keywords: 'writing quiz memory draw blank canvas stroke recall test', subtitle: 'Write Kana & N5 Kanji from memory with stroke grading', view: 'writing-quiz' },
  { id: 'st-counters-lab', title: 'Japanese Counters Lab', keywords: 'counters tsu nin hon mai hiki hai dai satsu sanbon ippai rendaku sokuon', subtitle: '8 everyday counters with sound-change rules & shop drill', view: 'counters-lab' },
  { id: 'st-listening-lab', title: 'Listening & Audio Shadowing Lab', keywords: 'listening shadowing audio comprehension train cafe weather konbini', subtitle: '6 real-life spoken Japanese clips with layered transcripts', view: 'listening-lab' },
  { id: 'st-ime-typing', title: 'Japanese IME & Sentence Typing Lab', keywords: 'ime typing ime keyboard typing sokuon double consonant kitte romaji kpm phrases', subtitle: 'Real Japanese keyboard rules & live kana typing speed lab', view: 'ime-typing' },
  { id: 'st-custom', title: 'Custom Decks & Printable Sheets', keywords: 'custom deck flashcards print worksheet pdf writing sheet', subtitle: 'Personal decks & pen-and-paper tracing sheets', view: 'custom-decks' },
  { id: 'st-insights', title: 'Insights & Activity Heatmap', keywords: 'stats analytics heatmap trouble spots progress', subtitle: 'Accuracy breakdown & 12-week heatmap', view: 'insights' },
];

export function searchAppContent(
  rawQuery: string,
  customDecks: CustomDeck[] = [],
  kindFilter: SearchResultKind | 'all' = 'all',
  limit = 24
): GlobalSearchResult[] {
  const q = rawQuery.trim().toLowerCase();
  const results: Array<{ score: number; item: GlobalSearchResult }> = [];

  const addIfMatches = (
    kind: SearchResultKind,
    haystack: string[],
    item: GlobalSearchResult
  ) => {
    if (kindFilter !== 'all' && kindFilter !== kind) return;
    if (!q) {
      if (kind === 'studio') results.push({ score: 50, item });
      return;
    }

    let bestScore = 0;
    for (const rawField of haystack) {
      if (!rawField) continue;
      const field = rawField.toLowerCase();
      if (!field) continue;
      if (field === q) {
        bestScore = Math.max(bestScore, 100);
      } else if (field.startsWith(q)) {
        bestScore = Math.max(bestScore, 80);
      } else if (field.includes(q)) {
        bestScore = Math.max(bestScore, 55);
      }
    }

    if (bestScore > 0) {
      results.push({ score: bestScore, item });
    }
  };

  // 1. Studios
  for (const s of STUDIO_SHORTCUTS) {
    addIfMatches(
      'studio',
      [s.title, s.subtitle, s.keywords],
      {
        id: s.id,
        kind: 'studio',
        primary: s.title,
        secondary: s.subtitle,
        meta: 'Studio',
        action: { type: 'view', view: s.view },
      }
    );
  }

  if (!q) {
    return results.slice(0, limit).map((r) => r.item);
  }

  // 2. Core Characters (Hiragana, Katakana, Kanji 1–4)
  for (const phase of PHASE_ORDER) {
    const meta = PHASE_META[phase];
    for (const item of meta.data) {
      const kanji = meta.isKanji ? (item as KanjiCharacter) : null;
      addIfMatches(
        'character',
        [
          item.char,
          item.romaji,
          kanji?.meaning ?? '',
          kanji?.onyomi ?? '',
          kanji?.kunyomi ?? '',
        ],
        {
          id: `char-${phase}-${item.char}`,
          kind: 'character',
          primary: item.char,
          secondary: kanji
            ? `${kanji.meaning} · ${kanji.kunyomi || kanji.onyomi || item.romaji}`
            : item.romaji,
          meta: meta.label,
          speechText: kanji?.kunyomi || item.char,
          action: { type: 'character', phase, char: item.char },
        }
      );
    }
  }

  // 3. Words & Sentences
  for (const w of WORD_READING_ITEMS) {
    addIfMatches(
      'word',
      [w.word, w.romaji, w.meaning, w.script],
      {
        id: `word-${w.id}`,
        kind: 'word',
        primary: w.word,
        secondary: `${w.meaning} (${w.romaji})`,
        meta: 'Reading Stack',
        speechText: w.word,
        action: { type: 'view', view: 'word-reading' },
      }
    );
  }

  // 4. Particles
  for (const p of PARTICLE_CARDS) {
    addIfMatches(
      'particle',
      [p.symbol, p.romaji, p.role, p.tip],
      {
        id: `particle-${p.id}`,
        kind: 'particle',
        primary: `${p.symbol} (${p.romaji})`,
        secondary: p.role,
        meta: 'Particles',
        speechText: p.examples[0]?.japanese || p.symbol,
        action: { type: 'view', view: 'particles' },
      }
    );
  }

  // 5. Kanji Radicals
  for (const rad of KANJI_RADICAL_FAMILIES) {
    addIfMatches(
      'radical',
      [
        rad.radical,
        rad.variant ?? '',
        rad.name,
        rad.meaning,
        rad.explanation,
        ...rad.members.map((m) => m.char),
      ],
      {
        id: `rad-${rad.id}`,
        kind: 'radical',
        primary: `${rad.radical} · ${rad.name}`,
        secondary: `${rad.meaning} (${rad.members.map((m) => m.char).join(' ')})`,
        meta: 'Kanji Radical',
        action: { type: 'view', view: 'radicals' },
      }
    );
  }

  // 6. Conjugation words
  for (const cw of CONJUGATION_WORDS) {
    addIfMatches(
      'conjugation',
      [cw.dictionary, cw.kana, cw.romaji, cw.meaning, cw.wordClass, cw.classLabel],
      {
        id: `conj-${cw.id}`,
        kind: 'conjugation',
        primary: cw.dictionary,
        secondary: `${cw.meaning} (${cw.romaji})`,
        meta: 'Conjugation',
        speechText: cw.kana,
        action: { type: 'view', view: 'conjugation' },
      }
    );
  }

  // 7. Travel dialogues, stroke coach, pitch pairs, speech registers
  for (const d of DIALOGUE_SCENARIOS) {
    addIfMatches(
      'studio',
      [d.title, d.jpTitle, d.setting, d.summary],
      {
        id: `dlg-${d.id}`,
        kind: 'studio',
        primary: `${d.title} (${d.jpTitle})`,
        secondary: d.summary,
        meta: 'Travel Dialogue',
        action: { type: 'view', view: 'dialogues' },
      }
    );
  }

  for (const sc of STROKE_CHARACTERS) {
    addIfMatches(
      'studio',
      [sc.char, sc.reading, sc.meaning ?? '', 'stroke'],
      {
        id: `stroke-${sc.char}`,
        kind: 'studio',
        primary: `${sc.char} · Stroke Order`,
        secondary: `${sc.strokes.length} strokes · ${sc.reading}${sc.meaning ? ` (${sc.meaning})` : ''}`,
        meta: 'Stroke Coach',
        speechText: sc.char,
        action: { type: 'view', view: 'stroke-coach' },
      }
    );
  }

  for (const mp of MINIMAL_PAIRS) {
    addIfMatches(
      'word',
      [mp.title, mp.pair[0].jp, mp.pair[0].meaning, mp.pair[1].jp, mp.pair[1].meaning],
      {
        id: `pitch-${mp.id}`,
        kind: 'word',
        primary: mp.title,
        secondary: `${mp.pair[0].jp} (${mp.pair[0].meaning}) vs ${mp.pair[1].jp} (${mp.pair[1].meaning})`,
        meta: 'Pitch Accent',
        speechText: mp.pair[0].kana,
        action: { type: 'view', view: 'pitch-accent' },
      }
    );
  }

  for (const sr of SPEECH_EXPRESSIONS) {
    addIfMatches(
      'word',
      [sr.intent, sr.casual.jp, sr.polite.jp, sr.formal.jp, sr.polite.romaji],
      {
        id: `reg-${sr.id}`,
        kind: 'word',
        primary: sr.polite.jp,
        secondary: `${sr.intent} · Casual: ${sr.casual.jp}`,
        meta: 'Speech Register',
        speechText: sr.polite.kana,
        action: { type: 'view', view: 'speech-registers' },
      }
    );
  }

  for (const story of GRADED_STORIES) {
    addIfMatches(
      'studio',
      [story.title, story.jpTitle, story.summary, story.level],
      {
        id: `story-${story.id}`,
        kind: 'studio',
        primary: `${story.title} (${story.jpTitle})`,
        secondary: story.summary,
        meta: 'Graded Story',
        action: { type: 'view', view: 'graded-stories' },
      }
    );
  }

  for (const phrase of SURVIVAL_PHRASES) {
    addIfMatches(
      'word',
      [phrase.japanese, phrase.kana, phrase.romaji, phrase.english, phrase.category],
      {
        id: `phrase-${phrase.id}`,
        kind: 'word',
        primary: phrase.japanese,
        secondary: `${phrase.english} (${phrase.romaji})`,
        meta: 'Survival Phrasebook',
        speechText: phrase.kana,
        action: { type: 'view', view: 'phrasebook' },
      }
    );
  }

  for (const gp of GRAMMAR_PATTERNS) {
    addIfMatches(
      'particle',
      [gp.pattern, gp.reading, gp.meaning, gp.formula, gp.nuance],
      {
        id: `grammar-${gp.id}`,
        kind: 'particle',
        primary: gp.pattern,
        secondary: `${gp.meaning} · ${gp.formula}`,
        meta: 'N5 Grammar',
        speechText: gp.examples[0]?.kana || gp.pattern,
        action: { type: 'view', view: 'grammar-patterns' },
      }
    );
  }

  for (const cg of COUNTER_GROUPS) {
    addIfMatches(
      'word',
      [cg.suffix, cg.title, cg.usedFor, ...cg.quantities.map((q) => q.romaji)],
      {
        id: `counter-${cg.id}`,
        kind: 'word',
        primary: `${cg.suffix} · ${cg.title}`,
        secondary: cg.usedFor,
        meta: 'Counters Lab',
        speechText: cg.quantities[2]?.kana || cg.kanaSuffix,
        action: { type: 'view', view: 'counters-lab' },
      }
    );
  }

  for (const lt of LISTENING_TRACKS) {
    addIfMatches(
      'studio',
      [lt.title, lt.jpTitle, lt.setting, lt.summary],
      {
        id: `listen-${lt.id}`,
        kind: 'studio',
        primary: `${lt.title} (${lt.jpTitle})`,
        secondary: lt.summary,
        meta: 'Listening Lab',
        action: { type: 'view', view: 'listening-lab' },
      }
    );
  }

  // 8. Custom Decks & Cards
  for (const deck of customDecks) {
    addIfMatches(
      'custom',
      [deck.name, deck.description],
      {
        id: `cdeck-${deck.id}`,
        kind: 'custom',
        primary: deck.name,
        secondary: `${deck.cards.length} cards · ${deck.description || 'Custom deck'}`,
        meta: 'Custom Deck',
        action: { type: 'view', view: 'custom-decks' },
      }
    );
    for (const card of deck.cards) {
      addIfMatches(
        'custom',
        [card.front, card.reading, card.meaning, card.note ?? ''],
        {
          id: `ccard-${deck.id}-${card.id}`,
          kind: 'custom',
          primary: card.front,
          secondary: `${card.meaning}${card.reading ? ` · ${card.reading}` : ''}`,
          meta: `Deck: ${deck.name}`,
          speechText: card.reading || card.front,
          action: { type: 'view', view: 'custom-decks' },
        }
      );
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit).map((r) => r.item);
}
