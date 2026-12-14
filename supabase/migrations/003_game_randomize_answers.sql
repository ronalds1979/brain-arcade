-- Add per-game default setting to randomize answer choice order on each live session
alter table public.games
  add column if not exists randomize_answers boolean not null default false;
