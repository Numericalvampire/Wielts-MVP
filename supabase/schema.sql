-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles (Public user data, linked to auth.users)
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  full_name text,
  target_band numeric(2,1) default 7.0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Submissions (Raw inputs)
create table public.submissions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  module text check (module in ('speaking', 'writing')) not null,
  task_type text not null, -- 'task1_academic', 'part2_card', etc.
  prompt_text text not null,
  response_text text, -- For Writing or Transcript
  audio_path text, -- For Speaking (Storage path)
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Scores (AI Results)
create table public.scores (
  id uuid default uuid_generate_v4() primary key,
  submission_id uuid references public.submissions(id) not null,
  overall_band numeric(2,1) not null,
  criteria_scores jsonb not null, -- { "fc": 6.0, "lr": 7.0 ... }
  feedback_json jsonb not null, -- Full AI feedback object
  engine_version text not null, -- e.g., 'v1.0-core'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Practice Plans (Generated after scoring)
create table public.practice_plans (
  id uuid default uuid_generate_v4() primary key,
  submission_id uuid references public.submissions(id) not null,
  weakness_tags text[] not null, -- ['grammar', 'past_tense']
  plan_json jsonb not null, -- The full PracticePackage
  status text default 'new', -- 'new', 'completed'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies (Simple for MVP)
alter table public.profiles enable row level security;
alter table public.submissions enable row level security;
alter table public.scores enable row level security;
alter table public.practice_plans enable row level security;

create policy "Users can view own data" on public.submissions for select using (auth.uid() = user_id);
create policy "Users can insert own data" on public.submissions for insert with check (auth.uid() = user_id);
-- (Similar policies for scores/plans needed)
