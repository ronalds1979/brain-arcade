'use client';

export type HapticKind = 'tap' | 'correct' | 'wrong' | 'urgent' | 'podium';

const PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 18,
  correct: [24, 40, 48],
  wrong: [70, 40, 70],
  urgent: 32,
  podium: [30, 40, 30, 40, 80],
};

export function triggerHaptic(kind: HapticKind, enabled = true): void {
  if (!enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(PATTERNS[kind]);
  } catch {
    // Ignore environments that block vibration before user gesture
  }
}
