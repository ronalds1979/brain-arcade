import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createId } from '@/lib/game/pin';
import {
  AiQuestionResponseSchema,
  QuestionTypeSchema,
  type CorrectAnswer,
  type Question,
  type QuestionOption,
} from '@/types/game';

const RequestSchema = z.object({
  topicOrText: z.string().trim().min(2).max(6000),
  count: z.number().int().min(3).max(10).default(5),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  questionTypes: z.array(QuestionTypeSchema).min(1).max(4).default(['quiz', 'true_false']),
  gameId: z.string().trim().max(128).optional(),
  locale: z.enum(['en-US', 'es-ES', 'pt-BR']).optional(),
});

// 🛡️ Sentinel: Bound per-client AI generation rate to protect Gemini API quota/billing from abuse
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const RATE_LIMIT_MAX_KEYS = 1000;
const rateLimitHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateLimitHits.get(clientKey);
  if (!entry || now >= entry.resetAt) {
    if (rateLimitHits.size >= RATE_LIMIT_MAX_KEYS) {
      for (const [k, v] of rateLimitHits) {
        if (now >= v.resetAt) rateLimitHits.delete(k);
      }
      if (rateLimitHits.size >= RATE_LIMIT_MAX_KEYS) {
        const oldest = rateLimitHits.keys().next().value;
        if (oldest !== undefined) rateLimitHits.delete(oldest);
      }
    }
    rateLimitHits.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  entry.count += 1;
  if (entry.count > RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

// 🛡️ Sentinel: Block cross-site/cross-origin POST abuse against the paid Gemini endpoint
function isSameOriginRequest(request: Request): boolean {
  const secFetchSite = (request.headers.get('sec-fetch-site') ?? '').trim().toLowerCase();
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }
  const origin = (request.headers.get('origin') ?? '').trim();
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

const LOCALE_LANGUAGE_NAMES: Record<'en-US' | 'es-ES' | 'pt-BR', string> = {
  'en-US': 'English (US)',
  'es-ES': 'Spanish (Spain)',
  'pt-BR': 'Portuguese (Brazil)',
};

const RESPONSE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: ['quiz', 'true_false', 'puzzle', 'type_answer'],
          },
          prompt: { type: 'string' },
          time_limit: { type: 'integer' },
          points_multiplier: { type: 'integer', enum: [1, 2] },
          options: {
            type: 'array',
            items: { type: 'string' },
          },
          correct_option_index: { type: 'integer' },
          correct_boolean: { type: 'boolean' },
          puzzle_items_in_correct_order: {
            type: 'array',
            items: { type: 'string' },
          },
          accepted_answers: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: ['type', 'prompt'],
      },
    },
  },
  required: ['questions'],
};

function normalizeGeneratedQuestions(
  raw: z.infer<typeof AiQuestionResponseSchema>['questions'],
  gameId: string
): Question[] {
  return raw.map((item, idx) => {
    const id = createId('q');
    const timeLimit =
      item.time_limit && [10, 15, 20, 30, 60].includes(item.time_limit)
        ? item.time_limit
        : item.type === 'puzzle'
        ? 30
        : 20;
    const multiplier: 1 | 2 = item.points_multiplier === 2 ? 2 : 1;

    if (item.type === 'true_false') {
      const isTrue = item.correct_boolean !== false;
      const options: QuestionOption[] = [
        { id: 'true', label: 'True', colorIndex: 1 },
        { id: 'false', label: 'False', colorIndex: 0 },
      ];
      return {
        id,
        game_id: gameId,
        order_index: idx,
        type: 'true_false',
        prompt: item.prompt,
        time_limit: timeLimit,
        points_multiplier: multiplier,
        options,
        correct_answer: { optionId: isTrue ? 'true' : 'false' },
      };
    }

    if (item.type === 'puzzle') {
      const items =
        item.puzzle_items_in_correct_order &&
        item.puzzle_items_in_correct_order.length >= 3
          ? item.puzzle_items_in_correct_order.slice(0, 4)
          : ['Step 1', 'Step 2', 'Step 3', 'Step 4'];
      const options: QuestionOption[] = items.map((label, optIdx) => ({
        id: `p-${idx}-${optIdx}`,
        label,
        colorIndex: optIdx % 4,
      }));
      const correct_answer: CorrectAnswer = {
        orderedIds: options.map((o) => o.id),
      };
      return {
        id,
        game_id: gameId,
        order_index: idx,
        type: 'puzzle',
        prompt: item.prompt,
        time_limit: Math.max(20, timeLimit),
        points_multiplier: multiplier,
        options,
        correct_answer,
      };
    }

    if (item.type === 'type_answer') {
      const answers =
        item.accepted_answers && item.accepted_answers.length > 0
          ? item.accepted_answers.slice(0, 4)
          : ['Answer'];
      return {
        id,
        game_id: gameId,
        order_index: idx,
        type: 'type_answer',
        prompt: item.prompt,
        time_limit: timeLimit,
        points_multiplier: multiplier,
        options: [],
        correct_answer: {
          acceptedAnswers: answers,
          caseSensitive: false,
        },
      };
    }

    // Default: classic quiz
    const optionTexts =
      item.options && item.options.length >= 2
        ? item.options.slice(0, 4)
        : ['Option A', 'Option B', 'Option C', 'Option D'];
    const optIds = ['a', 'b', 'c', 'd'];
    const options: QuestionOption[] = optionTexts.map((label, optIdx) => ({
      id: optIds[optIdx],
      label,
      colorIndex: optIdx % 4,
    }));
    const correctIdx =
      typeof item.correct_option_index === 'number' &&
      item.correct_option_index >= 0 &&
      item.correct_option_index < options.length
        ? item.correct_option_index
        : 0;

    return {
      id,
      game_id: gameId,
      order_index: idx,
      type: 'quiz',
      prompt: item.prompt,
      time_limit: timeLimit,
      points_multiplier: multiplier,
      options,
      correct_answer: { optionId: options[correctIdx].id },
    };
  });
}

const MAX_REQUEST_BODY_BYTES = 32 * 1024;
const GEMINI_TIMEOUT_MS = 30_000;
const NO_STORE_HEADERS = { 'Cache-Control': 'private, no-store' } as const;

class PayloadTooLargeError extends Error {}

// 🛡️ Sentinel: Cap incoming JSON payload bytes before parsing to prevent memory exhaustion DoS
async function readBoundedJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw new PayloadTooLargeError();
  }
  if (!request.body) throw new SyntaxError('Empty request body');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel().catch(() => undefined);
      throw new PayloadTooLargeError();
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: 'Cross-origin request blocked.' },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const clientKey = forwarded || request.headers.get('x-real-ip')?.trim() || 'local';
  const rateCheck = checkRateLimit(clientKey);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: 'Too many AI generation requests. Please try again shortly.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateCheck.retryAfterSec),
          'Cache-Control': 'private, no-store',
        },
      }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: 'AI question generation is not configured.' },
      { status: 503, headers: { 'Cache-Control': 'private, no-store' } }
    );
  }

  let body: unknown;
  try {
    body = await readBoundedJsonBody(request, MAX_REQUEST_BODY_BYTES);
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json(
        { error: 'Request payload too large.' },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsedReq = RequestSchema.safeParse(body);
  if (!parsedReq.success) {
    return NextResponse.json(
      { error: 'Invalid parameters.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const { topicOrText, count, difficulty, questionTypes, gameId, locale } =
    parsedReq.data;
  const languageHint = locale
    ? `Write all prompts, options, puzzle items, and accepted answers in ${LOCALE_LANGUAGE_NAMES[locale]}, unless the user's pasted source text is clearly written in a different language (in which case match the source text's language).`
    : 'Match the language of the topic or source text provided by the user.';

  try {
    const ai = new GoogleGenAI({ apiKey });
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      system_instruction: [
        'You are an expert educational game designer creating engaging, accurate live multiplayer quiz questions for BrainArcade.',
        'Generate clear, concise prompts suitable for fast-paced live play on phones and classroom screens.',
        languageHint,
        'Rules per question type:',
        '- quiz: provide exactly 4 concise options in "options" and set "correct_option_index" (0..3).',
        '- true_false: set "correct_boolean" to true or false; prompt should be a clear statement.',
        '- puzzle: provide 3 or 4 items in "puzzle_items_in_correct_order" listed in the exact correct chronological/logical order.',
        '- type_answer: provide 1-3 short exact-match acceptable strings in "accepted_answers" (avoid ambiguous long phrases).',
        'Set "time_limit" to 15, 20, or 30, and occasionally set "points_multiplier" to 2 for a harder bonus question.',
      ].join('\n'),
      input: `Create ${count} ${difficulty}-difficulty questions using only these question types: ${questionTypes.join(
        ', '
      )}.\n\nTopic or source text:\n${topicOrText}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: RESPONSE_JSON_SCHEMA,
      },
    }, {
      // 🛡️ Sentinel: Enforce a wall-clock timeout on upstream Gemini generation to prevent hung handlers
      timeout_ms: GEMINI_TIMEOUT_MS,
    });

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error('Empty response from Gemini API.');
    }

    const jsonData = JSON.parse(rawText);
    const validated = AiQuestionResponseSchema.safeParse(jsonData);
    if (!validated.success) {
      throw new Error('AI response did not match the expected question schema.');
    }

    const questions = normalizeGeneratedQuestions(
      validated.data.questions,
      gameId ?? 'draft'
    );

    return NextResponse.json(
      { questions },
      { headers: { 'Cache-Control': 'private, no-store' } }
    );
  } catch (err) {
    // 🛡️ Sentinel: Log detailed errors server-side and return a generic message to avoid leaking SDK/upstream internals
    console.error('AI question generation failed', err instanceof Error ? err.name : 'UnknownError');
    return NextResponse.json(
      { error: 'Failed to generate questions. Please try again shortly.' },
      { status: 500, headers: { 'Cache-Control': 'private, no-store' } }
    );
  }
}
