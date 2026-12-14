'use client';

import type { Locale } from '@/lib/i18n/types';
import type { TtsRate } from './types';

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeech(): void {
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors on unsupported WebViews
  }
}

export function speakText(options: {
  text: string;
  locale: Locale;
  rate: TtsRate;
  onWordBoundary?: (charIndex: number, charLength: number) => void;
  onEnd?: () => void;
}): boolean {
  if (!isTtsSupported() || !options.text.trim()) {
    options.onEnd?.();
    return false;
  }

  stopSpeech();

  try {
    const utterance = new SpeechSynthesisUtterance(options.text);
    utterance.lang = options.locale;
    utterance.rate = options.rate;

    const voices = window.speechSynthesis.getVoices();
    const prefix = options.locale.split('-')[0].toLowerCase();
    const matched =
      voices.find((v) => v.lang.toLowerCase() === options.locale.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (matched) {
      utterance.voice = matched;
    }

    utterance.onboundary = (event) => {
      if (event.name === 'word' || typeof event.charIndex === 'number') {
        const len =
          typeof event.charLength === 'number' && event.charLength > 0
            ? event.charLength
            : 1;
        options.onWordBoundary?.(event.charIndex, len);
      }
    };

    utterance.onend = () => options.onEnd?.();
    utterance.onerror = () => options.onEnd?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options.onEnd?.();
    return false;
  }
}
