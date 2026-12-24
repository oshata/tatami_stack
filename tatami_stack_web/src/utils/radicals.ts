import { KanjiCharacter, MasteryMap, Phase, StudyDeckEntry } from '../types';
import { getMasteryStatus, PHASE_META } from './studyEngine';

export interface RadicalMemberNote {
  char: string;
  breakdown: string;
}

export interface KanjiRadicalFamily {
  id: string;
  radical: string;
  variant?: string;
  name: string;
  meaning: string;
  explanation: string;
  members: RadicalMemberNote[];
}

export interface ResolvedRadicalMember {
  entry: StudyDeckEntry;
  kanji: KanjiCharacter;
  breakdown: string;
  status: 'unseen' | 'learning' | 'mastered';
}

const KANJI_PHASES: Phase[] = ['kanji1', 'kanji2', 'kanji3', 'kanji4'];

export const KANJI_RADICAL_FAMILIES: KanjiRadicalFamily[] = [
  {
    id: 'rad-sun',
    radical: '日',
    name: 'Sun & Day',
    meaning: 'Light, daylight, time',
    explanation:
      'Characters containing 日 (sun) almost always connect to sunlight, seasons, clarity, or passing time.',
    members: [
      { char: '日', breakdown: 'Sun / day itself' },
      { char: '時', breakdown: '日 (sun) + 寺 (temple) → time measured by sun' },
      { char: '早', breakdown: '日 (sun) + 十 (horizon) → early morning' },
      { char: '春', breakdown: 'Three sprouts + 日 (sun) → spring warmth' },
      { char: '間', breakdown: '門 (gate) + 日 (sun) → light between gates' },
      { char: '白', breakdown: 'A ray above 日 (sun) → pure white light' },
      { char: '書', breakdown: 'Brush above 日/曰 (spoken words) → write' },
    ],
  },
  {
    id: 'rad-person',
    radical: '人',
    variant: '亻',
    name: 'Person & Action',
    meaning: 'Human, posture, doing',
    explanation:
      'On the left side of a kanji, 人 compresses into 亻 (ninben), signaling human states or actions.',
    members: [
      { char: '人', breakdown: 'A person walking' },
      { char: '休', breakdown: '亻 (person) + 木 (tree) → resting by a tree' },
      { char: '作', breakdown: '亻 (person) + 乍 → making / crafting' },
      { char: '体', breakdown: '亻 (person) + 本 (root/origin) → body' },
      { char: '働', breakdown: '亻 (person) + 動 (move) → working' },
      { char: '会', breakdown: 'Roof over people gathering → meet' },
      { char: '今', breakdown: 'Roof gathering the present moment → now' },
      { char: '入', breakdown: 'Stepping inside → enter' },
    ],
  },
  {
    id: 'rad-tree',
    radical: '木',
    name: 'Tree & Plants',
    meaning: 'Wood, timber, plants',
    explanation:
      '木 represents a tree with trunk, branches, and roots—appearing in buildings, nature, and plant foods.',
    members: [
      { char: '木', breakdown: 'Tree / wood itself' },
      { char: '休', breakdown: '亻 (person) + 木 (tree) → rest in the shade' },
      { char: '校', breakdown: '木 (wood) + 交 (cross/exchange) → school' },
      { char: '新', breakdown: '立 + 木 (tree) + 斤 (axe) → freshly cut / new' },
      { char: '来', breakdown: 'Grain/tree with shoots → come' },
      { char: '茶', breakdown: '艹 (grass) + roof + 木 (wood) → tea plant' },
      { char: '米', breakdown: 'Grains radiating around wood/stalk → rice' },
    ],
  },
  {
    id: 'rad-water',
    radical: '水',
    variant: '氵 / 雨',
    name: 'Water & Weather',
    meaning: 'Rivers, ocean, rain, ice',
    explanation:
      'Three water droplets on the left (氵) or the rain crown (雨) immediately signal liquid or weather.',
    members: [
      { char: '水', breakdown: 'Flowing water' },
      { char: '川', breakdown: 'Three streams of a river' },
      { char: '海', breakdown: '氵 (water) + 毎 (every/mother) → sea' },
      { char: '漢', breakdown: '氵 (water) + Han river → China / Kanji' },
      { char: '雨', breakdown: 'Drops falling from a cloud → rain' },
      { char: '雪', breakdown: '雨 (rain) + sweepable broom → snow' },
      { char: '冬', breakdown: 'Two ice drops at the bottom → winter' },
    ],
  },
  {
    id: 'rad-mouth',
    radical: '口',
    variant: '言',
    name: 'Mouth & Speech',
    meaning: 'Voice, words, opening',
    explanation:
      '口 (mouth) and 言 (words rising from a mouth) anchor verbs of speaking, reading, and knowing.',
    members: [
      { char: '口', breakdown: 'Open mouth / entrance' },
      { char: '言', breakdown: 'Sound waves above 口 (mouth) → say' },
      { char: '話', breakdown: '言 (words) + 舌 (tongue) → speak' },
      { char: '読', breakdown: '言 (words) + 売 → read aloud' },
      { char: '古', breakdown: '十 (ten) + 口 (mouths) → old stories' },
      { char: '右', breakdown: 'Hand + 口 (mouth) → right hand' },
      { char: '知', breakdown: '矢 (arrow) + 口 (mouth) → know swiftly' },
      { char: '高', breakdown: 'Tower with openings (口) → tall / expensive' },
    ],
  },
  {
    id: 'rad-hand',
    radical: '手',
    variant: '扌',
    name: 'Hand & Effort',
    meaning: 'Holding, tools, strength',
    explanation:
      'On the left side, 手 becomes 扌 (tehen), pointing to physical actions done with the hands.',
    members: [
      { char: '手', breakdown: 'Hand with fingers' },
      { char: '持', breakdown: '扌 (hand) + 寺 (temple) → hold / have' },
      { char: '左', breakdown: 'Hand + 工 (tool) → left' },
      { char: '右', breakdown: 'Hand + 口 (mouth) → right' },
      { char: '友', breakdown: 'Two hands reaching out → friend' },
      { char: '勉', breakdown: 'Exerting 力 (power) → endeavor / study' },
    ],
  },
  {
    id: 'rad-field',
    radical: '田',
    name: 'Field & Land',
    meaning: 'Rice paddy, town, farming',
    explanation:
      'A neat four-square rice field (田) appears in rural life, geography, and even mental reflection.',
    members: [
      { char: '田', breakdown: 'Divided rice field' },
      { char: '男', breakdown: '田 (field) + 力 (strength) → man' },
      { char: '町', breakdown: '田 (field) + 丁 (street) → town' },
      { char: '思', breakdown: '田 (brain/field) + 心 (heart) → think' },
      { char: '魚', breakdown: 'Scales shaped like 田 + tail → fish' },
      { char: '黒', breakdown: 'Window/field darkened by fire below → black' },
    ],
  },
  {
    id: 'rad-road',
    radical: '辶',
    variant: '彳 / 足',
    name: 'Road & Movement',
    meaning: 'Walking, distance, travel',
    explanation:
      'The road wrap (辶), double-step (彳), and foot (足) show motion, distance, and going places.',
    members: [
      { char: '道', breakdown: '辶 (road) + 首 (head/lead) → street / way' },
      { char: '近', breakdown: '辶 (road) + 斤 (axe) → near' },
      { char: '遠', breakdown: '辶 (road) + long robes → far' },
      { char: '行', breakdown: 'Crossroads → go' },
      { char: '後', breakdown: '彳 (step) + trailing behind → after / back' },
      { char: '待', breakdown: '彳 (step) + 寺 (temple) → wait' },
      { char: '走', breakdown: 'Earth + running feet → run' },
      { char: '足', breakdown: 'Knee + foot → leg / foot' },
    ],
  },
  {
    id: 'rad-roof',
    radical: '宀',
    variant: '門 / 广',
    name: 'Roof, Gate & Place',
    meaning: 'Buildings, spaces, enclosures',
    explanation:
      'Roof canopies (宀 / 广), gates (門), and borders (囗) frame indoor spaces, shops, and nations.',
    members: [
      { char: '安', breakdown: '宀 (roof) + 女 (woman) → peaceful / cheap' },
      { char: '字', breakdown: '宀 (roof) + 子 (child) → written character' },
      { char: '学', breakdown: 'Roof over 子 (child) → study' },
      { char: '空', breakdown: '穴 (cave/roof) + 工 → sky / empty' },
      { char: '店', breakdown: '广 (shelter) + 占 → shop' },
      { char: '間', breakdown: '門 (gate) + 日 (sun) → between / interval' },
      { char: '聞', breakdown: '門 (gate) + 耳 (ear) → listen / hear' },
      { char: '国', breakdown: '囗 (border) + 玉 (jewel) → country' },
    ],
  },
  {
    id: 'rad-family',
    radical: '女',
    variant: '子 / 父',
    name: 'Family & Kin',
    meaning: 'Home, parents, children',
    explanation:
      'Core kinship pictographs appear directly in family words and combine into school and character kanji.',
    members: [
      { char: '女', breakdown: 'Woman' },
      { char: '母', breakdown: 'Mother nurturing' },
      { char: '父', breakdown: 'Father' },
      { char: '子', breakdown: 'Child' },
      { char: '毎', breakdown: 'Person + 母 (mother) → every (day)' },
      { char: '安', breakdown: 'Roof + 女 (woman) → safe / inexpensive' },
      { char: '字', breakdown: 'Roof + 子 (child) → character / letter' },
    ],
  },
  {
    id: 'rad-elements',
    radical: '火',
    variant: '土 / 山',
    name: 'Elements & Earth',
    meaning: 'Fire, soil, mountain, metal',
    explanation:
      'Classic natural elements power calendar days, colors, landscapes, and seasonal compounds.',
    members: [
      { char: '火', breakdown: 'Flames rising → fire' },
      { char: '秋', breakdown: '禾 (grain) + 火 (fire) → autumn harvest' },
      { char: '土', breakdown: 'Sprout in ground → earth / soil' },
      { char: '赤', breakdown: '土 (earth) + fire glow → red' },
      { char: '社', breakdown: 'Altar + 土 (earth) → shrine / company' },
      { char: '金', breakdown: 'Roof over nuggets → gold / money' },
      { char: '山', breakdown: 'Three mountain peaks' },
      { char: '出', breakdown: 'Two stacked peaks → exit / come out' },
    ],
  },
  {
    id: 'rad-senses',
    radical: '目',
    variant: '耳 / 心',
    name: 'Senses & Mind',
    meaning: 'Sight, hearing, heart',
    explanation:
      'Eye (目), ear (耳), and heart (心) build perception verbs and emotional or value concepts.',
    members: [
      { char: '目', breakdown: 'Eye with pupil' },
      { char: '見', breakdown: '目 (eye) + legs → see / look' },
      { char: '買', breakdown: 'Net over 貝 (shell/eye-shaped) → buy' },
      { char: '耳', breakdown: 'Ear' },
      { char: '聞', breakdown: '門 (gate) + 耳 (ear) → listen' },
      { char: '心', breakdown: 'Heart / spirit' },
      { char: '思', breakdown: '田 + 心 (heart) → think' },
      { char: '首', breakdown: 'Eyes + hair → neck / head' },
    ],
  },
];

export function findKanjiEntry(char: string): StudyDeckEntry | null {
  for (const phase of KANJI_PHASES) {
    const found = PHASE_META[phase].data.find((item) => item.char === char);
    if (found) {
      return { phase, item: found };
    }
  }
  return null;
}

export function resolveRadicalMembers(
  family: KanjiRadicalFamily,
  mastery: MasteryMap
): ResolvedRadicalMember[] {
  const result: ResolvedRadicalMember[] = [];
  for (const m of family.members) {
    const entry = findKanjiEntry(m.char);
    if (!entry) continue;
    result.push({
      entry,
      kanji: entry.item as KanjiCharacter,
      breakdown: m.breakdown,
      status: getMasteryStatus(mastery, entry.phase, entry.item.char),
    });
  }
  return result;
}
