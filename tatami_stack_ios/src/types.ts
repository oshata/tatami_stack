
export type Phase = 'hiragana' | 'katakana' | 'kanji1' | 'kanji2' | 'kanji3' | 'kanji4';

export interface StrokePoint {
  x: number;
  y: number;
  label: string;
}

export interface Character {
  char: string;
  romaji: string;
  hint: string;
  strokeOrder?: StrokePoint[];
}

export interface KanjiCharacter extends Character {
  meaning: string;
  kunyomi: string;
  onyomi: string;
}

export interface FlashcardItem extends Partial<KanjiCharacter> {
  id?: string;
  type?: 'vocabulary' | 'grammar' | 'character';
  word?: string;
  question?: string;
  answer?: string;
  reading?: string;
  mnemonic?: string;
  strokeCount?: number;
}

export interface StudyGroup {
  id: string;
  name: string;
  range: [number, number];
}
