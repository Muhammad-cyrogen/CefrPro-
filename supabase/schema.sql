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

-- ============================================================================
-- SCALE-READY POSTGRESQL RPC FUNCTIONS (TZ v4.0)
-- ============================================================================

-- 1. Unlimited Shared Test Bank lookup using NOT EXISTS (verified tests prioritized)
create or replace function public.get_unattempted_test(
  p_user_id uuid,
  p_exam_type text,
  p_level text,
  p_skill text,
  p_topic text default 'Random',
  p_question_count integer default 10
)
returns setof public.generated_tests
language sql
stable
as $$
  select gt.*
  from public.generated_tests gt
  where gt.exam_type = p_exam_type
    and gt.level = p_level
    and gt.skill = p_skill
    and gt.question_count = p_question_count
    and gt.is_reported = false
    and gt.status <> 'archived'
    and (p_topic = 'Random' or lower(gt.topic) = lower(p_topic))
    and not exists (
      select 1
      from public.test_results tr
      where tr.user_id = p_user_id
        and tr.test_id = gt.id
    )
  order by
    case when gt.status = 'verified' then 0 else 1 end asc,
    gt.created_at desc
  limit 1;
$$;

-- 2. Paginated SQL Leaderboard with period filtering (daily / weekly / monthly / all)
create or replace function public.get_leaderboard_page(
  p_period text default 'all',
  p_limit integer default 25,
  p_offset integer default 0
)
returns table (
  rank bigint,
  user_id uuid,
  first_name text,
  last_name text,
  username text,
  weighted_score double precision,
  average_accuracy double precision,
  tests_completed bigint,
  last_active_at timestamptz,
  total_count bigint
)
language sql
stable
as $$
  with cutoff as (
    select case
      when p_period = 'daily' then now() - interval '1 day'
      when p_period = 'weekly' then now() - interval '7 days'
      when p_period = 'monthly' then now() - interval '30 days'
      else to_timestamp(0)
    end as since_ts
  ),
  aggregated as (
    select
      u.id as user_id,
      u.first_name,
      u.last_name,
      u.username,
      case
        when p_period = 'all' then u.weighted_score
        else coalesce(round(sum(tr.earned_points)::numeric, 1)::double precision, 0)
      end as weighted_score,
      case
        when p_period = 'all' then u.average_accuracy
        else coalesce(round(avg(tr.accuracy)::numeric, 1)::double precision, 0)
      end as average_accuracy,
      case
        when p_period = 'all' then u.tests_completed::bigint
        else count(tr.id)::bigint
      end as tests_completed,
      u.last_active_at
    from public.users u
    left join public.test_results tr
      on tr.user_id = u.id
      and p_period <> 'all'
      and tr.created_at >= (select since_ts from cutoff)
    where u.is_banned = false
    group by u.id
    having p_period = 'all' or count(tr.id) > 0
  ),
  ranked as (
    select
      row_number() over (order by weighted_score desc, average_accuracy desc, last_active_at desc) as rank,
      user_id,
      first_name,
      last_name,
      username,
      weighted_score,
      average_accuracy,
      tests_completed,
      last_active_at,
      count(*) over () as total_count
    from aggregated
  )
  select *
  from ranked
  order by rank asc
  limit greatest(1, least(p_limit, 100))
  offset greatest(0, p_offset);
$$;

-- 3. Aggregated per-user skill weakness breakdown computed in PostgreSQL
create or replace function public.get_admin_skill_stats()
returns table (
  user_id uuid,
  skill text,
  attempts bigint,
  avg_accuracy integer
)
language sql
stable
as $$
  select
    tr.user_id,
    gt.skill,
    count(*)::bigint as attempts,
    round(avg(tr.accuracy))::integer as avg_accuracy
  from public.test_results tr
  join public.generated_tests gt on gt.id = tr.test_id
  group by tr.user_id, gt.skill;
$$;

-- ============================================================================
-- RETENTION & TELEGRAM RECOVERY TABLES (TZ v4.0 Steps 6 & 7)
-- ============================================================================

alter table public.users add column if not exists telegram_chat_id bigint;
alter table public.users add column if not exists streak_days integer not null default 0;
alter table public.users add column if not exists last_streak_date date;
alter table public.users add column if not exists target_goal text;

-- 6. SAVED VOCABULARY
create table if not exists public.saved_vocabulary (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  word text not null,
  translation_uz text not null,
  context_sentence text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_vocabulary_user on public.saved_vocabulary (user_id, created_at desc);

-- 7. PASSWORD RESET OTPS (Telegram Bot Recovery)
create table if not exists public.password_reset_otps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  code text not null,
  expires_at timestamptz not null,
  used boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_password_reset_otps_user on public.password_reset_otps (user_id, used, expires_at desc);

alter table public.saved_vocabulary enable row level security;
alter table public.password_reset_otps enable row level security;

-- 8. WRITING SUBMISSIONS (TZ v5.0 AI Writing Grader)
create table if not exists public.writing_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  exam_type text not null check (exam_type in ('CEFR', 'IELTS')),
  task_type text not null check (task_type in ('ielts_task1', 'ielts_task2', 'cefr_letter', 'cefr_essay')),
  prompt_title text not null,
  prompt_text text not null,
  essay_text text not null,
  word_count integer not null default 0,
  overall_score text not null,
  numeric_band double precision not null default 0,
  evaluation_json jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_writing_submissions_user on public.writing_submissions (user_id, created_at desc);

alter table public.writing_submissions enable row level security;

-- 9. TEACHER DASHBOARD & CLASSROOMS (TZ v5.0 Step 2)
alter table public.users drop constraint if exists users_role_check;
alter table public.users add constraint users_role_check check (role in ('student', 'teacher', 'admin'));

create table if not exists public.classrooms (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  target_level text not null default 'CEFR B2',
  join_code text not null unique,
  created_at timestamptz not null default now()
);

create index if not exists idx_classrooms_teacher on public.classrooms (teacher_id, created_at desc);

create table if not exists public.classroom_members (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms (id) on delete cascade,
  student_id uuid not null references public.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (classroom_id, student_id)
);

create index if not exists idx_classroom_members_student on public.classroom_members (student_id);

create table if not exists public.classroom_assignments (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms (id) on delete cascade,
  title text not null,
  exam_type text not null check (exam_type in ('CEFR', 'IELTS')),
  level text not null check (level in ('A2', 'B1', 'B2', 'C1', 'Academic', 'General')),
  skill text not null check (skill in ('Reading', 'Listening', 'Grammar')),
  topic text not null default 'Random',
  question_count integer not null default 10,
  due_date date,
  created_at timestamptz not null default now()
);

create index if not exists idx_classroom_assignments_classroom on public.classroom_assignments (classroom_id, created_at desc);

alter table public.classrooms enable row level security;
alter table public.classroom_members enable row level security;
alter table public.classroom_assignments enable row level security;

-- 10. AI SPEAKING SIMULATOR & SUBSCRIPTIONS / PAYMENTS (TZ v5.0 Steps 3 & 4)
alter table public.users add column if not exists plan text not null default 'free' check (plan in ('free', 'pro'));
alter table public.users add column if not exists plan_expires_at timestamptz;

create table if not exists public.speaking_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  exam_type text not null check (exam_type in ('CEFR', 'IELTS')),
  part text not null check (part in ('part1', 'part2', 'part3', 'cefr_speaking')),
  prompt_title text not null,
  prompt_text text not null,
  transcript_text text not null default '',
  duration_seconds integer not null default 0,
  overall_score text not null,
  numeric_band double precision not null default 0,
  evaluation_json jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_speaking_submissions_user on public.speaking_submissions (user_id, created_at desc);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  provider text not null default 'manual' check (provider in ('manual', 'payme', 'click')),
  amount_uzs integer not null default 49000,
  plan text not null default 'pro',
  status text not null default 'paid' check (status in ('pending', 'paid', 'failed')),
  external_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_payments_user on public.payments (user_id, created_at desc);

alter table public.speaking_submissions enable row level security;
alter table public.payments enable row level security;

-- Ensure Supabase service_role always has full server-side access
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant all privileges on all functions in schema public to service_role;
