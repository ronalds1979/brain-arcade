'use client';

import { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { useAccessibility } from '@/lib/accessibility/AccessibilityProvider';

interface QuestionCountdownOptions {
  startedAt: string | null;
  totalSeconds: number;
  untimed: boolean;
  prompt: string;
  announce10Text: string;
  announce5Text: string;
  onAnnounce: (msg: string) => void;
  onUrgentSecond?: (ceilSec: number) => void;
  onTimeUp?: () => void;
}

// ⚡ Bolt: Isolate the 200ms countdown state inside leaf timer components so Host and Player
// rooms don't re-render the entire page, ReadAloudText, and AnswerTiles 5 times per second.
function useQuestionCountdown({
  startedAt,
  totalSeconds,
  untimed,
  prompt,
  announce10Text,
  announce5Text,
  onAnnounce,
  onUrgentSecond,
  onTimeUp,
}: QuestionCountdownOptions): number {
  const [secondsLeft, setSecondsLeft] = useState(untimed ? 0 : totalSeconds);
  const callbacksRef = useRef({ onAnnounce, onUrgentSecond, onTimeUp });
  callbacksRef.current = { onAnnounce, onUrgentSecond, onTimeUp };

  useEffect(() => {
    callbacksRef.current.onAnnounce(prompt);
    if (untimed) {
      setSecondsLeft(0);
      return;
    }

    const startedMs = startedAt ? new Date(startedAt).getTime() : Date.now();
    let announced10 = false;
    let lastUrgentTick = -1;

    const tick = () => {
      const remaining = Math.max(0, totalSeconds - (Date.now() - startedMs) / 1000);
      setSecondsLeft(remaining);

      const ceilSec = Math.ceil(remaining);
      if (ceilSec === 10 && !announced10) {
        announced10 = true;
        callbacksRef.current.onAnnounce(announce10Text);
      }
      if (ceilSec <= 5 && ceilSec >= 1 && ceilSec !== lastUrgentTick) {
        lastUrgentTick = ceilSec;
        callbacksRef.current.onUrgentSecond?.(ceilSec);
        if (ceilSec === 5) {
          callbacksRef.current.onAnnounce(announce5Text);
        }
      }
      if (remaining <= 0) {
        callbacksRef.current.onTimeUp?.();
      }
    };

    tick();
    const interval = setInterval(tick, 200);
    return () => clearInterval(interval);
  }, [announce10Text, announce5Text, prompt, startedAt, totalSeconds, untimed]);

  return secondsLeft;
}

export function LiveCountdownRing({
  size,
  ...options
}: QuestionCountdownOptions & { size?: number }) {
  const secondsLeft = useQuestionCountdown(options);
  return (
    <CountdownRing
      secondsLeft={secondsLeft}
      totalSeconds={options.totalSeconds}
      size={size}
      untimed={options.untimed}
    />
  );
}

export function PlayerCountdownBar({
  questionLabel,
  untimedLabel,
  ...options
}: QuestionCountdownOptions & {
  questionLabel: string;
  untimedLabel: string;
}) {
  const secondsLeft = useQuestionCountdown(options);
  const { totalSeconds, untimed } = options;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-slate-300">{questionLabel}</span>
        {untimed ? (
          <span className="inline-flex items-center gap-1 font-mono text-cyan-300">
            <Clock className="h-3.5 w-3.5" />
            {untimedLabel}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 font-mono text-cyan-300">
            <Clock className="h-3.5 w-3.5" />
            {Math.ceil(secondsLeft)}s
          </span>
        )}
      </div>
      {!untimed && (
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-200 ${
              secondsLeft <= 5
                ? 'bg-rose-500'
                : 'bg-gradient-to-r from-violet-500 to-cyan-400'
            }`}
            style={{
              width: `${Math.max(0, Math.min(100, (secondsLeft / totalSeconds) * 100))}%`,
            }}
          />
        </div>
      )}
    </div>
  );
}

interface CountdownRingProps {
  secondsLeft: number;
  totalSeconds: number;
  size?: number;
  untimed?: boolean;
}

export function CountdownRing({
  secondsLeft,
  totalSeconds,
  size = 96,
  untimed = false,
}: CountdownRingProps) {
  const { prefs } = useAccessibility();
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedTotal = Math.max(1, totalSeconds);
  const ratio = untimed ? 1 : Math.max(0, Math.min(1, secondsLeft / clampedTotal));
  const strokeDashoffset = circumference * (1 - ratio);
  const isUrgent = !untimed && secondsLeft <= 5 && secondsLeft > 0;

  return (
    <div
      className={`relative inline-flex items-center justify-center ${
        isUrgent && !prefs.reducedMotion ? 'animate-pulse' : ''
      }`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="rgba(18, 22, 41, 0.9)"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={isUrgent ? '#ff3b5c' : ratio < 0.4 ? '#f5a600' : '#06b6d4'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 0.25s linear, stroke 0.25s ease' }}
        />
      </svg>
      <span
        className={`absolute font-mono text-2xl sm:text-3xl font-extrabold ${
          isUrgent ? 'text-rose-400' : 'text-white'
        }`}
      >
        {untimed ? '∞' : Math.ceil(secondsLeft)}
      </span>
    </div>
  );
}
