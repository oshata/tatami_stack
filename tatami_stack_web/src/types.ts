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

export interface KanjiExampleWord {
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
}

export interface WordBreakdownPiece {
  kana: string;
  romaji: string;
  meaning?: string;
}

export interface FuriganaSegment {
  text: string;
  reading?: string;
}

export type WordDeckId =
  | 'hiragana-everyday'
  | 'hiragana-food-nature'
  | 'katakana-loanwords'
  | 'katakana-culture-travel'
  | 'kanji-compounds'
  | 'everyday-sentences';

export type WordScriptType = 'hiragana' | 'katakana' | 'kanji' | 'sentence';

export interface WordReadingItem {
  id: string;
  word: string;
  romaji: string;
  meaning: string;
  deckId: WordDeckId;
  script: WordScriptType;
  hint: string;
  breakdown: WordBreakdownPiece[];
  furigana?: FuriganaSegment[];
}

export interface WordReadingDeck {
  id: WordDeckId;
  name: string;
  subtitle: string;
  script: WordScriptType;
  sampleWord: string;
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
  phase?: Phase;
}

export interface StudyDeckEntry {
  phase: Phase;
  item: Character | KanjiCharacter;
}

export interface StudyGroup {
  id: string;
  name: string;
  range: [number, number];
}

export type MasteryStatus = 'unseen' | 'learning' | 'mastered';

export type MasteryMap = Record<string, MasteryStatus>;

export interface CharacterPerformance {
  correct: number;
  wrong: number;
  lastMissedAt?: string;
}

export type PerformanceMap = Record<string, CharacterPerformance>;

export interface SrsCardState {
  intervalDays: number;
  nextReviewDate: string;
  reviews: number;
}

export type SrsMap = Record<string, SrsCardState>;

export type NotesMap = Record<string, string>;

export type QuizDirection = 'standard' | 'reverse' | 'typing' | 'listening' | 'writing';

export interface QuizConfig {
  group: StudyGroup | 'all' | 'learning' | 'starred';
  direction: QuizDirection;
  questionCount: number | 'all';
  timedSprint?: boolean;
}

export interface QuizQuestion {
  item: Character | KanjiCharacter;
  itemPhase: Phase;
  prompt: string;
  promptSubtext?: string;
  correctAnswer: string;
  options: string[];
  direction: QuizDirection;
}

export interface MissedQuizItem {
  item: Character | KanjiCharacter;
  itemPhase: Phase;
  prompt: string;
  selectedAnswer: string;
  correctAnswer: string;
  direction: QuizDirection;
}

export type BrushSize = 'fine' | 'medium' | 'bold';

export type BrushColor = '#FF3366' | '#E2DFD8' | '#6482FF' | '#E6B84C';

export type SpeechRate = 0.7 | 0.9 | 1.0;

export type AppTheme = 'obsidian' | 'washi' | 'matcha' | 'indigo';

export interface StudyPreferences {
  shuffle: boolean;
  autoPlayAudio: boolean;
  memoryMode: boolean;
  showGrid: boolean;
  showStrokeOrder: boolean;
  brushSize: BrushSize;
  brushColor: BrushColor;
  dailyGoal: number;
  speechRate: SpeechRate;
  voiceURI: string;
  showFurigana: boolean;
  theme?: AppTheme;
  zenMode?: boolean;
}

export interface StudyStats {
  streakDays: number;
  lastStudyDate: string | null;
  todayDate: string;
  todayReviews: number;
  totalReviews: number;
  dailyHistory?: Record<string, number>;
  sprintBestScore?: number;
  matchingBestTimes?: Record<string, number>;
  typingArcadeBestScores?: Record<string, number>;
  completedStories?: string[];
}

export interface SessionSummaryData {
  title: string;
  reviewedCount: number;
  masteredCount: number;
  learningCount: number;
  entries: StudyDeckEntry[];
}

export interface CustomCard {
  id: string;
  front: string;
  reading: string;
  romaji: string;
  meaning: string;
  note?: string;
}

export interface CustomDeck {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  cards: CustomCard[];
}

export interface RecentDestination {
  id: string;
  label: string;
  kind: 'phase' | 'studio';
  target: string;
  visitedAt: string;
}

export interface ProgressBackupV1 {
  version: 1;
  app: 'tatami-stack';
  exportedAt: string;
  mastery: MasteryMap;
  starred: string[];
  stats: StudyStats;
  preferences: StudyPreferences;
  srs?: SrsMap;
  notes?: NotesMap;
  performance?: PerformanceMap;
  customDecks?: CustomDeck[];
  pinnedStudios?: string[];
  recentDestinations?: RecentDestination[];
}
