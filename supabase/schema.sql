-- ============================================================================
-- CefrPro — Supabase PostgreSQL Schema (Production-Ready)
-- Run this SQL inside your Supabase SQL Editor
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. USERS TABLE
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  username text not null unique,
  password_hash text not null,
  telegram_username text,
  role text not null default 'student' check (role in ('student', 'admin')),
  is_banned boolean not null default false,
  weighted_score double precision not null default 0,
  average_accuracy double precision not null default 0,
  tests_completed integer not null default 0,
  daily_generations_count integer not null default 0,
  last_generation_date date,
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_users_weighted_score on public.users (weighted_score desc);
create index if not exists idx_users_username on public.users (lower(username));

-- 2. GENERATED TESTS (Shared Test Bank)
create table if not exists public.generated_tests (
  id uuid primary key default gen_random_uuid(),
  exam_type text not null check (exam_type in ('CEFR', 'IELTS')),
  level text not null check (level in ('A2', 'B1', 'B2', 'C1', 'Academic', 'General')),
  skill text not null check (skill in ('Reading', 'Listening', 'Grammar')),
  topic text not null,
  question_count integer not null default 10,
  passage_or_transcript text not null,
  audio_url text,
  questions_json jsonb not null,
  is_reported boolean not null default false,
  status text not null default 'active' check (status in ('active', 'verified', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists idx_generated_tests_lookup
  on public.generated_tests (exam_type, level, skill, question_count, status);
create index if not exists idx_generated_tests_reported
  on public.generated_tests (is_reported) where is_reported = true;

-- 3. TEST RESULTS
create table if not exists public.test_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  test_id uuid not null references public.generated_tests (id) on delete cascade,
  user_answers jsonb not null default '{}'::jsonb,
  correct_answers integer not null default 0,
  total_questions integer not null default 0,
  accuracy double precision not null default 0,
  earned_points double precision not null default 0,
  estimated_grade text not null,
  is_first_attempt boolean not null default true,
  time_spent_seconds integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_test_results_user_test on public.test_results (user_id, test_id);
create index if not exists idx_test_results_created_at on public.test_results (created_at desc);

-- 4. QUESTION REPORTS (Moderation Queue)
create table if not exists public.question_reports (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.generated_tests (id) on delete cascade,
  question_index integer not null,
  user_id uuid references public.users (id) on delete set null,
  reason text not null default 'Incorrect or ambiguous AI question',
  status text not null default 'open' check (status in ('open', 'fixed', 'dismissed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_question_reports_status on public.question_reports (status, created_at desc);

-- 5. TEST ATTEMPTS (In-progress timer & draft recovery)
create table if not exists public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  test_id uuid not null references public.generated_tests (id) on delete cascade,
  draft_answers jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed'))
);

create index if not exists idx_test_attempts_user_test on public.test_attempts (user_id, test_id, status);

-- ============================================================================
-- ROW LEVEL SECURITY (Server API routes use SUPABASE_SERVICE_ROLE_KEY)
-- Lock down direct anon access so answers & password hashes are never exposed.
-- ============================================================================
alter table public.users enable row level security;
alter table public.generated_tests enable row level security;
alter table public.test_results enable row level security;
alter table public.question_reports enable row level security;
alter table public.test_attempts enable row level security;

-- Deny direct public reads/writes by default; all access goes through
-- verified Next.js API Route Handlers using SUPABASE_SERVICE_ROLE_KEY.
