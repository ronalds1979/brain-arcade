import { describe, expect, it } from 'vitest';
import { buildStarterGame } from '../starter-games';
import {
  buildAnswerDistribution,
  calculatePoints,
  gradeAnswer,
  rankPlayers,
} from '../scoring';
import { getNextState } from '../state-machine';
import type {
  AnswerPayload,
  Player,
  PlayerAnswer,
  Question,
  SessionStatus,
} from '@/types/game';

function getCorrectPayloadForQuestion(q: Question): AnswerPayload {
  if (q.type === 'quiz' || q.type === 'true_false') {
    const ans = q.correct_answer as { optionId: string };
    return { optionId: ans.optionId };
  }
  if (q.type === 'puzzle') {
    const ans = q.correct_answer as { orderedIds: string[] };
    return { orderedIds: [...ans.orderedIds] };
  }
  const ans = q.correct_answer as { acceptedAnswers: string[] };
  return { text: ans.acceptedAnswers[0] };
}

function getWrongPayloadForQuestion(q: Question): AnswerPayload {
  if (q.type === 'quiz' || q.type === 'true_false') {
    const correctId = (q.correct_answer as { optionId: string }).optionId;
    const wrong = q.options.find((o) => o.id !== correctId)!;
    return { optionId: wrong.id };
  }
  if (q.type === 'puzzle') {
    const ans = q.correct_answer as { orderedIds: string[] };
    return { orderedIds: [...ans.orderedIds].reverse() };
  }
  return { text: 'respuesta incorrecta xyz' };
}

describe('ABC de la FE Quiz Decks', () => {
  const deckKeys = ['abc-fe-modulo-1', 'abc-fe-modulo-2'] as const;

  it.each(deckKeys)(
    '%s has 10 questions covering all 4 question types and both multipliers',
    (key) => {
      const game = buildStarterGame(key, 'test-creator');
      expect(game.questions).toHaveLength(10);

      const types = new Set(game.questions.map((q) => q.type));
      expect(types).toEqual(new Set(['quiz', 'true_false', 'puzzle', 'type_answer']));

      const multipliers = new Set(game.questions.map((q) => q.points_multiplier));
      expect(multipliers).toEqual(new Set([1, 2]));

      for (const q of game.questions) {
        expect(q.prompt.trim().length).toBeGreaterThan(10);
        const correctPayload = getCorrectPayloadForQuestion(q);
        const wrongPayload = getWrongPayloadForQuestion(q);
        expect(gradeAnswer(q, correctPayload)).toBe(true);
        expect(gradeAnswer(q, wrongPayload)).toBe(false);
      }
    }
  );

  it('simulates a full 3-player multiplayer match across ABC de la Fe Módulo 1', () => {
    const game = buildStarterGame('abc-fe-modulo-1', 'host-1');

    const players: Player[] = [
      {
        id: 'p1',
        session_id: 's1',
        nickname: 'Ana',
        avatar: 'cyber-fox',
        score: 0,
        streak: 0,
        best_streak: 0,
        correct_count: 0,
        is_kicked: false,
        joined_at: '2026-12-14T10:00:00Z',
      },
      {
        id: 'p2',
        session_id: 's1',
        nickname: 'Carlos',
        avatar: 'neon-bot',
        score: 0,
        streak: 0,
        best_streak: 0,
        correct_count: 0,
        is_kicked: false,
        joined_at: '2026-12-14T10:00:01Z',
      },
      {
        id: 'p3',
        session_id: 's1',
        nickname: 'Lucia',
        avatar: 'astro-cat',
        score: 0,
        streak: 0,
        best_streak: 0,
        correct_count: 0,
        is_kicked: false,
        joined_at: '2026-12-14T10:00:02Z',
      },
    ];

    let status: SessionStatus = 'LOBBY';
    let qIndex = 0;

    // Start game: LOBBY -> QUESTION_INTRO
    ({ status, questionIndex: qIndex } = getNextState(
      status,
      qIndex,
      game.questions.length
    ));
    expect(status).toBe('QUESTION_INTRO');
    expect(qIndex).toBe(0);

    for (let i = 0; i < game.questions.length; i += 1) {
      expect(status).toBe('QUESTION_INTRO');
      expect(qIndex).toBe(i);

      // QUESTION_INTRO -> ACTIVE_QUESTION
      ({ status, questionIndex: qIndex } = getNextState(
        status,
        qIndex,
        game.questions.length
      ));
      expect(status).toBe('ACTIVE_QUESTION');

      const question = game.questions[qIndex];
      const questionAnswers: PlayerAnswer[] = [];

      // Ana answers all 10 right quickly; Carlos gets even questions right slower; Lucia gets 1 right
      const perPlayerCorrect = [
        true,
        i % 2 === 0,
        i === 0,
      ];
      const perPlayerTimes = [2000, 8000, 12000];

      players.forEach((player, idx) => {
        const payload = perPlayerCorrect[idx]
          ? getCorrectPayloadForQuestion(question)
          : getWrongPayloadForQuestion(question);
        const isCorrect = gradeAnswer(question, payload);
        expect(isCorrect).toBe(perPlayerCorrect[idx]);

        const pts = calculatePoints({
          isCorrect,
          responseTimeMs: perPlayerTimes[idx],
          timeLimitSec: question.time_limit,
          pointsMultiplier: question.points_multiplier,
          currentStreak: player.streak,
        });

        player.score += pts.pointsAwarded;
        player.streak = pts.newStreak;
        player.best_streak = Math.max(player.best_streak, pts.newStreak);
        if (isCorrect) player.correct_count += 1;

        questionAnswers.push({
          id: `ans-${i}-${player.id}`,
          session_id: 's1',
          player_id: player.id,
          question_id: question.id,
          answer_payload: payload,
          is_correct: isCorrect,
          response_time_ms: perPlayerTimes[idx],
          points_awarded: pts.pointsAwarded,
          streak_at_answer: pts.newStreak,
          submitted_at: '2026-12-14T10:01:00Z',
        });
      });

      // ACTIVE_QUESTION -> QUESTION_RESULT
      ({ status, questionIndex: qIndex } = getNextState(
        status,
        qIndex,
        game.questions.length
      ));
      expect(status).toBe('QUESTION_RESULT');

      const distribution = buildAnswerDistribution(question, questionAnswers);
      const totalVotes = distribution.reduce((sum, item) => sum + item.count, 0);
      expect(totalVotes).toBe(3);

      // QUESTION_RESULT -> LEADERBOARD (or PODIUM on last question)
      ({ status, questionIndex: qIndex } = getNextState(
        status,
        qIndex,
        game.questions.length
      ));

      if (i < game.questions.length - 1) {
        expect(status).toBe('LEADERBOARD');
        ({ status, questionIndex: qIndex } = getNextState(
          status,
          qIndex,
          game.questions.length
        ));
      } else {
        expect(status).toBe('PODIUM');
      }
    }

    const podium = rankPlayers(players);
    expect(podium.map((p) => p.nickname)).toEqual(['Ana', 'Carlos', 'Lucia']);
    expect(podium[0].correct_count).toBe(10);
    expect(podium[0].best_streak).toBe(10);
    expect(podium[1].correct_count).toBe(5);
    expect(podium[2].correct_count).toBe(1);
    expect(podium[0].score).toBeGreaterThan(podium[1].score);
    expect(podium[1].score).toBeGreaterThan(podium[2].score);

    // PODIUM -> ENDED
    ({ status } = getNextState(status, qIndex, game.questions.length));
    expect(status).toBe('ENDED');
  });
});
