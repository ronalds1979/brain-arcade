import type { SessionStatus } from '@/types/game';

export interface StateTransition {
  status: SessionStatus;
  questionIndex: number;
}

export function getNextState(
  currentStatus: SessionStatus,
  currentQuestionIndex: number,
  totalQuestions: number
): StateTransition {
  if (totalQuestions <= 0) {
    return { status: 'ENDED', questionIndex: 0 };
  }

  switch (currentStatus) {
    case 'LOBBY':
      return { status: 'QUESTION_INTRO', questionIndex: 0 };

    case 'QUESTION_INTRO':
      return { status: 'ACTIVE_QUESTION', questionIndex: currentQuestionIndex };

    case 'ACTIVE_QUESTION':
      return { status: 'QUESTION_RESULT', questionIndex: currentQuestionIndex };

    case 'QUESTION_RESULT': {
      const isLastQuestion = currentQuestionIndex >= totalQuestions - 1;
      if (isLastQuestion) {
        return { status: 'PODIUM', questionIndex: currentQuestionIndex };
      }
      return { status: 'LEADERBOARD', questionIndex: currentQuestionIndex };
    }

    case 'LEADERBOARD': {
      const nextIndex = currentQuestionIndex + 1;
      if (nextIndex >= totalQuestions) {
        return { status: 'PODIUM', questionIndex: currentQuestionIndex };
      }
      return { status: 'QUESTION_INTRO', questionIndex: nextIndex };
    }

    case 'PODIUM':
      return { status: 'ENDED', questionIndex: currentQuestionIndex };

    case 'ENDED':
    default:
      return { status: 'ENDED', questionIndex: currentQuestionIndex };
  }
}
