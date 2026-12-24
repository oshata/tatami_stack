export type KanaScript = 'hiragana' | 'katakana';

const HIRAGANA_TABLE: Record<string, string> = {
  // 3-letter combos
  kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ',
  gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
  sha: 'しゃ', shu: 'しゅ', sho: 'しょ', sya: 'しゃ', syu: 'しゅ', syo: 'しょ', she: 'しぇ',
  ja: 'じゃ', ju: 'じゅ', jo: 'じょ', jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ', zya: 'じゃ', zyu: 'じゅ', zyo: 'じょ', je: 'じぇ',
  cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ', tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ', cya: 'ちゃ', cyu: 'ちゅ', cyo: 'ちょ', che: 'ちぇ',
  nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ',
  hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ',
  bya: 'びゃ', byu: 'びゅ', byo: 'びょ',
  pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ',
  mya: 'みゃ', myu: 'みゅ', myo: 'みょ',
  rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
  shi: 'し', chi: 'ち', tsu: 'つ',
  ltsu: 'っ', xtsu: 'っ',
  // Extended foreign sound combos (mainly katakana but mapped consistently)
  fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ',
  va: 'ゔぁ', vi: 'ゔぃ', vu: 'ゔ', ve: 'ゔぇ', vo: 'ゔぉ',
  wi: 'うぃ', we: 'うぇ',
  thi: 'てぃ', dhi: 'でぃ',
  // 2-letter syllables
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ',
  ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  sa: 'さ', si: 'し', su: 'す', se: 'せ', so: 'そ',
  za: 'ざ', zi: 'じ', ji: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  ta: 'た', ti: 'ち', tu: 'つ', te: 'て', to: 'と',
  da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  ha: 'は', hi: 'ひ', hu: 'ふ', fu: 'ふ', he: 'へ', ho: 'ほ',
  ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
  pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も',
  ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ',
  wa: 'わ', wo: 'を',
  nn: 'ん', "n'": 'ん',
  xa: 'ぁ', xi: 'ぃ', xu: 'ぅ', xe: 'ぇ', xo: 'ぉ',
  la: 'ぁ', li: 'ぃ', lu: 'ぅ', le: 'ぇ', lo: 'ぉ',
  xya: 'ゃ', xyu: 'ゅ', xyo: 'ょ',
  lya: 'ゃ', lyu: 'ゅ', lyo: 'ょ',
  // 1-letter vowels
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
};

const SOKUON_CONSONANTS = new Set([
  'k', 'g', 's', 'z', 'j', 't', 'd', 'c', 'h', 'f', 'b', 'p', 'm', 'y', 'r', 'w', 'v',
]);

const VOWELS = new Set(['a', 'i', 'u', 'e', 'o']);

export function hiraganaToKatakana(text: string): string {
  let out = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    // Hiragana block U+3041..U+3096 -> Katakana U+30A1..U+30F6
    if (code >= 0x3041 && code <= 0x3096) {
      out += String.fromCharCode(code + 0x60);
    } else {
      out += ch;
    }
  }
  return out;
}

export function katakanaToHiragana(text: string): string {
  let out = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 0x30a1 && code <= 0x30f6) {
      out += String.fromCharCode(code - 0x60);
    } else {
      out += ch;
    }
  }
  return out;
}

function toTargetScript(kana: string, script: KanaScript): string {
  return script === 'katakana' ? hiraganaToKatakana(kana) : kana;
}

/**
 * Converts Romaji text live into Hiragana or Katakana while preserving any already-entered kana.
 * When `finalize` is true (e.g. on submit), a trailing lone `n` becomes `ん`/`ン`.
 */
export function romajiToKana(
  input: string,
  script: KanaScript = 'hiragana',
  finalize: boolean = false
): string {
  const lower = input.toLowerCase();
  let result = '';
  let i = 0;

  while (i < lower.length) {
    const ch = lower[i];

    // Long vowel hyphen
    if (ch === '-') {
      result += 'ー';
      i += 1;
      continue;
    }

    // Ignore spaces in comparison-friendly live entry (keep non-ASCII kana intact)
    if (ch < 'a' || ch > 'z') {
      if (ch === "'") {
        i += 1;
        continue;
      }
      result += input[i];
      i += 1;
      continue;
    }

    // Special case: "tch" -> っ + ch (e.g. matcha -> まっちゃ)
    if (lower.startsWith('tch', i)) {
      result += toTargetScript('っ', script);
      i += 1;
      continue;
    }

    // Double consonant sokuon (kk, tt, pp, ss, cc, etc.), except nn
    if (
      i + 1 < lower.length &&
      lower[i] === lower[i + 1] &&
      SOKUON_CONSONANTS.has(lower[i])
    ) {
      result += toTargetScript('っ', script);
      i += 1;
      continue;
    }

    // Special case: Katakana "ti" -> ティ if in katakana and preceded by nothing special?
    // Keep standard Japanese IME: "ti" -> ち/チ, "thi" -> てぃ/ティ.

    // Check longest romaji match (4 -> 3 -> 2 -> 1)
    let matched = false;
    for (const len of [4, 3, 2, 1]) {
      if (i + len <= lower.length) {
        const slice = lower.slice(i, i + len);
        // Do not eagerly consume "n" unless it's "nn" or "n'"
        if (slice === 'n') continue;
        const mapped = HIRAGANA_TABLE[slice];
        if (mapped) {
          result += toTargetScript(mapped, script);
          i += len;
          matched = true;
          break;
        }
      }
    }

    if (matched) continue;

    // Handle 'n'
    if (ch === 'n') {
      const next = lower[i + 1];
      if (!next) {
        result += finalize ? toTargetScript('ん', script) : 'n';
        i += 1;
        continue;
      }
      if (next === "'") {
        result += toTargetScript('ん', script);
        i += 2;
        continue;
      }
      if (!VOWELS.has(next) && next !== 'y' && next !== 'n') {
        // n before a consonant (e.g., shinkansen, senpai, konbanwa) -> ん
        result += toTargetScript('ん', script);
        i += 1;
        continue;
      }
    }

    // Unfinished buffer character (e.g. user typed 'k' waiting for 'a')
    result += ch;
    i += 1;
  }

  return result;
}

export function splitKanaMorae(word: string): string[] {
  const SMALL = new Set(['ゃ', 'ゅ', 'ょ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ', 'ャ', 'ュ', 'ョ', 'ァ', 'ィ', 'ゥ', 'ェ', 'ォ']);
  const pieces: string[] = [];
  for (const ch of word) {
    if (SMALL.has(ch) && pieces.length > 0) {
      pieces[pieces.length - 1] += ch;
    } else {
      pieces.push(ch);
    }
  }
  return pieces;
}

const HIRAGANA_DISTRACTORS = ['あ', 'い', 'う', 'か', 'き', 'く', 'さ', 'し', 'す', 'た', 'ち', 'つ', 'っ', 'て', 'と', 'な', 'に', 'の', 'は', 'ま', 'み', 'ら', 'り', 'る', 'ん', 'が', 'ざ', 'だ', 'ば', 'ぱ'];
const KATAKANA_DISTRACTORS = ['ア', 'イ', 'ウ', 'カ', 'キ', 'ク', 'サ', 'シ', 'ス', 'タ', 'チ', 'ツ', 'ッ', 'テ', 'ト', 'ナ', 'ニ', 'ノ', 'ハ', 'マ', 'ミ', 'ラ', 'リ', 'ル', 'ン', 'ー', 'ガ', 'ジ', 'ド', 'パ', 'ビ'];

export function buildTileBank(target: string, script: KanaScript, seed: number = 0): string[] {
  const required = splitKanaMorae(target);
  const pool = script === 'katakana' ? KATAKANA_DISTRACTORS : HIRAGANA_DISTRACTORS;
  const extras: string[] = [];
  const used = new Set(required);
  let cursor = (seed * 7 + target.length * 3) % pool.length;
  while (extras.length < 5) {
    const candidate = pool[cursor % pool.length];
    if (!used.has(candidate)) {
      extras.push(candidate);
      used.add(candidate);
    }
    cursor += 3;
    if (cursor > pool.length * 4) break;
  }

  const combined = [...required, ...extras];
  // Deterministic Fisher-Yates shuffle based on seed
  let s = seed + 17;
  for (let i = combined.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }
  return combined;
}
