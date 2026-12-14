import type {
  AnswerDistributionItem,
  AnswerPayload,
  Player,
  PlayerAnswer,
  Question,
} from '@/types/game';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function normalizeText(value: string, caseSensitive = false): string {
  const collapsed = value.trim().replace(/\s+/g, ' ');
  return caseSensitive ? collapsed : collapsed.toLowerCase();
}

export function gradeAnswer(question: Question, payload: AnswerPayload): boolean {
  if (question.type === 'quiz' || question.type === 'true_false') {
    const expected = question.correct_answer as { optionId?: string };
    const submitted = payload as { optionId?: string };
    if (!expected?.optionId || !submitted?.optionId) return false;
    return expected.optionId === submitted.optionId;
  }

  if (question.type === 'puzzle') {
    const expected = question.correct_answer as { orderedIds?: string[] };
    const submitted = payload as { orderedIds?: string[] };
    if (!Array.isArray(expected?.orderedIds) || !Array.isArray(submitted?.orderedIds)) {
      return false;
    }
    if (expected.orderedIds.length === 0 || expected.orderedIds.length !== submitted.orderedIds.length) {
      return false;
    }
    return expected.orderedIds.every((id, index) => id === submitted.orderedIds![index]);
  }

  if (question.type === 'type_answer') {
    const expected = question.correct_answer as {
      acceptedAnswers?: string[];
      caseSensitive?: boolean;
    };
    const submitted = payload as { text?: string };
    if (!Array.isArray(expected?.acceptedAnswers) || typeof submitted?.text !== 'string') {
      return false;
    }
    const caseSensitive = Boolean(expected.caseSensitive);
    const normalizedInput = normalizeText(submitted.text, caseSensitive);
    if (!normalizedInput) return false;
    return expected.acceptedAnswers.some(
      (candidate) => normalizeText(candidate, caseSensitive) === normalizedInput
    );
  }

  return false;
}

export interface CalculatePointsInput {
  isCorrect: boolean;
  responseTimeMs: number;
  timeLimitSec: number;
  pointsMultiplier: 1 | 2;
  currentStreak: number;
}

export interface CalculatePointsResult {
  pointsAwarded: number;
  newStreak: number;
  basePoints: number;
  streakBonus: number;
}

export function calculatePoints({
  isCorrect,
  responseTimeMs,
  timeLimitSec,
  pointsMultiplier,
  currentStreak,
}: CalculatePointsInput): CalculatePointsResult {
  if (!isCorrect) {
    return {
      pointsAwarded: 0,
      newStreak: 0,
      basePoints: 0,
      streakBonus: 0,
    };
  }

  const totalMs = Math.max(1000, timeLimitSec * 1000);
  const ratio = clamp(responseTimeMs / totalMs, 0, 1);
  // Instant answer = 1000 base points; buzzer answer = 500 base points
  const speedFactor = 1 - ratio * 0.5;
  const basePoints = Math.round(1000 * speedFactor) * (pointsMultiplier === 2 ? 2 : 1);

  const newStreak = currentStreak + 1;
  // Streak bonus starts at 2 consecutive correct answers (+100), capped at +500
  const streakBonus = newStreak >= 2 ? Math.min((newStreak - 1) * 100, 500) : 0;

  return {
    pointsAwarded: basePoints + streakBonus,
    newStreak,
    basePoints,
    streakBonus,
  };
}

export function buildAnswerDistribution(
  question: Question,
  answers: PlayerAnswer[]
): AnswerDistributionItem[] {
  if (question.type === 'quiz' || question.type === 'true_false') {
    const correctId = (question.correct_answer as { optionId?: string }).optionId ?? '';
    return question.options.map((opt, idx) => {
      const count = answers.filter(
        (ans) => (ans.answer_payload as { optionId?: string }).optionId === opt.id
      ).length;
      return {
        key: opt.id,
        label: opt.label,
        count,
        isCorrect: opt.id === correctId,
        colorIndex: opt.colorIndex ?? idx % 4,
      };
    });
  }

  if (question.type === 'puzzle') {
    const correctCount = answers.filter((a) => a.is_correct).length;
    const incorrectCount = answers.length - correctCount;
    return [
      {
        key: 'correct-order',
        label: 'Exact Sequence',
        count: correctCount,
        isCorrect: true,
        colorIndex: 3,
      },
      {
        key: 'wrong-order',
        label: 'Out of Order',
        count: incorrectCount,
        isCorrect: false,
        colorIndex: 0,
      },
    ];
  }

  // type_answer
  const correctCount = answers.filter((a) => a.is_correct).length;
  const incorrectCount = answers.length - correctCount;
  const accepted = (question.correct_answer as { acceptedAnswers?: string[] }).acceptedAnswers ?? [];
  return [
    {
      key: 'matched',
      label: accepted[0] ? `Matched "${accepted[0]}"` : 'Correct Match',
      count: correctCount,
      isCorrect: true,
      colorIndex: 3,
    },
    {
      key: 'missed',
      label: 'Other / Missed',
      count: incorrectCount,
      isCorrect: false,
      colorIndex: 0,
    },
  ];
}

export function rankPlayers(players: Player[]): Array<Player & { rank: number }> {
  const active = players.filter((p) => !p.is_kicked);
  const sorted = [...active].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correct_count !== a.correct_count) return b.correct_count - a.correct_count;
    return new Date(a.joined_at).getTime() - new Date(b.joined_at).getTime();
  });

  return sorted.map((player, index) => ({
    ...player,
    rank: index + 1,
  }));
}
