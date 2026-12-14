import type { Question } from '@/types/game';

export type ScorecardCheckId =
  | 'alt_text'
  | 'clear_prompts'
  | 'timers'
  | 'color_independent';

export interface ScorecardCheckResult {
  id: ScorecardCheckId;
  passed: boolean;
  issueCount: number;
}

export interface GameInclusivityScorecard {
  score: number;
  maxScore: 4;
  checks: ScorecardCheckResult[];
}

const COLOR_ONLY_INSTRUCTION_RE =
  /\b(red|blue|green|yellow|rojo|roja|azul|verde|amarillo|amarilla|vermelho|vermelha|amarelo|amarela)\s+(button|tile|box|option|bot[oó]n|bot[aã]o|opci[oó]n|op[cç][aã]o|cuadro|bloco)\b/i;

export function evaluateGameInclusivity(
  questions: Question[]
): GameInclusivityScorecard {
  if (questions.length === 0) {
    return {
      score: 0,
      maxScore: 4,
      checks: [
        { id: 'alt_text', passed: false, issueCount: 1 },
        { id: 'clear_prompts', passed: false, issueCount: 1 },
        { id: 'timers', passed: false, issueCount: 1 },
        { id: 'color_independent', passed: false, issueCount: 1 },
      ],
    };
  }

  // 1. Every question with a media_url must have descriptive media_alt
  const missingAltCount = questions.filter(
    (q) => Boolean(q.media_url?.trim()) && !q.media_alt?.trim()
  ).length;

  // 2. Concise, non-empty prompts (< 220 chars)
  const unclearPromptCount = questions.filter(
    (q) => !q.prompt.trim() || q.prompt.trim().length > 220
  ).length;

  // 3. Reasonable reading timers (>= 15s for quiz/tf, >= 20s for puzzle/type_answer)
  const rushedTimerCount = questions.filter((q) => {
    if (q.type === 'puzzle' || q.type === 'type_answer') {
      return q.time_limit < 20;
    }
    return q.time_limit < 15;
  }).length;

  // 4. Avoid color-only cues like "press the red button"
  const colorDependentCount = questions.filter((q) =>
    COLOR_ONLY_INSTRUCTION_RE.test(q.prompt)
  ).length;

  const checks: ScorecardCheckResult[] = [
    { id: 'alt_text', passed: missingAltCount === 0, issueCount: missingAltCount },
    {
      id: 'clear_prompts',
      passed: unclearPromptCount === 0,
      issueCount: unclearPromptCount,
    },
    { id: 'timers', passed: rushedTimerCount === 0, issueCount: rushedTimerCount },
    {
      id: 'color_independent',
      passed: colorDependentCount === 0,
      issueCount: colorDependentCount,
    },
  ];

  const score = checks.filter((c) => c.passed).length;
  return { score, maxScore: 4, checks };
}
