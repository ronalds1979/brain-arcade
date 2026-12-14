import { z } from 'zod';

export type QuestionType = 'quiz' | 'true_false' | 'puzzle' | 'type_answer';

export type SessionStatus =
  | 'LOBBY'
  | 'QUESTION_INTRO'
  | 'ACTIVE_QUESTION'
  | 'QUESTION_RESULT'
  | 'LEADERBOARD'
  | 'PODIUM'
  | 'ENDED';

export interface QuestionOption {
  id: string;
  label: string;
  colorIndex?: number; // 0: Red, 1: Blue, 2: Gold, 3: Emerald
}

export type CorrectAnswer =
  | {
      optionId: string;
    }
  | {
      orderedIds: string[];
    }
  | {
      acceptedAnswers: string[];
      caseSensitive?: boolean;
    };

export type AnswerPayload =
  | {
      optionId: string;
    }
  | {
      orderedIds: string[];
    }
  | {
      text: string;
    };

export type TimerPaceMode = 'standard' | 'extended' | 'relaxed' | 'untimed';

export interface SessionSettings {
  timerPace?: TimerPaceMode;
  randomizeAnswers?: boolean;
  [key: string]: unknown;
}

export interface Question {
  id: string;
  game_id: string;
  order_index: number;
  type: QuestionType;
  prompt: string;
  media_url?: string | null;
  media_alt?: string | null;
  time_limit: number;
  points_multiplier: 1 | 2;
  options: QuestionOption[];
  correct_answer: CorrectAnswer;
  created_at?: string;
}

export interface Game {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  category: string;
  cover_color: string;
  is_public: boolean;
  randomize_answers?: boolean;
  created_at: string;
  updated_at: string;
  question_count?: number;
}

export interface GameWithQuestions extends Game {
  questions: Question[];
}

export interface GameSession {
  id: string;
  game_id: string;
  host_id: string;
  pin: string;
  status: SessionStatus;
  current_question_index: number;
  question_started_at: string | null;
  settings: SessionSettings;
  created_at: string;
  ended_at: string | null;
}

export interface Player {
  id: string;
  session_id: string;
  nickname: string;
  avatar: string;
  score: number;
  streak: number;
  best_streak: number;
  correct_count: number;
  is_kicked: boolean;
  joined_at: string;
}

export interface PlayerAnswer {
  id: string;
  session_id: string;
  player_id: string;
  question_id: string;
  answer_payload: AnswerPayload;
  is_correct: boolean;
  response_time_ms: number;
  points_awarded: number;
  streak_at_answer: number;
  submitted_at: string;
}

export interface CreatorUser {
  id: string;
  email: string;
  displayName: string;
  isLocalDemo?: boolean;
}

export interface AnswerDistributionItem {
  key: string;
  label: string;
  count: number;
  isCorrect: boolean;
  colorIndex: number;
}

export const QuestionTypeSchema = z.enum(['quiz', 'true_false', 'puzzle', 'type_answer']);

export const QuestionOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(200),
  colorIndex: z.number().int().min(0).max(3).optional(),
});

export const AiQuestionResponseSchema = z.object({
  questions: z.array(
    z.object({
      type: QuestionTypeSchema,
      prompt: z.string().min(4).max(300),
      time_limit: z.number().int().min(10).max(60).optional(),
      points_multiplier: z.union([z.literal(1), z.literal(2)]).optional(),
      options: z.array(z.string().min(1).max(160)).optional(),
      correct_option_index: z.number().int().min(0).max(3).optional(),
      correct_boolean: z.boolean().optional(),
      puzzle_items_in_correct_order: z.array(z.string().min(1).max(160)).optional(),
      accepted_answers: z.array(z.string().min(1).max(120)).optional(),
    })
  ),
});
