import {
  HIRAGANA_DATA,
  KATAKANA_DATA,
  KANJI_1_DATA,
  KANJI_2_DATA,
  KANJI_3_DATA,
  KANJI_4_DATA,
} from '../data';
import { KANJIVG_VIEWBOX } from './kanjivgStrokes';
import {
  describeStrokeDirection,
  getAuthenticStrokesForGlyph,
} from '../utils/strokeVectors';

export type StrokeCategory = 'hiragana' | 'katakana' | 'kanji';

export const STROKE_VIEWBOX = KANJIVG_VIEWBOX;

export interface StrokeStep {
  d: string; // Authentic KanjiVG SVG path in 0..109 viewBox
  start: { x: number; y: number }; // 0..100 normalized percentage coords
  end: { x: number; y: number }; // 0..100 normalized percentage coords
  startRaw: { x: number; y: number }; // 0..109 viewBox coords
  endRaw: { x: number; y: number }; // 0..109 viewBox coords
  tip: string;
}

export interface StrokeCharacterData {
  char: string;
  reading: string;
  meaning?: string;
  category: StrokeCategory;
  strokes: StrokeStep[];
}

export interface TraceEvaluation {
  passed: boolean;
  score: number; // 0..100
  feedback: string;
}

/**
 * Curated hand-written coaching notes for popular beginner characters.
 * Any character or stroke without a curated override gets a clear directional coaching tip.
 */
const CURATED_TIPS: Record<string, string[]> = {
  あ: [
    'Short horizontal bar across the top, slightly rising.',
    'Gently curved vertical stroke down through the center.',
    'Loop down to the left, sweep up and around to finish at bottom right.',
  ],
  い: [
    'Left curved vertical stroke with a tiny upward flick at the bottom.',
    'Shorter right curve leaning gently inward.',
  ],
  う: [
    'Short tilted dash at the very top.',
    'Big ear-shaped arc sweeping right and curving down.',
  ],
  お: [
    'Horizontal bar across upper-left.',
    'Straight down, tight loop left, then big sweeping curve right.',
    'Finish with the floating dot on the upper-right.',
  ],
  か: [
    'Sweep across, curve down, and hook inward.',
    'Long diagonal slice through the first stroke.',
    'Curved tick mark on the right side.',
  ],
  し: ['Straight down then curve up right like a fishhook.'],
  つ: ['One smooth wave arching over and tucking under.'],
  の: ['Start top-center, sweep down-left, loop up over the top, and finish right.'],
  シ: [
    'Top-left dash angled mostly horizontally (compare with ツ!).',
    'Second dash directly below the first, aligned vertically.',
    'Key difference: sweep UPWARD from bottom-left to top-right!',
  ],
  ツ: [
    'Left dash angled vertically downward.',
    'Second dash beside the first across the top.',
    'Key difference: sweep DOWNWARD from top-right to bottom-left!',
  ],
  ソ: [
    'Steep downward tick on the upper-left.',
    'Sweep DOWNWARD from top-right to bottom-left.',
  ],
  ン: [
    'Horizontal-leaning dash on upper-left.',
    'Sweep UPWARD from bottom-left to top-right.',
  ],
  一: ['Always draw horizontal strokes cleanly from left to right.'],
  三: [
    'Top medium horizontal bar, left to right.',
    'Slightly shorter middle bar.',
    'Longest anchoring bottom bar.',
  ],
  日: [
    'Left vertical wall top-to-bottom.',
    'Top roof + right wall in ONE continuous corner stroke.',
    'Inner horizontal bar BEFORE closing the bottom.',
    'Rule: always close the bottom of a box LAST.',
  ],
  月: [
    'Left wall straight down, tapering slightly outward at bottom.',
    'Top + right wall in one stroke with a small inward hook.',
    'Upper inner horizontal bar.',
    'Lower inner horizontal bar.',
  ],
  木: [
    'Horizontal branches first, left to right.',
    'Central trunk straight down from top to bottom.',
    'Left root sweeping out from the center joint.',
    'Right root sweeping symmetrically to bottom-right.',
  ],
  山: [
    'Center peak FIRST when a character is symmetric.',
    'Left peak straight down then across the whole base in one stroke.',
    'Right peak straight down to anchor the base.',
  ],
  川: [
    'Left stream flowing down and curving slightly left.',
    'Shorter straight middle stream.',
    'Longest straight right stream.',
  ],
  火: [
    'Left spark flicking downward.',
    'Right spark curving inward.',
    'Central flame sweeping down to bottom-left.',
    'Right base leg sweeping out to bottom-right.',
  ],
  水: [
    'Central vertical spine first with a crisp bottom-left hook.',
    'Left wing: short bar right then sharp sweep down-left.',
    'Upper-right droplet slicing inward.',
    'Lower-right splash sweeping out to bottom-right.',
  ],
  人: [
    'Left leg sweeping smoothly from top-center to bottom-left.',
    'Right leg leaning against the left leg and sweeping outward.',
  ],
  口: [
    'Left wall slightly angled inward.',
    'Top and right wall in one stroke.',
    'Close the bottom left-to-right.',
  ],
  大: [
    'Outstretched arms horizontal bar first.',
    'Head and left leg sweeping cleanly down-left.',
    'Right leg sweeping out to balance.',
  ],
};

function buildCharacterEntry(
  char: string,
  reading: string,
  category: StrokeCategory,
  meaning?: string
): StrokeCharacterData | null {
  const resolved = getAuthenticStrokesForGlyph(char);
  if (resolved.length === 0) return null;

  const curated = CURATED_TIPS[char];
  const strokes: StrokeStep[] = resolved.map((st, idx) => ({
    d: st.d,
    start: st.start,
    end: st.end,
    startRaw: st.startRaw,
    endRaw: st.endRaw,
    tip: curated?.[idx] ?? describeStrokeDirection(st.start, st.end),
  }));

  return {
    char,
    reading,
    meaning,
    category,
    strokes,
  };
}

function buildAllStrokeCharacters(): StrokeCharacterData[] {
  const list: StrokeCharacterData[] = [];
  const seen = new Set<string>();

  // 1. All 46 core Hiragana (gojuon)
  for (const item of HIRAGANA_DATA.slice(0, 46)) {
    if (seen.has(item.char)) continue;
    const entry = buildCharacterEntry(item.char, item.romaji, 'hiragana');
    if (entry) {
      seen.add(item.char);
      list.push(entry);
    }
  }

  // 2. All 46 core Katakana (gojuon)
  for (const item of KATAKANA_DATA.slice(0, 46)) {
    if (seen.has(item.char)) continue;
    const entry = buildCharacterEntry(item.char, item.romaji, 'katakana');
    if (entry) {
      seen.add(item.char);
      list.push(entry);
    }
  }

  // 3. All unique N5 Kanji across Kanji 1–4
  const allKanji = [...KANJI_1_DATA, ...KANJI_2_DATA, ...KANJI_3_DATA, ...KANJI_4_DATA];
  for (const item of allKanji) {
    if (seen.has(item.char)) continue;
    const reading = [item.onyomi, item.kunyomi].filter(Boolean).join(' / ') || item.romaji;
    const entry = buildCharacterEntry(item.char, reading, 'kanji', item.meaning);
    if (entry) {
      seen.add(item.char);
      list.push(entry);
    }
  }

  return list;
}

export const STROKE_CHARACTERS: StrokeCharacterData[] = buildAllStrokeCharacters();

/**
 * Evaluates a user-drawn stroke (in 0..100 normalized coordinates) against a target StrokeStep.
 * Checks start proximity, end proximity, and direction alignment (prevents reversed strokes).
 */
export function evaluateDrawnStroke(
  drawnPoints: Array<{ x: number; y: number }>,
  target: StrokeStep
): TraceEvaluation {
  if (drawnPoints.length < 2) {
    return {
      passed: false,
      score: 0,
      feedback: 'Draw a full stroke from the glowing start dot to the arrow tip.',
    };
  }

  const userStart = drawnPoints[0];
  const userEnd = drawnPoints[drawnPoints.length - 1];

  const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    Math.hypot(a.x - b.x, a.y - b.y);

  const startDist = dist(userStart, target.start);
  const endDist = dist(userEnd, target.end);

  // Check if user drew the stroke backwards
  const reversedStartDist = dist(userStart, target.end);
  const reversedEndDist = dist(userEnd, target.start);
  const targetLen = dist(target.start, target.end);

  if (
    targetLen > 18 &&
    reversedStartDist + reversedEndDist + 14 < startDist + endDist
  ) {
    return {
      passed: false,
      score: 25,
      feedback: 'Reversed direction! Start at the glowing start dot and follow the stroke path.',
    };
  }

  // Score start and end proximity (generous tolerance for touch & mouse)
  const startScore = Math.max(0, 100 - Math.max(0, startDist - 8) * 2.4);
  const endScore = Math.max(0, 100 - Math.max(0, endDist - 10) * 2.2);
  const score = Math.round(startScore * 0.55 + endScore * 0.45);

  if (startDist > 34) {
    return {
      passed: false,
      score: Math.min(score, 52),
      feedback: 'Start closer to the glowing start dot.',
    };
  }

  if (endDist > 38) {
    return {
      passed: false,
      score: Math.min(score, 58),
      feedback: 'Follow the stroke all the way to the arrow tip.',
    };
  }

  if (score >= 78) {
    return { passed: true, score, feedback: 'Clean stroke! Moving to the next one.' };
  }
  if (score >= 58) {
    return { passed: true, score, feedback: 'Nice! Keep watching the start and finish points.' };
  }

  return {
    passed: false,
    score,
    feedback: 'Almost — trace along the highlighted guide line.',
  };
}
