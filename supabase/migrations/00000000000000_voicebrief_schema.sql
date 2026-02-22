-- =============================================================
-- VoiceBrief Schema Migration
-- =============================================================

-- -----------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------

-- profiles
create table public.profiles (
  id          uuid references auth.users on delete cascade primary key,
  email       text,
  full_name   text,
  avatar_url  text,
  onboarding_completed boolean default false,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- user_preferences
create table public.user_preferences (
  user_id         uuid references public.profiles(id) on delete cascade primary key,
  categories      text[] default '{"world","technology","business"}',
  language        text default 'en',
  voice_gender    text default 'female',
  playback_speed  real default 1.0,
  schedule_time   time default '08:00',
  schedule_enabled boolean default false
);

-- news_articles
create table public.news_articles (
  id            uuid default gen_random_uuid() primary key,
  title         text not null,
  source        text not null,
  source_url    text not null,
  category      text not null,
  summary_short text,
  summary_long  text,
  image_url     text,
  published_at  timestamptz not null,
  created_at    timestamptz default now(),
  unique(source_url)
);

-- briefing_sessions
create table public.briefing_sessions (
  id                uuid default gen_random_uuid() primary key,
  user_id           uuid references public.profiles(id) on delete cascade not null,
  article_ids       uuid[] default '{}',
  started_at        timestamptz default now(),
  completed_at      timestamptz,
  articles_listened int default 0
);

-- quiz_questions
create table public.quiz_questions (
  id             uuid default gen_random_uuid() primary key,
  article_id     uuid references public.news_articles(id) on delete cascade not null,
  question       text not null,
  options        jsonb not null,
  correct_answer int not null,
  explanation    text,
  created_at     timestamptz default now()
);

-- quiz_results
create table public.quiz_results (
  id           uuid default gen_random_uuid() primary key,
  user_id      uuid references public.profiles(id) on delete cascade not null,
  session_id   uuid references public.briefing_sessions(id) on delete cascade not null,
  score        int not null,
  total        int not null,
  answers      jsonb not null,
  completed_at timestamptz default now()
);

-- bookmarks
create table public.bookmarks (
  user_id    uuid references public.profiles(id) on delete cascade,
  article_id uuid references public.news_articles(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, article_id)
);

-- -----------------------------------------------------------
-- 2. Enable Row Level Security on ALL tables
-- -----------------------------------------------------------

alter table public.profiles          enable row level security;
alter table public.user_preferences  enable row level security;
alter table public.news_articles     enable row level security;
alter table public.briefing_sessions enable row level security;
alter table public.quiz_questions    enable row level security;
alter table public.quiz_results      enable row level security;
alter table public.bookmarks         enable row level security;

-- -----------------------------------------------------------
-- 3. RLS Policies
-- -----------------------------------------------------------

-- profiles -----------------------------------------------
-- Owner can read their own row
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

-- Owner can update their own row
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Service role can insert (used by the trigger / server-side)
create policy "profiles_insert_service"
  on public.profiles for insert
  with check (true);

-- user_preferences ---------------------------------------
-- Owner can read their own row
create policy "user_preferences_select_own"
  on public.user_preferences for select
  using (auth.uid() = user_id);

-- Owner can update their own row
create policy "user_preferences_update_own"
  on public.user_preferences for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Owner can insert their own row
create policy "user_preferences_insert_own"
  on public.user_preferences for insert
  with check (auth.uid() = user_id);

-- news_articles ------------------------------------------
-- All authenticated users can read
create policy "news_articles_select_authenticated"
  on public.news_articles for select
  using (auth.role() = 'authenticated');

-- Service role can insert
create policy "news_articles_insert_service"
  on public.news_articles for insert
  with check (true);

-- Service role can update
create policy "news_articles_update_service"
  on public.news_articles for update
  using (true)
  with check (true);

-- briefing_sessions --------------------------------------
-- Owner can read their own rows
create policy "briefing_sessions_select_own"
  on public.briefing_sessions for select
  using (auth.uid() = user_id);

-- Owner can insert their own rows
create policy "briefing_sessions_insert_own"
  on public.briefing_sessions for insert
  with check (auth.uid() = user_id);

-- Owner can update their own rows
create policy "briefing_sessions_update_own"
  on public.briefing_sessions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- quiz_questions -----------------------------------------
-- All authenticated users can read
create policy "quiz_questions_select_authenticated"
  on public.quiz_questions for select
  using (auth.role() = 'authenticated');

-- Service role can insert
create policy "quiz_questions_insert_service"
  on public.quiz_questions for insert
  with check (true);

-- quiz_results -------------------------------------------
-- Owner can read their own rows
create policy "quiz_results_select_own"
  on public.quiz_results for select
  using (auth.uid() = user_id);

-- Owner can insert their own rows
create policy "quiz_results_insert_own"
  on public.quiz_results for insert
  with check (auth.uid() = user_id);

-- bookmarks ----------------------------------------------
-- Owner can read their own rows
create policy "bookmarks_select_own"
  on public.bookmarks for select
  using (auth.uid() = user_id);

-- Owner can insert their own rows
create policy "bookmarks_insert_own"
  on public.bookmarks for insert
  with check (auth.uid() = user_id);

-- Owner can delete their own rows
create policy "bookmarks_delete_own"
  on public.bookmarks for delete
  using (auth.uid() = user_id);

-- -----------------------------------------------------------
-- 4. Auto-update updated_at on profiles
-- -----------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- -----------------------------------------------------------
-- 5. Handle new user signup
-- -----------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );

  insert into public.user_preferences (user_id)
  values (new.id);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
