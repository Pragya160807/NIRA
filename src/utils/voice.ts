import { Language } from '../types/water';

export interface VoicePlaybackState {
  isSupported: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  activeId: string | null;
  title: string;
  text: string;
  language: Language;
  notice: string | null;
  progressChar: number;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function findPreferredVoice(language: Language): {
  voice: SpeechSynthesisVoice | null;
  exactMatch: boolean;
} {
  if (!isSpeechSupported()) {
    return { voice: null, exactMatch: false };
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) {
    return { voice: null, exactMatch: false };
  }

  if (language === 'hi') {
    const exact =
      voices.find((v) => v.lang.toLowerCase() === 'hi-in') ??
      voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    return { voice: exact ?? null, exactMatch: Boolean(exact) };
  }

  const exact =
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ??
    voices.find((v) => v.lang.toLowerCase() === 'en-gb') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en'));
  return { voice: exact ?? null, exactMatch: Boolean(exact) };
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function pauseSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.resume();
  }
}
