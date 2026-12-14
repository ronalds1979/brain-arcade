import type { Question, QuestionOption } from '@/types/game';

export function generateGamePin(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    const num = 100000 + (array[0] % 900000);
    return String(num);
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Deterministically shuffles puzzle options based on question ID so every player
 * gets a non-trivial initial order without needing extra server state.
 */
export function getShuffledPuzzleOptions(
  options: QuestionOption[],
  seedString: string
): QuestionOption[] {
  if (options.length <= 1) return options;
  const copy = [...options];
  let seed = 0;
  for (let i = 0; i < seedString.length; i += 1) {
    seed = (seed * 31 + seedString.charCodeAt(i)) >>> 0;
  }

  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  // Ensure it's not accidentally identical to the solved order when > 1 item
  const isIdentical = copy.every((item, idx) => item.id === options[idx].id);
  if (isIdentical) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }

  return copy;
}

function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Deterministically shuffles Classic Quiz answer choices per (sessionId, question.id)
 * so Host, Players, and ResultChart all see the exact same randomized sequence during
 * a match, while every new live session gets a fresh randomized order.
 */
export function getDisplayQuestion(
  question: Question,
  sessionId: string,
  randomizeAnswers: boolean
): Question {
  if (!randomizeAnswers || question.type !== 'quiz' || question.options.length <= 1) {
    return question;
  }

  const copy = question.options.map((opt) => ({ ...opt }));
  let state = hashSeed(`${sessionId}:${question.id}`);

  for (let i = copy.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return {
    ...question,
    options: copy.map((opt, idx) => ({
      ...opt,
      colorIndex: idx % 4,
    })),
  };
}
