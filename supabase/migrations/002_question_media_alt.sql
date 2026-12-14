-- Add accessible image alt-text column to questions
alter table public.questions
  add column if not exists media_alt text;
