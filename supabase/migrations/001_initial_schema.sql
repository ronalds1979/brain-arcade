-- BrainArcade Initial Database Schema for Supabase
-- Run this script in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)

create extension if not exists pgcrypto;

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Games
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default 'General',
  cover_color text not null default '#7c3aed',
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Questions
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  order_index integer not null default 0,
  type text not null check (type in ('quiz', 'true_false', 'puzzle', 'type_answer')),
  prompt text not null,
  media_url text,
  time_limit integer not null default 20 check (time_limit between 5 and 120),
  points_multiplier integer not null default 1 check (points_multiplier in (1, 2)),
  options jsonb not null default '[]'::jsonb,
  correct_answer jsonb not null,
  created_at timestamptz not null default now()
);

-- 4. Live Game Sessions
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  host_id uuid not null references auth.users(id) on delete cascade,
  pin char(6) not null unique,
  status text not null default 'LOBBY' check (
    status in ('LOBBY', 'QUESTION_INTRO', 'ACTIVE_QUESTION', 'QUESTION_RESULT', 'LEADERBOARD', 'PODIUM', 'ENDED')
  ),
  current_question_index integer not null default 0,
  question_started_at timestamptz,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  ended_at timestamptz
);

-- 5. Players in a Session (supports guest mode)
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  nickname text not null,
  avatar text not null,
  score integer not null default 0,
  streak integer not null default 0,
  best_streak integer not null default 0,
  correct_count integer not null default 0,
  is_kicked boolean not null default false,
  joined_at timestamptz not null default now(),
  unique (session_id, nickname)
);

-- 6. Player Answers
create table if not exists public.player_answers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  answer_payload jsonb not null,
  is_correct boolean not null default false,
  response_time_ms integer not null default 0,
  points_awarded integer not null default 0,
  streak_at_answer integer not null default 0,
  submitted_at timestamptz not null default now(),
  unique (session_id, player_id, question_id)
);

-- Indexes
create index if not exists idx_games_creator on public.games (creator_id, updated_at desc);
create index if not exists idx_questions_game_order on public.questions (game_id, order_index asc);
create index if not exists idx_sessions_pin on public.sessions (pin);
create index if not exists idx_players_session on public.players (session_id, score desc);
create index if not exists idx_player_answers_session_q on public.player_answers (session_id, question_id);

-- Atomic RPC for guest players submitting answers safely
create or replace function public.submit_player_answer(
  p_session_id uuid,
  p_player_id uuid,
  p_question_id uuid,
  p_answer_payload jsonb,
  p_is_correct boolean,
  p_response_time_ms integer,
  p_points_awarded integer,
  p_new_streak integer
)
returns public.player_answers
language plpgsql
security definer
set search_path = public
as $$
declare
  v_answer public.player_answers;
  v_session_status text;
  v_is_kicked boolean;
begin
  select status into v_session_status from public.sessions where id = p_session_id;
  if v_session_status is null or v_session_status not in ('ACTIVE_QUESTION', 'QUESTION_RESULT') then
    raise exception 'Question is not currently accepting answers';
  end if;

  select is_kicked into v_is_kicked from public.players where id = p_player_id and session_id = p_session_id;
  if v_is_kicked is null or v_is_kicked = true then
    raise exception 'Player is not active in this session';
  end if;

  insert into public.player_answers (
    session_id, player_id, question_id, answer_payload,
    is_correct, response_time_ms, points_awarded, streak_at_answer
  )
  values (
    p_session_id, p_player_id, p_question_id, p_answer_payload,
    p_is_correct, p_response_time_ms, p_points_awarded, p_new_streak
  )
  returning * into v_answer;

  update public.players
  set
    score = score + p_points_awarded,
    streak = p_new_streak,
    best_streak = greatest(best_streak, p_new_streak),
    correct_count = correct_count + (case when p_is_correct then 1 else 0 end)
  where id = p_player_id and session_id = p_session_id;

  return v_answer;
end;
$$;

grant execute on function public.submit_player_answer(uuid, uuid, uuid, jsonb, boolean, integer, integer, integer) to anon, authenticated;

-- Enable Row-Level Security
alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.questions enable row level security;
alter table public.sessions enable row level security;
alter table public.players enable row level security;
alter table public.player_answers enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Games policies
create policy "Creators can manage own games"
  on public.games for all
  using (auth.uid() = creator_id)
  with check (auth.uid() = creator_id);

create policy "Anyone can view games in active sessions or public games"
  on public.games for select
  using (
    is_public = true
    or exists (
      select 1 from public.sessions s
      where s.game_id = games.id and s.status <> 'ENDED'
    )
  );

-- Questions policies
create policy "Creators can manage questions for own games"
  on public.questions for all
  using (
    exists (
      select 1 from public.games g
      where g.id = questions.game_id and g.creator_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.games g
      where g.id = questions.game_id and g.creator_id = auth.uid()
    )
  );

create policy "Anyone can view questions for active sessions or public games"
  on public.questions for select
  using (
    exists (
      select 1 from public.sessions s
      where s.game_id = questions.game_id and s.status <> 'ENDED'
    )
    or exists (
      select 1 from public.games g
      where g.id = questions.game_id and g.is_public = true
    )
  );

-- Sessions policies
create policy "Hosts can manage own sessions"
  on public.sessions for all
  using (auth.uid() = host_id)
  with check (auth.uid() = host_id);

create policy "Anyone can read sessions by PIN or ID"
  on public.sessions for select
  using (true);

-- Players policies
create policy "Anyone can read players in a session"
  on public.players for select
  using (true);

create policy "Guest players can join LOBBY sessions"
  on public.players for insert
  with check (
    exists (
      select 1 from public.sessions s
      where s.id = players.session_id and s.status = 'LOBBY'
    )
  );

create policy "Hosts can update players (e.g. kick) in own sessions"
  on public.players for update
  using (
    exists (
      select 1 from public.sessions s
      where s.id = players.session_id and s.host_id = auth.uid()
    )
  );

create policy "Hosts can delete players in own sessions"
  on public.players for delete
  using (
    exists (
      select 1 from public.sessions s
      where s.id = players.session_id and s.host_id = auth.uid()
    )
  );

-- Player Answers policies
create policy "Anyone can read answers in a session"
  on public.player_answers for select
  using (true);

create policy "Players can insert answers for active questions"
  on public.player_answers for insert
  with check (
    exists (
      select 1 from public.sessions s
      where s.id = player_answers.session_id
        and s.status in ('ACTIVE_QUESTION', 'QUESTION_RESULT')
    )
  );

-- Enable Realtime on live tables
alter publication supabase_realtime add table public.sessions;
alter publication supabase_realtime add table public.players;
alter publication supabase_realtime add table public.player_answers;
