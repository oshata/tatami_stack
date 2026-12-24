import type { ComponentType, ReactNode, SVGProps } from 'react';
import { StudioMeta } from '../utils/navigation';

export type StudioIconProps = SVGProps<SVGSVGElement>;
export type StudioIconComponent = ComponentType<StudioIconProps>;

function createIcon(
  displayName: string,
  renderContent: () => ReactNode
): StudioIconComponent {
  const Icon: StudioIconComponent = ({ className, ...props }) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-custom-studio-icon={displayName}
      className={className}
      {...props}
    >
      {renderContent()}
    </svg>
  );
  Icon.displayName = displayName;
  return Icon;
}

/** Traditional 4-mat tatami grid emblem for the Practice Studios nav & switcher */
export const TatamiStudiosIcon = createIcon('TatamiStudiosIcon', () => (
  <>
    <rect x="3" y="3" width="11" height="6" rx="1.4" fill="currentColor" fillOpacity={0.18} />
    <rect x="15.5" y="3" width="5.5" height="11" rx="1.4" />
    <rect x="10" y="15" width="11" height="6" rx="1.4" fill="currentColor" fillOpacity={0.18} />
    <rect x="3" y="10.5" width="5.5" height="10.5" rx="1.4" />
    <rect x="10.25" y="10.75" width="3.5" height="2.5" rx="0.6" fill="currentColor" stroke="none" />
  </>
));

/** Graded Short Stories — Unfurled Japanese scroll (emakimono) with tategaki lines */
const GradedStoriesIcon = createIcon('GradedStoriesIcon', () => (
  <>
    <rect x="6" y="5.5" width="12" height="13" fill="currentColor" fillOpacity={0.14} stroke="none" />
    <rect x="3" y="4" width="3" height="16" rx="1.2" fill="currentColor" fillOpacity={0.22} />
    <rect x="18" y="4" width="3" height="16" rx="1.2" fill="currentColor" fillOpacity={0.22} />
    <path d="M6 6h12M6 18h12" />
    <path d="M14.75 9v6M12 9v5.2M9.25 9v3.5" strokeWidth={1.6} />
  </>
));

/** Survival Phrasebook & Shadowing — Japan Torii pocket travel card */
const PhrasebookIcon = createIcon('PhrasebookIcon', () => (
  <>
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="currentColor" fillOpacity={0.14} />
    <path d="M7 9.2c2.8-1 7.2-1 10 0" strokeWidth={1.9} />
    <path d="M8 12h8" />
    <path d="M9.6 9.3V17M14.4 9.3V17M12 9.2V12" />
  </>
));

/** Travel Dialogues — Chochin paper lantern paired with a conversation bubble */
const DialoguesIcon = createIcon('DialoguesIcon', () => (
  <>
    <path d="M7.5 3.5V5M6 5.2h3M6 15.8h3M7.5 16v1.5" />
    <rect x="4" y="5.5" width="7" height="10" rx="3.2" fill="currentColor" fillOpacity={0.2} />
    <path d="M4.5 9h6M4.5 12h6" strokeWidth={1.3} opacity={0.75} />
    <path
      d="M12.5 9.5h5.2a2.8 2.8 0 0 1 2.8 2.8v2.2a2.8 2.8 0 0 1-2.8 2.8H16l-2.5 2.2v-2.2h-1a2.5 2.5 0 0 1-2.5-2.5"
      fill="currentColor"
      fillOpacity={0.14}
    />
    <circle cx="14.6" cy="13.5" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="17.4" cy="13.5" r="0.8" fill="currentColor" stroke="none" />
  </>
));

/** Real Word & Sentence Reading — Open tategaki book with vertical lines & furigana dots */
const WordReadingIcon = createIcon('WordReadingIcon', () => (
  <>
    <path
      d="M12 6.5c-2.4-1.5-5.8-1.8-8.5-1.2v12.8c2.7-.6 6.1-.3 8.5 1.2 2.4-1.5 5.8-1.8 8.5-1.2V5.3c-2.7-.6-6.1-.3-8.5 1.2Z"
      fill="currentColor"
      fillOpacity={0.14}
    />
    <path d="M12 6.5v12.8" />
    <path d="M15.2 9.2v6.6M17.8 9.2v4.8" strokeWidth={1.6} />
    <path d="M6.3 10h3M6.3 13.4h3" strokeWidth={1.6} />
    <circle cx="7.8" cy="7.8" r="0.75" fill="currentColor" stroke="none" />
  </>
));

/** Pitch Accent & Ear Trainer — Authentic Japanese pitch contour with high plateau & downstep */
const PitchAccentIcon = createIcon('PitchAccentIcon', () => (
  <>
    <path
      d="M4 16.5L8.5 8h6.5v8.5h5"
      fill="none"
      strokeWidth={1.9}
    />
    <path
      d="M8.5 8h6.5v8.5H8.5Z"
      fill="currentColor"
      fillOpacity={0.16}
      stroke="none"
    />
    <path d="M3 19.5h18" strokeWidth={1.2} opacity={0.35} />
    <circle cx="4" cy="16.5" r="1.6" fill="currentColor" stroke="none" />
    <circle cx="8.5" cy="8" r="1.6" fill="currentColor" stroke="none" />
    <circle cx="15" cy="8" r="1.6" fill="currentColor" stroke="none" />
    <circle cx="20" cy="16.5" r="1.6" fill="currentColor" stroke="none" />
  </>
));

/** Polite vs. Casual Speech Lab — Open Japanese sensu folding fan with register steps */
const SpeechRegistersIcon = createIcon('SpeechRegistersIcon', () => (
  <>
    <path
      d="M3.5 15.2a10.5 10.5 0 0 1 17 0L12 19.8l-8.5-4.6Z"
      fill="currentColor"
      fillOpacity={0.18}
    />
    <path d="M12 19.8L7.5 10.2M12 19.8V8.8M12 19.8l4.5-9.6" strokeWidth={1.5} />
    <path d="M9.2 5.4L12 3.5l2.8 1.9" strokeWidth={1.7} />
    <circle cx="12" cy="19.5" r="1.1" fill="currentColor" stroke="none" />
  </>
));

/** Listening & Audio Shadowing Lab — Acoustic waveform wrapped in a shadowing loop */
const ListeningLabIcon = createIcon('ListeningLabIcon', () => (
  <>
    <circle cx="12" cy="12" r="5.5" fill="currentColor" fillOpacity={0.12} stroke="none" />
    <path d="M4.8 11.2A7.5 7.5 0 0 1 17.6 6.8" />
    <path d="M15.4 6.8h2.5V4.3" />
    <path d="M19.2 12.8A7.5 7.5 0 0 1 6.4 17.2" />
    <path d="M8.6 17.2H6.1v2.5" />
    <path d="M9 10.5v3M12 8.5v7M15 10.5v3" strokeWidth={1.9} />
  </>
));

/** Listening Dictation — Sound waves channeling into a calligraphy stylus */
const DictationIcon = createIcon('DictationIcon', () => (
  <>
    <path d="M4 9a4.5 4.5 0 0 1 0 6" strokeWidth={1.8} />
    <path d="M7.2 7a7.2 7.2 0 0 1 0 10" strokeWidth={1.6} opacity={0.75} />
    <path
      d="M18.6 5.4l-6.4 6.4-1.2 3.8 3.8-1.2 6.4-6.4a1.8 1.8 0 0 0-2.6-2.6Z"
      fill="currentColor"
      fillOpacity={0.18}
    />
    <path d="M10.5 19.5h9.5" strokeWidth={1.8} />
  </>
));

/** N5 Grammar Patterns — Authentic Japanese kagikakko brackets 「〜」 formula frame */
const GrammarPatternsIcon = createIcon('GrammarPatternsIcon', () => (
  <>
    <rect x="6.5" y="6.5" width="11" height="11" rx="2.5" fill="currentColor" fillOpacity={0.14} stroke="none" />
    <path d="M9.5 4.5H4.5v5" strokeWidth={2} />
    <path d="M14.5 19.5h5v-5" strokeWidth={2} />
    <path d="M7.5 12.2c1.2-2.2 2.8-2.2 4.5 0s3.3 2.2 4.5 0" strokeWidth={2} />
    <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="6.5" cy="17.5" r="1.2" fill="currentColor" stroke="none" />
  </>
));

/** Kana & Word Typing Arcade — Falling kana tile dropping onto an arcade keycap */
const TypingArcadeIcon = createIcon('TypingArcadeIcon', () => (
  <>
    <path d="M10 2.8v1.8M14 2.2v2.4" strokeWidth={1.5} opacity={0.65} />
    <rect x="8.5" y="5.8" width="7" height="6" rx="1.5" fill="currentColor" fillOpacity={0.22} />
    <path d="M10.8 8.8h2.4" strokeWidth={1.6} />
    <rect x="3.5" y="14.5" width="17" height="6" rx="2" fill="currentColor" fillOpacity={0.16} />
    <path d="M7.5 17.5h9" strokeWidth={1.7} />
  </>
));

/** Sentence Builder — Word tiles snapping onto an SOV sentence rail */
const SentenceBuilderIcon = createIcon('SentenceBuilderIcon', () => (
  <>
    <path d="M3 19.5h18" strokeWidth={1.5} opacity={0.45} />
    <rect x="3" y="13.5" width="5.5" height="4.5" rx="1.2" fill="currentColor" fillOpacity={0.18} />
    <rect x="15.5" y="13.5" width="5.5" height="4.5" rx="1.2" fill="currentColor" fillOpacity={0.18} />
    <rect x="8.8" y="4" width="6.4" height="5.2" rx="1.4" fill="currentColor" fillOpacity={0.26} />
    <path d="M12 10.5v4.5M10.2 13.4l1.8 1.8 1.8-1.8" strokeWidth={1.7} />
  </>
));

/** Conjugation Lab — Verb root stem branching into polite / negative / te-form inflections */
const ConjugationIcon = createIcon('ConjugationIcon', () => (
  <>
    <rect x="3" y="8.2" width="6.2" height="7.6" rx="1.8" fill="currentColor" fillOpacity={0.22} />
    <path d="M9.5 10.5C12.5 10.5 12.8 6 16.5 6" />
    <path d="M9.5 12h7" />
    <path d="M9.5 13.5C12.5 13.5 12.8 18 16.5 18" />
    <circle cx="18.8" cy="6" r="1.9" fill="currentColor" fillOpacity={0.2} />
    <circle cx="18.8" cy="12" r="1.9" fill="currentColor" />
    <circle cx="18.8" cy="18" r="1.9" fill="currentColor" fillOpacity={0.2} />
  </>
));

/** Particles & Phrases — Two clause blocks joined by a central particle knot clasp */
const ParticlesIcon = createIcon('ParticlesIcon', () => (
  <>
    <rect x="2.8" y="7.5" width="5.8" height="9" rx="1.8" fill="currentColor" fillOpacity={0.18} />
    <rect x="15.4" y="7.5" width="5.8" height="9" rx="1.8" fill="currentColor" fillOpacity={0.18} />
    <circle cx="12" cy="12" r="3.4" fill="currentColor" fillOpacity={0.12} strokeWidth={1.9} />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
  </>
));

/** Numbers, Time & Counters — Clock dial paired with a Japanese soroban abacus row */
const NumbersTimeIcon = createIcon('NumbersTimeIcon', () => (
  <>
    <circle cx="12" cy="9.2" r="5.8" fill="currentColor" fillOpacity={0.16} />
    <path d="M12 6.2V9.2l2.4 1.4" strokeWidth={1.8} />
    <path d="M3.5 18.8h17" strokeWidth={1.6} />
    <path d="M7.5 16.8l1.6 2-1.6 2-1.6-2 1.6-2Z" fill="currentColor" stroke="none" />
    <path d="M12 16.8l1.6 2-1.6 2-1.6-2 1.6-2Z" fill="currentColor" stroke="none" />
    <path d="M16.5 16.8l1.6 2-1.6 2-1.6-2 1.6-2Z" fill="currentColor" stroke="none" />
  </>
));

/** Japanese Counters Lab — Three classic Japanese counted forms: 本 cylinder, 枚 sheet, 杯 cup */
const CountersLabIcon = createIcon('CountersLabIcon', () => (
  <>
    <path d="M3 19.5h18" strokeWidth={1.5} opacity={0.45} />
    {/* Tall long object (本) */}
    <rect x="4.2" y="5" width="3.4" height="12.5" rx="1.5" fill="currentColor" fillOpacity={0.2} />
    {/* Flat stacked sheets (枚) */}
    <rect x="9.6" y="10.2" width="5" height="7.3" rx="1.1" fill="currentColor" fillOpacity={0.16} />
    <path d="M10.8 7.8h4.2" strokeWidth={1.6} />
    {/* Japanese teacup (杯) */}
    <path
      d="M16.4 11.8h4v2.6a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2v-2.6Z"
      fill="currentColor"
      fillOpacity={0.22}
    />
    <path d="M18.4 8.2c.5-.8-.5-1.4 0-2.2" strokeWidth={1.4} opacity={0.75} />
  </>
));

/** Japanese IME & Sentence Typing Lab — JIS input window with live conversion underline */
const ImeTypingIcon = createIcon('ImeTypingIcon', () => (
  <>
    <rect x="3" y="4.5" width="18" height="10.5" rx="2.5" fill="currentColor" fillOpacity={0.16} />
    <path d="M7 9.8h9.5M14 7.5l2.5 2.3-2.5 2.3" strokeWidth={1.8} />
    <path d="M4.5 18.8h6.5" strokeWidth={2.2} />
    <path d="M13.5 18.8h6" strokeWidth={1.6} strokeDasharray="2 2" />
  </>
));

/** Matching Pairs — Fanned Karuta playing cards with a matched crest diamond */
const MatchingIcon = createIcon('MatchingIcon', () => (
  <>
    <rect x="3.5" y="4.5" width="10.5" height="13.5" rx="2" fill="currentColor" fillOpacity={0.12} />
    <rect x="10" y="6" width="10.5" height="13.5" rx="2" fill="currentColor" fillOpacity={0.24} />
    <path d="M15.25 10l2.1 2.75-2.1 2.75-2.1-2.75L15.25 10Z" fill="currentColor" stroke="none" />
  </>
));

/** Draw-from-Memory Writing Quiz — Genko yoshi 4-quadrant square + memory brush stroke */
const WritingQuizIcon = createIcon('WritingQuizIcon', () => (
  <>
    <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" fill="currentColor" fillOpacity={0.12} />
    <path d="M12 4.5v15M4.5 12h15" strokeWidth={1.1} strokeDasharray="2 2" opacity={0.4} />
    <path d="M7.5 8.8h8.8" strokeWidth={2} />
    <path d="M13.6 7c-.6 4.4-2.5 8-6.1 10.2" strokeWidth={2} />
    <path d="M10.5 12.2c1.8 1.8 3.6 3.5 6 4.8" strokeWidth={2} />
  </>
));

/** Stroke-Order Coach — Traditional fude calligraphy brush tracing an ordered stroke */
const StrokeCoachIcon = createIcon('StrokeCoachIcon', () => (
  <>
    <path d="M19.8 4.2l-6.2 6.2" strokeWidth={2.2} />
    <path
      d="M14.2 9.8c-1.8.3-3 1.5-3.4 3.4 1.9-.4 3.1-1.6 3.4-3.4Z"
      fill="currentColor"
    />
    <path d="M4.5 18.2c2.2-3 4.2-4.2 6.3-5" strokeWidth={2} />
    <circle cx="4.5" cy="18.2" r="1.8" fill="currentColor" stroke="none" />
    <path d="M14.5 17.5h5" strokeWidth={1.5} opacity={0.5} />
  </>
));

/** Kanji Radicals — Decomposed Kanji block showing hen (left radical) & tsukuri (right parts) */
const RadicalsIcon = createIcon('RadicalsIcon', () => (
  <>
    <rect x="3.5" y="4.5" width="6.5" height="15" rx="1.8" fill="currentColor" fillOpacity={0.26} />
    <path d="M6.75 8.5v7" strokeWidth={1.6} />
    <rect x="12.5" y="4.5" width="8" height="6.4" rx="1.6" fill="currentColor" fillOpacity={0.12} />
    <rect x="12.5" y="13.1" width="8" height="6.4" rx="1.6" fill="currentColor" fillOpacity={0.12} />
  </>
));

/** Kana Bridge — Arched Japanese taiko-bashi footbridge linking Hiragana & Katakana tiles */
const KanaBridgeIcon = createIcon('KanaBridgeIcon', () => (
  <>
    <rect x="3" y="14" width="5.8" height="6.2" rx="1.4" fill="currentColor" fillOpacity={0.22} />
    <rect x="15.2" y="14" width="5.8" height="6.2" rx="1.4" fill="currentColor" fillOpacity={0.22} />
    <path d="M5.5 11.8C7.6 6.2 16.4 6.2 18.5 11.8" strokeWidth={2} />
    <path d="M7.8 8.8C9.8 7 14.2 7 16.2 8.8" strokeWidth={1.3} opacity={0.65} />
    <path d="M9.5 17.2h5M13 15.6l1.6 1.6-1.6 1.6" strokeWidth={1.5} />
  </>
));

/** Custom Decks & Printable Sheets — Fanned flashcard deck stamped with a hanko seal */
const CustomDecksIcon = createIcon('CustomDecksIcon', () => (
  <>
    <path d="M8.5 19.8h9a2 2 0 0 0 2-2V8.5" opacity={0.55} />
    <path d="M6.5 17.6h9.5a2 2 0 0 0 2-2V6.5" opacity={0.8} />
    <rect x="3.5" y="3.8" width="12.5" height="12.2" rx="2.2" fill="currentColor" fillOpacity={0.18} />
    <rect x="10.2" y="9.8" width="3.6" height="3.6" rx="0.7" fill="currentColor" stroke="none" />
    <path d="M6.2 7.2h5.2" strokeWidth={1.6} />
  </>
));

export const STUDIO_ICON_MAP: Record<string, StudioIconComponent> = {
  'graded-stories': GradedStoriesIcon,
  phrasebook: PhrasebookIcon,
  dialogues: DialoguesIcon,
  'word-reading': WordReadingIcon,
  'pitch-accent': PitchAccentIcon,
  'speech-registers': SpeechRegistersIcon,
  'listening-lab': ListeningLabIcon,
  dictation: DictationIcon,
  'grammar-patterns': GrammarPatternsIcon,
  'typing-arcade': TypingArcadeIcon,
  'sentence-builder': SentenceBuilderIcon,
  conjugation: ConjugationIcon,
  particles: ParticlesIcon,
  'numbers-time': NumbersTimeIcon,
  'counters-lab': CountersLabIcon,
  'ime-typing': ImeTypingIcon,
  matching: MatchingIcon,
  'writing-quiz': WritingQuizIcon,
  'stroke-coach': StrokeCoachIcon,
  radicals: RadicalsIcon,
  'kana-bridge': KanaBridgeIcon,
  'custom-decks': CustomDecksIcon,
};

export function getStudioIcon(studioId: string): StudioIconComponent {
  return STUDIO_ICON_MAP[studioId] ?? TatamiStudiosIcon;
}

export function getStudioAccentClasses(accent: StudioMeta['accent']): {
  iconBox: string;
  accentText: string;
  hoverBorder: string;
} {
  switch (accent) {
    case 'pink':
      return {
        iconBox: 'bg-[#2B1620] border-[#FF3366]/50 text-[#FF6B91]',
        accentText: 'text-[#FF6B91]',
        hoverBorder: 'hover:border-[#FF3366]/70',
      };
    case 'green':
      return {
        iconBox: 'bg-[#0B291F] border-[#009966]/60 text-[#2CE09B]',
        accentText: 'text-[#2CE09B]',
        hoverBorder: 'hover:border-[#2CE09B]/70',
      };
    case 'amber':
      return {
        iconBox: 'bg-[#2A2211] border-[#E6B84C]/50 text-[#E6B84C]',
        accentText: 'text-[#E6B84C]',
        hoverBorder: 'hover:border-[#E6B84C]/70',
      };
    case 'blue':
    default:
      return {
        iconBox: 'bg-[#1D233A] border-[#6482FF]/50 text-[#6482FF]',
        accentText: 'text-[#6482FF]',
        hoverBorder: 'hover:border-[#6482FF]/70',
      };
  }
}
