import type { QuestionOption } from '@/types/game';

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
