import { FlashcardItem, SpeechRate } from '../types';
import { cleanReadingForSpeech } from './studyEngine';

let cachedJaVoice: SpeechSynthesisVoice | null = null;
let configuredRate: SpeechRate = 0.9;
let configuredVoiceURI = '';

export interface VoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
}

export function configureSpeech(options: { rate?: SpeechRate; voiceURI?: string }): void {
  if (typeof options.rate === 'number') {
    configuredRate = options.rate;
  }
  if (typeof options.voiceURI === 'string') {
    configuredVoiceURI = options.voiceURI;
    cachedJaVoice = null;
  }
}

export function getSpeechConfig(): { rate: SpeechRate; voiceURI: string } {
  return { rate: configuredRate, voiceURI: configuredVoiceURI };
}

export function getAvailableJapaneseVoices(): VoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }

  try {
    const voices = window.speechSynthesis.getVoices();
    const jaVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ja'));
    const seen = new Set<string>();
    const result: VoiceOption[] = [];
    for (const v of jaVoices) {
      if (seen.has(v.voiceURI)) continue;
      seen.add(v.voiceURI);
      result.push({
        voiceURI: v.voiceURI,
        name: v.name,
        lang: v.lang,
        localService: v.localService,
      });
    }
    return result;
  } catch {
    return [];
  }
}

function resolveJapaneseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }

  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return cachedJaVoice;

  if (configuredVoiceURI) {
    const chosen = voices.find((v) => v.voiceURI === configuredVoiceURI);
    if (chosen) {
      cachedJaVoice = chosen;
      return chosen;
    }
  }

  const exact =
    voices.find((v) => v.lang.toLowerCase() === 'ja-jp' && v.localService) ||
    voices.find((v) => v.lang.toLowerCase() === 'ja-jp') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('ja'));

  cachedJaVoice = exact ?? null;
  return cachedJaVoice;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getSpeechTextForItem(item: FlashcardItem, isKanji?: boolean): string {
  if (isKanji && item.kunyomi) {
    return cleanReadingForSpeech(item.kunyomi);
  }
  if (item.char) {
    return item.char;
  }
  return item.reading || item.word || '';
}

export function speakJapanese(text: string, rateOverride?: number): boolean {
  if (!text || !isSpeechSupported()) return false;

  try {
    const cleaned = cleanReadingForSpeech(text);
    if (!cleaned) return false;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'ja-JP';
    utterance.rate = typeof rateOverride === 'number' ? rateOverride : configuredRate;

    const voice = resolveJapaneseVoice();
    if (voice) {
      utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeech(): void {
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speech cleanup errors in unsupported environments
    }
  }
}
