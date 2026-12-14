import { describe, expect, it } from 'vitest';
import {
  buildAnswerDistribution,
  calculatePoints,
  gradeAnswer,
  rankPlayers,
} from '../scoring';
import { getNextState } from '../state-machine';
import { getDisplayQuestion } from '../pin';
import type { Player, PlayerAnswer, Question } from '@/types/game';

const baseQuestion = (overrides: Partial<Question>): Question => ({
  id: 'q1',
  game_id: 'g1',
  order_index: 0,
  type: 'quiz',
  prompt: 'Sample question',
  time_limit: 20,
  points_multiplier: 1,
  options: [
    { id: 'a', label: 'Alpha', colorIndex: 0 },
    { id: 'b', label: 'Beta', colorIndex: 1 },
  ],
  correct_answer: { optionId: 'b' },
  ...overrides,
});

describe('gradeAnswer', () => {
  it('grades classic quiz and true/false questions', () => {
    const quizQ = baseQuestion({ type: 'quiz', correct_answer: { optionId: 'b' } });
    expect(gradeAnswer(quizQ, { optionId: 'b' })).toBe(true);
    expect(gradeAnswer(quizQ, { optionId: 'a' })).toBe(false);

    const tfQ = baseQuestion({
      type: 'true_false',
      options: [
        { id: 'true', label: 'True', colorIndex: 1 },
        { id: 'false', label: 'False', colorIndex: 0 },
      ],
      correct_answer: { optionId: 'true' },
    });
    expect(gradeAnswer(tfQ, { optionId: 'true' })).toBe(true);
    expect(gradeAnswer(tfQ, { optionId: 'false' })).toBe(false);
  });

  it('grades puzzle ordering questions requiring exact sequence', () => {
    const puzzleQ = baseQuestion({
      type: 'puzzle',
      options: [
        { id: '1', label: 'First' },
        { id: '2', label: 'Second' },
        { id: '3', label: 'Third' },
      ],
      correct_answer: { orderedIds: ['1', '2', '3'] },
    });
    expect(gradeAnswer(puzzleQ, { orderedIds: ['1', '2', '3'] })).toBe(true);
    expect(gradeAnswer(puzzleQ, { orderedIds: ['1', '3', '2'] })).toBe(false);
    expect(gradeAnswer(puzzleQ, { orderedIds: ['1', '2'] })).toBe(false);
  });

  it('grades type_answer with normalization and optional case sensitivity', () => {
    const insensitiveQ = baseQuestion({
      type: 'type_answer',
      options: [],
      correct_answer: { acceptedAnswers: ['Milky Way', 'Milky Way Galaxy'], caseSensitive: false },
    });
    expect(gradeAnswer(insensitiveQ, { text: '  milky   way  ' })).toBe(true);
    expect(gradeAnswer(insensitiveQ, { text: 'Andromeda' })).toBe(false);

    const sensitiveQ = baseQuestion({
      type: 'type_answer',
      options: [],
      correct_answer: { acceptedAnswers: ['HTTP'], caseSensitive: true },
    });
    expect(gradeAnswer(sensitiveQ, { text: 'HTTP' })).toBe(true);
    expect(gradeAnswer(sensitiveQ, { text: 'http' })).toBe(false);
  });
});

describe('calculatePoints', () => {
  it('awards 1000 points for instant answer, 750 at midpoint, and 500 at buzzer', () => {
    expect(
      calculatePoints({
        isCorrect: true,
        responseTimeMs: 0,
        timeLimitSec: 20,
        pointsMultiplier: 1,
        currentStreak: 0,
      })
    ).toEqual({ pointsAwarded: 1000, newStreak: 1, basePoints: 1000, streakBonus: 0 });

    expect(
      calculatePoints({
        isCorrect: true,
        responseTimeMs: 10000,
        timeLimitSec: 20,
        pointsMultiplier: 1,
        currentStreak: 0,
      })
    ).toEqual({ pointsAwarded: 750, newStreak: 1, basePoints: 750, streakBonus: 0 });

    expect(
      calculatePoints({
        isCorrect: true,
        responseTimeMs: 20000,
        timeLimitSec: 20,
        pointsMultiplier: 1,
        currentStreak: 0,
      })
    ).toEqual({ pointsAwarded: 500, newStreak: 1, basePoints: 500, streakBonus: 0 });
  });

  it('applies double points multiplier and caps streak bonus at +500', () => {
    const result = calculatePoints({
      isCorrect: true,
      responseTimeMs: 0,
      timeLimitSec: 20,
      pointsMultiplier: 2,
      currentStreak: 8,
    });
    expect(result.basePoints).toBe(2000);
    expect(result.streakBonus).toBe(500);
    expect(result.pointsAwarded).toBe(2500);
    expect(result.newStreak).toBe(9);
  });

  it('resets streak and awards zero points on wrong answer', () => {
    expect(
      calculatePoints({
        isCorrect: false,
        responseTimeMs: 1200,
        timeLimitSec: 20,
        pointsMultiplier: 2,
        currentStreak: 4,
      })
    ).toEqual({ pointsAwarded: 0, newStreak: 0, basePoints: 0, streakBonus: 0 });
  });
});

describe('getNextState', () => {
  it('progresses cleanly through a multi-question game to PODIUM and ENDED', () => {
    expect(getNextState('LOBBY', 0, 2)).toEqual({ status: 'QUESTION_INTRO', questionIndex: 0 });
    expect(getNextState('QUESTION_INTRO', 0, 2)).toEqual({ status: 'ACTIVE_QUESTION', questionIndex: 0 });
    expect(getNextState('ACTIVE_QUESTION', 0, 2)).toEqual({ status: 'QUESTION_RESULT', questionIndex: 0 });
    expect(getNextState('QUESTION_RESULT', 0, 2)).toEqual({ status: 'LEADERBOARD', questionIndex: 0 });
    expect(getNextState('LEADERBOARD', 0, 2)).toEqual({ status: 'QUESTION_INTRO', questionIndex: 1 });
    expect(getNextState('QUESTION_RESULT', 1, 2)).toEqual({ status: 'PODIUM', questionIndex: 1 });
    expect(getNextState('PODIUM', 1, 2)).toEqual({ status: 'ENDED', questionIndex: 1 });
  });
});

describe('buildAnswerDistribution & rankPlayers', () => {
  it('counts option distribution and ranks active players with tie-breakers', () => {
    const q = baseQuestion({});
    const answers: PlayerAnswer[] = [
      {
        id: 'a1',
        session_id: 's1',
        player_id: 'p1',
        question_id: 'q1',
        answer_payload: { optionId: 'b' },
        is_correct: true,
        response_time_ms: 1000,
        points_awarded: 975,
        streak_at_answer: 1,
        submitted_at: '2026-01-01T00:00:01Z',
      },
      {
        id: 'a2',
        session_id: 's1',
        player_id: 'p2',
        question_id: 'q1',
        answer_payload: { optionId: 'a' },
        is_correct: false,
        response_time_ms: 1500,
        points_awarded: 0,
        streak_at_answer: 0,
        submitted_at: '2026-01-01T00:00:02Z',
      },
    ];
    const dist = buildAnswerDistribution(q, answers);
    expect(dist[0].count).toBe(1);
    expect(dist[0].isCorrect).toBe(false);
    expect(dist[1].count).toBe(1);
    expect(dist[1].isCorrect).toBe(true);

    const players: Player[] = [
      {
        id: 'p1',
        session_id: 's1',
        nickname: 'SecondByCorrect',
        avatar: '🦊',
        score: 1000,
        streak: 1,
        best_streak: 1,
        correct_count: 1,
        is_kicked: false,
        joined_at: '2026-01-01T00:00:00Z',
      },
      {
        id: 'p2',
        session_id: 's1',
        nickname: 'FirstByCorrect',
        avatar: '🤖',
        score: 1000,
        streak: 2,
        best_streak: 2,
        correct_count: 2,
        is_kicked: false,
        joined_at: '2026-01-01T00:00:05Z',
      },
      {
        id: 'p3',
        session_id: 's1',
        nickname: 'Kicked',
        avatar: '👻',
        score: 9999,
        streak: 0,
        best_streak: 0,
        correct_count: 5,
        is_kicked: true,
        joined_at: '2026-01-01T00:00:01Z',
      },
    ];

    const ranked = rankPlayers(players);
    expect(ranked.map((p) => [p.nickname, p.rank])).toEqual([
      ['FirstByCorrect', 1],
      ['SecondByCorrect', 2],
    ]);
  });
});

describe('getDisplayQuestion (answer choice randomization)', () => {
  const fourOptionQuiz = baseQuestion({
    options: [
      { id: 'a', label: 'Alpha', colorIndex: 0 },
      { id: 'b', label: 'Beta', colorIndex: 1 },
      { id: 'c', label: 'Gamma', colorIndex: 2 },
      { id: 'd', label: 'Delta', colorIndex: 3 },
    ],
    correct_answer: { optionId: 'a' },
  });

  it('keeps original order when randomizeAnswers is false or question is not quiz', () => {
    const unchanged = getDisplayQuestion(fourOptionQuiz, 'sess-123', false);
    expect(unchanged.options.map((o) => o.id)).toEqual(['a', 'b', 'c', 'd']);

    const tf = baseQuestion({
      type: 'true_false',
      options: [
        { id: 'true', label: 'True', colorIndex: 1 },
        { id: 'false', label: 'False', colorIndex: 0 },
      ],
      correct_answer: { optionId: 'true' },
    });
    expect(getDisplayQuestion(tf, 'sess-123', true).options.map((o) => o.id)).toEqual([
      'true',
      'false',
    ]);
  });

  it('produces deterministic per-session ordering, varies across sessions, and preserves grading', () => {
    const firstCall = getDisplayQuestion(fourOptionQuiz, 'session-alpha', true);
    const secondCall = getDisplayQuestion(fourOptionQuiz, 'session-alpha', true);

    // Identical across Host and Player for the same session
    expect(firstCall.options).toEqual(secondCall.options);
    // Re-indexes slot colorIndex to 0..3 so tile A/B/C/D colors stay consistent
    expect(firstCall.options.map((o) => o.colorIndex)).toEqual([0, 1, 2, 3]);
    // Same set of option IDs, original question not mutated
    expect([...firstCall.options.map((o) => o.id)].sort()).toEqual(['a', 'b', 'c', 'd']);
    expect(fourOptionQuiz.options.map((o) => o.id)).toEqual(['a', 'b', 'c', 'd']);
    // Grading by optionId remains 100% accurate
    expect(gradeAnswer(firstCall, { optionId: 'a' })).toBe(true);
    expect(gradeAnswer(firstCall, { optionId: 'b' })).toBe(false);

    // Different sessions produce multiple distinct permutations
    const uniqueOrders = new Set<string>();
    for (let i = 0; i < 12; i += 1) {
      const shuffled = getDisplayQuestion(fourOptionQuiz, `session-${i}`, true);
      uniqueOrders.add(shuffled.options.map((o) => o.id).join(','));
    }
    expect(uniqueOrders.size).toBeGreaterThan(2);
  });
});
