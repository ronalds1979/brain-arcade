import type { TimerPaceMode } from '@/types/game';

export type VisionSimulationMode =
  | 'normal'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'grayscale'
  | 'low_vision';

export type TextScale = 100 | 125 | 150;
export type TtsRate = 0.8 | 1 | 1.15 | 1.25;

export interface AccessibilityPreferences {
  highContrast: boolean;
  cvdSafePalette: boolean;
  dyslexiaFriendly: boolean;
  textScale: TextScale;
  reducedMotion: boolean;
  autoReadAloud: boolean;
  ttsRate: TtsRate;
  hapticsEnabled: boolean;
  keyboardHints: boolean;
}

export const DEFAULT_A11Y_PREFS: AccessibilityPreferences = {
  highContrast: false,
  cvdSafePalette: false,
  dyslexiaFriendly: false,
  textScale: 100,
  reducedMotion: false,
  autoReadAloud: false,
  ttsRate: 1,
  hapticsEnabled: true,
  keyboardHints: true,
};

export function getEffectiveTimeLimit(
  baseSeconds: number,
  pace: TimerPaceMode = 'standard'
): number | null {
  switch (pace) {
    case 'untimed':
      return null;
    case 'relaxed':
      return Math.round(baseSeconds * 2);
    case 'extended':
      return Math.round(baseSeconds * 1.5);
    case 'standard':
    default:
      return baseSeconds;
  }
}
