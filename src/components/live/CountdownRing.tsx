'use client';

interface CountdownRingProps {
  secondsLeft: number;
  totalSeconds: number;
  size?: number;
}

export function CountdownRing({
  secondsLeft,
  totalSeconds,
  size = 96,
}: CountdownRingProps) {
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedTotal = Math.max(1, totalSeconds);
  const ratio = Math.max(0, Math.min(1, secondsLeft / clampedTotal));
  const strokeDashoffset = circumference * (1 - ratio);
  const isUrgent = secondsLeft <= 5 && secondsLeft > 0;

  return (
    <div
      className={`relative inline-flex items-center justify-center ${
        isUrgent ? 'animate-pulse' : ''
      }`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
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
        {Math.ceil(secondsLeft)}
      </span>
    </div>
  );
}
