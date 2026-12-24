import { useEffect, useState } from 'react';
import { Volume2, X, Gauge, Check } from 'lucide-react';
import { SpeechRate } from '../types';
import {
  configureSpeech,
  getAvailableJapaneseVoices,
  isSpeechSupported,
  speakJapanese,
  VoiceOption,
} from '../utils/speech';

interface AudioSettingsModalProps {
  speechRate: SpeechRate;
  voiceURI: string;
  autoPlayAudio: boolean;
  onUpdateSpeechRate: (rate: SpeechRate) => void;
  onUpdateVoiceURI: (voiceURI: string) => void;
  onToggleAutoPlay: () => void;
  onClose: () => void;
}

const SPEED_OPTIONS: { value: SpeechRate; label: string; desc: string }[] = [
  { value: 0.7, label: '0.7× Slow', desc: 'Clear beginner pace for tricky syllables & っ' },
  { value: 0.9, label: '0.9× Natural', desc: 'Balanced everyday Japanese speed' },
  { value: 1.0, label: '1.0× Native', desc: 'Crisp full-speed spoken cadence' },
];

export default function AudioSettingsModal({
  speechRate,
  voiceURI,
  autoPlayAudio,
  onUpdateSpeechRate,
  onUpdateVoiceURI,
  onToggleAutoPlay,
  onClose,
}: AudioSettingsModalProps) {
  const [voices, setVoices] = useState<VoiceOption[]>(() => getAvailableJapaneseVoices());
  const supported = isSpeechSupported();

  useEffect(() => {
    if (!supported) return;
    const refresh = () => setVoices(getAvailableJapaneseVoices());
    refresh();
    window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
    };
  }, [supported]);

  const handleTestVoice = () => {
    configureSpeech({ rate: speechRate, voiceURI });
    speakJapanese('こんにちは、きょうもいい天気ですね。', speechRate);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-settings-title"
      data-testid="audio-settings-modal"
    >
      <div className="w-full max-w-md bg-[#131417] border border-[#2A2B31] rounded-3xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#212438] border border-[#6482FF]/50 text-[#6482FF] flex items-center justify-center shrink-0">
              <Gauge className="w-5 h-5" />
            </div>
            <div>
              <h2 id="audio-settings-title" className="text-lg font-extrabold text-[#E2DFD8]">
                Audio Speed &amp; Voice
              </h2>
              <p className="text-xs text-[#9A948F]">
                Applies across flashcards, quizzes, words &amp; particles
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close audio settings"
            className="w-9 h-9 rounded-xl border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-5">
          {/* Speed selector */}
          <div>
            <div className="text-xs font-bold text-[#9A948F] mb-2">Pronunciation speed</div>
            <div className="space-y-2">
              {SPEED_OPTIONS.map((opt) => {
                const active = speechRate === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onUpdateSpeechRate(opt.value);
                      configureSpeech({ rate: opt.value, voiceURI });
                    }}
                    aria-pressed={active}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                        : 'bg-[#1A1C21] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-[#E2DFD8] font-mono">
                        {opt.label}
                      </div>
                      <div className="text-xs text-[#9A948F] mt-0.5">{opt.desc}</div>
                    </div>
                    {active && <Check className="w-4 h-4 text-[#6482FF] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice selector */}
          <div>
            <label
              htmlFor="ja-voice-select"
              className="block text-xs font-bold text-[#9A948F] mb-2"
            >
              Japanese voice
            </label>
            <select
              id="ja-voice-select"
              value={voiceURI}
              onChange={(e) => {
                onUpdateVoiceURI(e.target.value);
                configureSpeech({ rate: speechRate, voiceURI: e.target.value });
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-sm font-medium text-[#E2DFD8] focus:outline-none focus:border-[#6482FF]"
            >
              <option value="">Auto-select best Japanese voice</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
            {voices.length === 0 && (
              <p className="text-[11px] text-[#9A948F] mt-1.5">
                Using your browser&apos;s default Japanese speech engine (ja-JP).
              </p>
            )}
          </div>

          {/* Auto-play toggle */}
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#1A1C21] border border-[#2A2B31]">
            <div>
              <div className="text-sm font-bold text-[#E2DFD8]">Auto-play pronunciation</div>
              <div className="text-xs text-[#9A948F]">
                Speak each new flashcard or word automatically
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleAutoPlay}
              aria-pressed={autoPlayAudio}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                autoPlayAudio
                  ? 'bg-[#0B291F] border-[#009966] text-[#2CE09B]'
                  : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8]'
              }`}
            >
              {autoPlayAudio ? 'On' : 'Off'}
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleTestVoice}
            className="py-3 px-4 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#E2DFD8] font-bold text-sm hover:border-[#6482FF] transition-colors flex items-center justify-center gap-1.5"
          >
            <Volume2 className="w-4 h-4 text-[#6482FF]" />
            <span>Test Audio</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-3 px-4 rounded-xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
