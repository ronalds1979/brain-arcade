'use client';

import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createId, generateGamePin } from '@/lib/game/pin';
import { sanitizeMediaUrl } from '@/lib/security/media-url';
import {
  buildStarterGame,
  type StarterTemplateMeta,
} from '@/lib/game/starter-games';
import type {
  AnswerPayload,
  CreatorUser,
  Game,
  GameSession,
  GameWithQuestions,
  Player,
  PlayerAnswer,
  Question,
  SessionStatus,
} from '@/types/game';

const LOCAL_STORE_KEY = 'brain-arcade-local-store-v1';
const LOCAL_USER_KEY = 'brain-arcade-local-user-v1';

interface LocalStore {
  games: Game[];
  questions: Question[];
  sessions: GameSession[];
  players: Player[];
  answers: PlayerAnswer[];
}

function readLocalStore(): LocalStore {
  if (typeof window === 'undefined') {
    return { games: [], questions: [], sessions: [], players: [], answers: [] };
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_STORE_KEY);
    if (!raw) {
      return { games: [], questions: [], sessions: [], players: [], answers: [] };
    }
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    return {
      games: parsed.games ?? [],
      questions: parsed.questions ?? [],
      sessions: parsed.sessions ?? [],
      players: parsed.players ?? [],
      answers: parsed.answers ?? [],
    };
  } catch {
    return { games: [], questions: [], sessions: [], players: [], answers: [] };
  }
}

function writeLocalStore(store: LocalStore) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(store));
}

function ensureDemoSeeded(userId: string) {
  const store = readLocalStore();
  const userGames = store.games.filter((g) => g.creator_id === userId);
  const existingTitles = new Set(userGames.map((g) => g.title));

  const keysToSeed: StarterTemplateMeta['key'][] = [
    'abc-fe-modulo-1',
    'abc-fe-modulo-2',
  ];
  if (userGames.length === 0) {
    keysToSeed.push('cosmic-trivia');
  }

  let changed = false;
  for (const key of keysToSeed) {
    const built = buildStarterGame(key, userId);
    if (!existingTitles.has(built.title)) {
      const { questions, ...gameMeta } = built;
      store.games.push({ ...gameMeta, question_count: questions.length });
      store.questions.push(...questions);
      changed = true;
    }
  }

  if (changed) {
    writeLocalStore(store);
  }
}

export const repository = {
  isCloudMode(): boolean {
    return isSupabaseConfigured();
  },

  async getCurrentUser(): Promise<CreatorUser | null> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return null;
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;
      return {
        id: user.id,
        email: user.email ?? '',
        displayName:
          (user.user_metadata?.full_name as string | undefined) ||
          (user.user_metadata?.name as string | undefined) ||
          (user.email ? user.email.split('@')[0] : 'Creator'),
      };
    }

    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(LOCAL_USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as CreatorUser;
    } catch {
      return null;
    }
  },

  async signInWithEmail(email: string, password: string): Promise<CreatorUser> {
    if (!isSupabaseConfigured()) {
      const user: CreatorUser = {
        id: `local-${email.toLowerCase().replace(/[^a-z0-9]/g, '') || 'creator'}`,
        email,
        displayName: email.split('@')[0] || 'Arcade Host',
        isLocalDemo: true,
      };
      window.localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
      ensureDemoSeeded(user.id);
      return user;
    }

    const supabase = getSupabaseBrowserClient()!;
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Sign in failed');
    return {
      id: data.user.id,
      email: data.user.email ?? email,
      displayName:
        (data.user.user_metadata?.full_name as string | undefined) ||
        email.split('@')[0],
    };
  },

  async signUpWithEmail(
    email: string,
    password: string,
    displayName: string
  ): Promise<{
    user: CreatorUser | null;
    needsConfirmation: boolean;
    alreadyRegistered?: boolean;
  }> {
    if (!isSupabaseConfigured()) {
      const user: CreatorUser = {
        id: `local-${email.toLowerCase().replace(/[^a-z0-9]/g, '') || 'creator'}`,
        email,
        displayName: displayName || email.split('@')[0] || 'Arcade Host',
        isLocalDemo: true,
      };
      window.localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
      ensureDemoSeeded(user.id);
      return { user, needsConfirmation: false };
    }

    const supabase = getSupabaseBrowserClient()!;
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: displayName },
        emailRedirectTo: `${origin}/auth/callback`,
      },
    });
    if (error) throw new Error(error.message);
    // Supabase hides existing accounts (anti-enumeration): a repeated sign-up for an
    // already-confirmed email returns a user with no identities and sends no email.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { user: null, needsConfirmation: false, alreadyRegistered: true };
    }
    if (!data.session) {
      return { user: null, needsConfirmation: true };
    }
    return {
      user: {
        id: data.user!.id,
        email: data.user!.email ?? email,
        displayName: displayName || email.split('@')[0],
      },
      needsConfirmation: false,
    };
  },

  async requestPasswordReset(email: string): Promise<void> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      throw new Error('Password reset requires Supabase credentials.');
    }
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/auth/callback?next=/auth/reset`,
    });
    if (error) throw new Error(error.message);
  },

  async updatePassword(newPassword: string): Promise<void> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      throw new Error('Password update requires Supabase credentials.');
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw new Error(error.message);
  },

  async signInWithGoogle(): Promise<void> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      throw new Error('Google OAuth requires Supabase credentials.');
    }
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${origin}/auth/callback`,
      },
    });
    if (error) throw new Error(error.message);
  },

  async signInDemo(): Promise<CreatorUser> {
    const user: CreatorUser = {
      id: 'local-arcade-host',
      email: 'host@brainarcade.local',
      displayName: 'Arcade Host',
      isLocalDemo: true,
    };
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
      ensureDemoSeeded(user.id);
    }
    return user;
  },

  async signOut(): Promise<void> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) await supabase.auth.signOut();
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(LOCAL_USER_KEY);
    }
  },

  async listGames(creatorId: string): Promise<Game[]> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data, error } = await supabase
        .from('games')
        .select('*, questions(count)')
        .eq('creator_id', creatorId)
        .order('updated_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []).map((row) => {
        const countArr = row.questions as Array<{ count: number }> | undefined;
        return {
          id: row.id,
          creator_id: row.creator_id,
          title: row.title,
          description: row.description ?? '',
          category: row.category ?? 'General',
          cover_color: row.cover_color ?? '#7c3aed',
          is_public: Boolean(row.is_public),
          created_at: row.created_at,
          updated_at: row.updated_at,
          question_count: countArr?.[0]?.count ?? 0,
        } satisfies Game;
      });
    }

    const store = readLocalStore();
    return store.games
      .filter((g) => g.creator_id === creatorId)
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      .map((g) => ({
        ...g,
        question_count: store.questions.filter((q) => q.game_id === g.id).length,
      }));
  },

  async getGameWithQuestions(gameId: string): Promise<GameWithQuestions | null> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      // ⚡ Bolt: Fetch game metadata and ordered questions concurrently to eliminate a sequential network round-trip.
      const [
        { data: game, error: gameErr },
        { data: questions, error: qErr },
      ] = await Promise.all([
        supabase.from('games').select('*').eq('id', gameId).maybeSingle(),
        supabase
          .from('questions')
          .select('*')
          .eq('game_id', gameId)
          .order('order_index', { ascending: true }),
      ]);
      if (gameErr) throw new Error(gameErr.message);
      if (!game) return null;
      if (qErr) throw new Error(qErr.message);

      return {
        ...game,
        questions: (questions ?? []) as Question[],
      } as GameWithQuestions;
    }

    const store = readLocalStore();
    const game = store.games.find((g) => g.id === gameId);
    if (!game) return null;
    const questions = store.questions
      .filter((q) => q.game_id === gameId)
      .sort((a, b) => a.order_index - b.order_index);
    return { ...game, questions };
  },

  async createGame(
    creatorId: string,
    input: {
      title: string;
      description?: string;
      category?: string;
      cover_color?: string;
    }
  ): Promise<GameWithQuestions> {
    const now = new Date().toISOString();
    const defaultQuestionId = createId('q');

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data: game, error } = await supabase
        .from('games')
        .insert({
          creator_id: creatorId,
          title: input.title,
          description: input.description ?? '',
          category: input.category ?? 'General',
          cover_color: input.cover_color ?? '#7c3aed',
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);

      const starterQuestion = {
        game_id: game.id,
        order_index: 0,
        type: 'quiz',
        prompt: 'What is your first quiz question?',
        time_limit: 20,
        points_multiplier: 1,
        options: [
          { id: 'a', label: 'Option A', colorIndex: 0 },
          { id: 'b', label: 'Option B', colorIndex: 1 },
          { id: 'c', label: 'Option C', colorIndex: 2 },
          { id: 'd', label: 'Option D', colorIndex: 3 },
        ],
        correct_answer: { optionId: 'a' },
      };

      const { data: insertedQ, error: qErr } = await supabase
        .from('questions')
        .insert(starterQuestion)
        .select('*')
        .single();
      if (qErr) throw new Error(qErr.message);

      return { ...game, questions: [insertedQ as Question] } as GameWithQuestions;
    }

    const store = readLocalStore();
    const game: Game = {
      id: createId('game'),
      creator_id: creatorId,
      title: input.title,
      description: input.description ?? '',
      category: input.category ?? 'General',
      cover_color: input.cover_color ?? '#7c3aed',
      is_public: false,
      created_at: now,
      updated_at: now,
    };
    const question: Question = {
      id: defaultQuestionId,
      game_id: game.id,
      order_index: 0,
      type: 'quiz',
      prompt: 'What is your first quiz question?',
      time_limit: 20,
      points_multiplier: 1,
      options: [
        { id: 'a', label: 'Option A', colorIndex: 0 },
        { id: 'b', label: 'Option B', colorIndex: 1 },
        { id: 'c', label: 'Option C', colorIndex: 2 },
        { id: 'd', label: 'Option D', colorIndex: 3 },
      ],
      correct_answer: { optionId: 'a' },
      created_at: now,
    };
    store.games.push(game);
    store.questions.push(question);
    writeLocalStore(store);
    return { ...game, questions: [question] };
  },

  async createFromStarterTemplate(
    creatorId: string,
    templateKey: StarterTemplateMeta['key']
  ): Promise<GameWithQuestions> {
    const template = buildStarterGame(templateKey, creatorId);

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data: game, error } = await supabase
        .from('games')
        .insert({
          creator_id: creatorId,
          title: template.title,
          description: template.description,
          category: template.category,
          cover_color: template.cover_color,
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);

      const rows = template.questions.map((q, idx) => ({
        game_id: game.id,
        order_index: idx,
        type: q.type,
        prompt: q.prompt,
        media_url: sanitizeMediaUrl(q.media_url),
        media_alt: q.media_alt ?? null,
        time_limit: q.time_limit,
        points_multiplier: q.points_multiplier,
        options: q.options,
        correct_answer: q.correct_answer,
      }));

      const { data: questions, error: qErr } = await supabase
        .from('questions')
        .insert(rows)
        .select('*')
        .order('order_index', { ascending: true });
      if (qErr) throw new Error(qErr.message);

      return { ...game, questions: (questions ?? []) as Question[] } as GameWithQuestions;
    }

    const store = readLocalStore();
    const { questions, ...gameMeta } = template;
    store.games.push({ ...gameMeta, question_count: questions.length });
    store.questions.push(...questions);
    writeLocalStore(store);
    return template;
  },

  async saveGameWithQuestions(
    game: Game,
    questions: Question[]
  ): Promise<GameWithQuestions> {
    const now = new Date().toISOString();
    const normalizedQuestions = questions.map((q, index) => ({
      ...q,
      game_id: game.id,
      order_index: index,
      media_url: sanitizeMediaUrl(q.media_url),
    }));

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data: updatedGame, error: gErr } = await supabase
        .from('games')
        .update({
          title: game.title,
          description: game.description,
          category: game.category,
          cover_color: game.cover_color,
          is_public: game.is_public,
          randomize_answers: Boolean(game.randomize_answers),
          updated_at: now,
        })
        .eq('id', game.id)
        .select('*')
        .single();
      if (gErr) throw new Error(gErr.message);

      const { error: delErr } = await supabase
        .from('questions')
        .delete()
        .eq('game_id', game.id);
      if (delErr) throw new Error(delErr.message);

      if (normalizedQuestions.length > 0) {
        const rows = normalizedQuestions.map((q) => ({
          id: q.id,
          game_id: game.id,
          order_index: q.order_index,
          type: q.type,
          prompt: q.prompt,
          media_url: sanitizeMediaUrl(q.media_url),
          media_alt: q.media_alt || null,
          time_limit: q.time_limit,
          points_multiplier: q.points_multiplier,
          options: q.options,
          correct_answer: q.correct_answer,
        }));
        const { data: savedQs, error: insErr } = await supabase
          .from('questions')
          .insert(rows)
          .select('*')
          .order('order_index', { ascending: true });
        if (insErr) throw new Error(insErr.message);

        return {
          ...updatedGame,
          questions: (savedQs ?? []) as Question[],
        } as GameWithQuestions;
      }

      return { ...updatedGame, questions: [] } as GameWithQuestions;
    }

    const store = readLocalStore();
    const updatedGame: Game = {
      ...game,
      updated_at: now,
      question_count: normalizedQuestions.length,
    };
    store.games = store.games.map((g) => (g.id === game.id ? updatedGame : g));
    store.questions = [
      ...store.questions.filter((q) => q.game_id !== game.id),
      ...normalizedQuestions,
    ];
    writeLocalStore(store);
    return { ...updatedGame, questions: normalizedQuestions };
  },

  async duplicateGame(gameId: string, creatorId: string): Promise<GameWithQuestions> {
    const source = await this.getGameWithQuestions(gameId);
    if (!source) throw new Error('Game not found');
    const now = new Date().toISOString();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data: copyGame, error } = await supabase
        .from('games')
        .insert({
          creator_id: creatorId,
          title: `${source.title} (Copy)`,
          description: source.description,
          category: source.category,
          cover_color: source.cover_color,
          is_public: false,
          randomize_answers: Boolean(source.randomize_answers),
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);

      const rows = source.questions.map((q, idx) => ({
        game_id: copyGame.id,
        order_index: idx,
        type: q.type,
        prompt: q.prompt,
        media_url: sanitizeMediaUrl(q.media_url),
        media_alt: q.media_alt ?? null,
        time_limit: q.time_limit,
        points_multiplier: q.points_multiplier,
        options: q.options,
        correct_answer: q.correct_answer,
      }));
      const { data: copyQuestions, error: qErr } = await supabase
        .from('questions')
        .insert(rows)
        .select('*')
        .order('order_index', { ascending: true });
      if (qErr) throw new Error(qErr.message);

      return { ...copyGame, questions: (copyQuestions ?? []) as Question[] } as GameWithQuestions;
    }

    const store = readLocalStore();
    const newGameId = createId('game');
    const newGame: Game = {
      ...source,
      id: newGameId,
      creator_id: creatorId,
      title: `${source.title} (Copy)`,
      created_at: now,
      updated_at: now,
      question_count: source.questions.length,
    };
    const newQuestions = source.questions.map((q, idx) => ({
      ...q,
      id: createId('q'),
      game_id: newGameId,
      order_index: idx,
      created_at: now,
    }));
    store.games.push(newGame);
    store.questions.push(...newQuestions);
    writeLocalStore(store);
    return { ...newGame, questions: newQuestions };
  },

  async deleteGame(gameId: string): Promise<void> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { error } = await supabase.from('games').delete().eq('id', gameId);
      if (error) throw new Error(error.message);
      return;
    }

    const store = readLocalStore();
    store.games = store.games.filter((g) => g.id !== gameId);
    store.questions = store.questions.filter((q) => q.game_id !== gameId);
    writeLocalStore(store);
  },

  async createSession(gameId: string, hostId: string): Promise<GameSession> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data: gameMeta } = await supabase
        .from('games')
        .select('randomize_answers')
        .eq('id', gameId)
        .maybeSingle();
      const initialSettings = {
        randomizeAnswers: Boolean(gameMeta?.randomize_answers),
      };

      for (let attempt = 0; attempt < 5; attempt += 1) {
        const pin = generateGamePin();
        const { data, error } = await supabase
          .from('sessions')
          .insert({
            game_id: gameId,
            host_id: hostId,
            pin,
            status: 'LOBBY',
            current_question_index: 0,
            settings: initialSettings,
          })
          .select('*')
          .single();
        if (!error && data) return data as GameSession;
      }
      throw new Error('Could not generate a unique Game PIN. Please try again.');
    }

    const store = readLocalStore();
    const gameMeta = store.games.find((g) => g.id === gameId);
    const existingPins = new Set(store.sessions.map((s) => s.pin));
    let pin = generateGamePin();
    while (existingPins.has(pin)) {
      pin = generateGamePin();
    }

    const session: GameSession = {
      id: createId('sess'),
      game_id: gameId,
      host_id: hostId,
      pin,
      status: 'LOBBY',
      current_question_index: 0,
      question_started_at: null,
      settings: {
        randomizeAnswers: Boolean(gameMeta?.randomize_answers),
      },
      created_at: new Date().toISOString(),
      ended_at: null,
    };
    store.sessions.push(session);
    writeLocalStore(store);
    return session;
  },

  async getSessionById(sessionId: string): Promise<GameSession | null> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .eq('id', sessionId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return (data as GameSession) ?? null;
    }

    const store = readLocalStore();
    return store.sessions.find((s) => s.id === sessionId) ?? null;
  },

  async getSessionByPin(pin: string): Promise<GameSession | null> {
    const cleanPin = pin.trim();
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .eq('pin', cleanPin)
        .neq('status', 'ENDED')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return (data as GameSession) ?? null;
    }

    const store = readLocalStore();
    const matches = store.sessions
      .filter((s) => s.pin === cleanPin && s.status !== 'ENDED')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return matches[0] ?? null;
  },

  async updateSessionState(
    sessionId: string,
    patch: {
      status?: SessionStatus;
      current_question_index?: number;
      question_started_at?: string | null;
      ended_at?: string | null;
      settings?: Record<string, unknown>;
    }
  ): Promise<GameSession> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data, error } = await supabase
        .from('sessions')
        .update(patch)
        .eq('id', sessionId)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return data as GameSession;
    }

    const store = readLocalStore();
    let updated: GameSession | null = null;
    store.sessions = store.sessions.map((s) => {
      if (s.id === sessionId) {
        updated = { ...s, ...patch };
        return updated;
      }
      return s;
    });
    writeLocalStore(store);
    if (!updated) throw new Error('Session not found');
    return updated;
  },

  async joinSession(
    pin: string,
    nickname: string,
    avatar: string
  ): Promise<{ session: GameSession; player: Player }> {
    const session = await this.getSessionByPin(pin);
    if (!session) {
      throw new Error('No active game found with that 6-digit PIN.');
    }
    if (session.status !== 'LOBBY') {
      throw new Error('This game has already started. Ask the host for a new room.');
    }

    const cleanNick = nickname.trim().slice(0, 20);
    if (cleanNick.length < 1) {
      throw new Error('Please enter a nickname.');
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data, error } = await supabase
        .from('players')
        .insert({
          session_id: session.id,
          nickname: cleanNick,
          avatar,
        })
        .select('*')
        .single();

      if (error) {
        if (error.code === '23505') {
          throw new Error('That nickname is already taken in this room. Pick another!');
        }
        throw new Error(error.message);
      }
      return { session, player: data as Player };
    }

    const store = readLocalStore();
    const duplicate = store.players.find(
      (p) =>
        p.session_id === session.id &&
        !p.is_kicked &&
        p.nickname.toLowerCase() === cleanNick.toLowerCase()
    );
    if (duplicate) {
      throw new Error('That nickname is already taken in this room. Pick another!');
    }

    const player: Player = {
      id: createId('player'),
      session_id: session.id,
      nickname: cleanNick,
      avatar,
      score: 0,
      streak: 0,
      best_streak: 0,
      correct_count: 0,
      is_kicked: false,
      joined_at: new Date().toISOString(),
    };
    store.players.push(player);
    writeLocalStore(store);
    return { session, player };
  },

  async listPlayers(sessionId: string): Promise<Player[]> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data, error } = await supabase
        .from('players')
        .select('*')
        .eq('session_id', sessionId)
        .order('joined_at', { ascending: true });
      if (error) throw new Error(error.message);
      return (data ?? []) as Player[];
    }

    const store = readLocalStore();
    return store.players
      .filter((p) => p.session_id === sessionId)
      .sort((a, b) => new Date(a.joined_at).getTime() - new Date(b.joined_at).getTime());
  },

  async kickPlayer(playerId: string): Promise<void> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { error } = await supabase
        .from('players')
        .update({ is_kicked: true })
        .eq('id', playerId);
      if (error) throw new Error(error.message);
      return;
    }

    const store = readLocalStore();
    store.players = store.players.map((p) =>
      p.id === playerId ? { ...p, is_kicked: true } : p
    );
    writeLocalStore(store);
  },

  async submitAnswer(params: {
    sessionId: string;
    playerId: string;
    questionId: string;
    answerPayload: AnswerPayload;
    isCorrect: boolean;
    responseTimeMs: number;
    pointsAwarded: number;
    newStreak: number;
  }): Promise<PlayerAnswer> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data, error } = await supabase.rpc('submit_player_answer', {
        p_session_id: params.sessionId,
        p_player_id: params.playerId,
        p_question_id: params.questionId,
        p_answer_payload: params.answerPayload,
        p_is_correct: params.isCorrect,
        p_response_time_ms: params.responseTimeMs,
        p_points_awarded: params.pointsAwarded,
        p_new_streak: params.newStreak,
      });

      if (!error && data) {
        return data as PlayerAnswer;
      }

      // Graceful fallback if RPC isn't deployed yet
      const { data: fallback, error: fbErr } = await supabase
        .from('player_answers')
        .insert({
          session_id: params.sessionId,
          player_id: params.playerId,
          question_id: params.questionId,
          answer_payload: params.answerPayload,
          is_correct: params.isCorrect,
          response_time_ms: params.responseTimeMs,
          points_awarded: params.pointsAwarded,
          streak_at_answer: params.newStreak,
        })
        .select('*')
        .single();
      if (fbErr) throw new Error(fbErr.message);
      return fallback as PlayerAnswer;
    }

    const store = readLocalStore();
    const existing = store.answers.find(
      (a) =>
        a.session_id === params.sessionId &&
        a.player_id === params.playerId &&
        a.question_id === params.questionId
    );
    if (existing) return existing;

    const answer: PlayerAnswer = {
      id: createId('ans'),
      session_id: params.sessionId,
      player_id: params.playerId,
      question_id: params.questionId,
      answer_payload: params.answerPayload,
      is_correct: params.isCorrect,
      response_time_ms: params.responseTimeMs,
      points_awarded: params.pointsAwarded,
      streak_at_answer: params.newStreak,
      submitted_at: new Date().toISOString(),
    };
    store.answers.push(answer);

    store.players = store.players.map((p) => {
      if (p.id !== params.playerId) return p;
      return {
        ...p,
        score: p.score + params.pointsAwarded,
        streak: params.newStreak,
        best_streak: Math.max(p.best_streak, params.newStreak),
        correct_count: p.correct_count + (params.isCorrect ? 1 : 0),
      };
    });

    writeLocalStore(store);
    return answer;
  },

  async listAnswersForQuestion(
    sessionId: string,
    questionId: string
  ): Promise<PlayerAnswer[]> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data, error } = await supabase
        .from('player_answers')
        .select('*')
        .eq('session_id', sessionId)
        .eq('question_id', questionId);
      if (error) throw new Error(error.message);
      return (data ?? []) as PlayerAnswer[];
    }

    const store = readLocalStore();
    return store.answers.filter(
      (a) => a.session_id === sessionId && a.question_id === questionId
    );
  },

  async getPlayerAnswerForQuestion(
    sessionId: string,
    playerId: string,
    questionId: string
  ): Promise<PlayerAnswer | null> {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient()!;
      const { data, error } = await supabase
        .from('player_answers')
        .select('*')
        .eq('session_id', sessionId)
        .eq('player_id', playerId)
        .eq('question_id', questionId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return (data as PlayerAnswer) ?? null;
    }

    const store = readLocalStore();
    return (
      store.answers.find(
        (a) =>
          a.session_id === sessionId &&
          a.player_id === playerId &&
          a.question_id === questionId
      ) ?? null
    );
  },
};
