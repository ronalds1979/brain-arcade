import { describe, expect, it } from 'vitest';
import {
  CVD_SAFE_TILE_PALETTE,
  STANDARD_TILE_PALETTE,
  computeWcagContrastRatio,
  describeColorName,
  worstCaseCvdContrast,
} from '../color-contrast';
import { evaluateGameInclusivity } from '../scorecard';
import { getEffectiveTimeLimit } from '../types';
import type { Question } from '@/types/game';

function makeQuestion(overrides: Partial<Question> = {}): Question {
  return {
    id: 'q-1',
    game_id: 'g-1',
    order_index: 0,
    type: 'quiz',
    prompt: 'What is the largest planet in our solar system?',
    media_url: null,
    media_alt: null,
    time_limit: 30,
    points_multiplier: 1,
    options: [
      { id: 'a', label: 'Mars' },
      { id: 'b', label: 'Jupiter' },
    ],
    correct_answer: { optionId: 'b' },
    ...overrides,
  };
}

describe('Accessibility color contrast & CVD palettes', () => {
  it('meets WCAG AA (>= 4.5:1) for every tile in STANDARD_TILE_PALETTE', () => {
    expect(STANDARD_TILE_PALETTE.length).toBeGreaterThanOrEqual(4);
    for (const spec of STANDARD_TILE_PALETTE) {
      const ratio = computeWcagContrastRatio(spec.textHex, spec.bgHex);
      expect(
        ratio,
        `STANDARD_TILE_PALETTE[${spec.id}] contrast (${spec.textHex} on ${spec.bgHex}) was ${ratio.toFixed(2)}`
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('meets WCAG AA (>= 4.5:1) normally and under worst-case CVD for CVD_SAFE_TILE_PALETTE', () => {
    expect(CVD_SAFE_TILE_PALETTE.length).toBeGreaterThanOrEqual(4);
    for (const spec of CVD_SAFE_TILE_PALETTE) {
      const directRatio = computeWcagContrastRatio(spec.textHex, spec.bgHex);
      expect(
        directRatio,
        `CVD_SAFE_TILE_PALETTE[${spec.id}] direct contrast was ${directRatio.toFixed(2)}`
      ).toBeGreaterThanOrEqual(4.5);

      const worst = worstCaseCvdContrast(spec.textHex, spec.bgHex);
      expect(
        worst.minRatio,
        `CVD_SAFE_TILE_PALETTE[${spec.id}] under ${worst.worstMode} had contrast ${worst.minRatio.toFixed(2)}`
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('describes hex colors across en-US, es-ES, and pt-BR', () => {
    const samples = ['#ef4444', '#3b82f6', '#eab308', '#10b981', '#0072b2'];
    for (const hex of samples) {
      const en = describeColorName(hex, 'en-US');
      const es = describeColorName(hex, 'es-ES');
      const pt = describeColorName(hex, 'pt-BR');

      expect(en.trim().length).toBeGreaterThan(0);
      expect(es.trim().length).toBeGreaterThan(0);
      expect(pt.trim().length).toBeGreaterThan(0);
    }

    expect(describeColorName('#ef4444', 'en-US')).not.toBe(describeColorName('#ef4444', 'es-ES'));
  });
});

describe('Game inclusivity scorecard', () => {
  it('scores 4/4 when all checks pass', () => {
    const questions: Question[] = [
      makeQuestion({
        id: 'q-1',
        media_url: 'https://example.com/jupiter.png',
        media_alt: 'Diagram of Jupiter beside Earth',
        time_limit: 30,
      }),
      makeQuestion({
        id: 'q-2',
        order_index: 1,
        type: 'puzzle',
        prompt: 'Order the inner planets from closest to the Sun to farthest.',
        time_limit: 30,
        options: [
          { id: '1', label: 'Mercury' },
          { id: '2', label: 'Venus' },
          { id: '3', label: 'Earth' },
        ],
        correct_answer: { orderedIds: ['1', '2', '3'] },
      }),
    ];

    const scorecard = evaluateGameInclusivity(questions);
    expect(scorecard.maxScore).toBe(4);
    expect(scorecard.score).toBe(4);
    expect(scorecard.checks.every((c) => c.passed && c.issueCount === 0)).toBe(true);
  });

  it('flags missing media_alt, < 20s puzzle/type_answer timers, and color-dependent prompts', () => {
    const questions: Question[] = [
      makeQuestion({
        id: 'q-1',
        prompt: 'Click the red button to continue.',
        media_url: 'https://example.com/photo.png',
        media_alt: '   ',
        time_limit: 20,
      }),
      makeQuestion({
        id: 'q-2',
        order_index: 1,
        type: 'puzzle',
        prompt: 'Arrange the historical eras.',
        time_limit: 10,
        options: [
          { id: '1', label: 'Ancient' },
          { id: '2', label: 'Medieval' },
          { id: '3', label: 'Modern' },
        ],
        correct_answer: { orderedIds: ['1', '2', '3'] },
      }),
    ];

    const scorecard = evaluateGameInclusivity(questions);
    expect(scorecard.maxScore).toBe(4);
    expect(scorecard.score).toBe(1); // Only clear_prompts passes

    const byId = Object.fromEntries(scorecard.checks.map((c) => [c.id, c]));
    expect(byId.alt_text).toEqual({ id: 'alt_text', passed: false, issueCount: 1 });
    expect(byId.timers).toEqual({ id: 'timers', passed: false, issueCount: 1 });
    expect(byId.color_independent).toEqual({ id: 'color_independent', passed: false, issueCount: 1 });
    expect(byId.clear_prompts).toEqual({ id: 'clear_prompts', passed: true, issueCount: 0 });
  });
});

describe('Inclusive timer pacing helper', () => {
  it('computes effective time limits for standard, extended, relaxed, and untimed modes', () => {
    expect(getEffectiveTimeLimit(20, 'standard')).toBe(20);
    expect(getEffectiveTimeLimit(20)).toBe(20);
    expect(getEffectiveTimeLimit(20, 'extended')).toBe(30);
    expect(getEffectiveTimeLimit(15, 'extended')).toBe(23);
    expect(getEffectiveTimeLimit(20, 'relaxed')).toBe(40);
    expect(getEffectiveTimeLimit(20, 'untimed')).toBeNull();
  });
});
