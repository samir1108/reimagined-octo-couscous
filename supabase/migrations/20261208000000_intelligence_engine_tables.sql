-- Intelligence engine: the tables the composer's learning loop writes to.
--
-- WHY THIS EXISTS
-- These five tables are declared in earlier migrations but do not exist in the
-- database. `scripts/check-schema-drift.mjs` measured the gap and the cause:
-- the database was provisioned from a schema state later than the earliest
-- migrations describe, and the migration ledger was populated to match the
-- migration file set exactly (215 files, 215 ledger rows, none missing either
-- way) rather than accumulated as migrations were applied. So the ledger is
-- not evidence that anything ran.
--
-- Replaying the original migrations would be wrong: they describe a schema
-- world from before the current one evolved. These are written against today's
-- shape and today's conventions, deliberately, for the tables the engine needs.
--
-- Every table is additive: `create table if not exists`, no drop, no change to
-- an existing table, no data touched.

-- ── What the reader observed during a sitting ──────────────────────────────
-- Collected by src/components/temple/WitnessReflection.tsx, which is built and
-- currently rendered nowhere. Written by src/lib/intelligence/witnessSessions.ts.
create table if not exists public.witness_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid,
  session_date timestamptz not null default now(),
  duration_minutes integer not null default 0 check (duration_minutes >= 0),
  emotions_felt text,
  emotions_custom text,
  body_sensations text,
  body_custom text,
  thoughts_observed text,
  thoughts_custom text,
  head_notes text,
  heart_notes text,
  gut_notes text,
  overall_rating integer check (overall_rating >= 1 and overall_rating <= 5),
  standout_moment text,
  created_at timestamptz not null default now()
);

create index if not exists witness_sessions_user_date_idx
  on public.witness_sessions (user_id, session_date desc);

alter table public.witness_sessions enable row level security;

drop policy if exists "witness sessions are the reader's own" on public.witness_sessions;
create policy "witness sessions are the reader's own"
  on public.witness_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Detected patterns: what keeps recurring ───────────────────────────────
-- The reader's own reports aggregated over time. Confidence travels with the
-- row, so a surface cannot present a two-observation pattern as a trait.
create table if not exists public.user_patterns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pattern_type text not null,
  label text not null,
  description text not null default '',
  observations integer not null default 0 check (observations >= 0),
  confidence numeric not null default 0 check (confidence >= 0 and confidence <= 1),
  evidence_ids text[] not null default '{}',
  alternative_explanations text[] not null default '{}',
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  confirmed_by_user boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists user_patterns_user_type_label_idx
  on public.user_patterns (user_id, pattern_type, label);

create index if not exists user_patterns_confidence_idx
  on public.user_patterns (user_id, confidence desc);

alter table public.user_patterns enable row level security;

drop policy if exists "patterns are the reader's own" on public.user_patterns;
create policy "patterns are the reader's own"
  on public.user_patterns for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── What a practice actually changed ──────────────────────────────────────
-- Feeds the practice-choice engine. Written from session completion, not
-- inferred from what the practice is *supposed* to do.
create table if not exists public.practice_effectiveness (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  practice_id text not null,
  dimension text not null,
  sittings integer not null default 0 check (sittings >= 0),
  total_quality numeric not null default 0 check (total_quality >= 0),
  mean_quality numeric generated always as (
    case when sittings = 0 then null else total_quality / sittings end
  ) stored,
  mean_seconds numeric,
  last_sitting_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists practice_effectiveness_user_practice_dim_idx
  on public.practice_effectiveness (user_id, practice_id, dimension);

alter table public.practice_effectiveness enable row level security;

drop policy if exists "effectiveness is the reader's own" on public.practice_effectiveness;
create policy "effectiveness is the reader's own"
  on public.practice_effectiveness for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── What the reader said after a sitting ──────────────────────────────────
create table if not exists public.session_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid,
  spine_id uuid,
  rating integer check (rating >= 1 and rating <= 5),
  note text,
  energy_before text,
  energy_after text,
  created_at timestamptz not null default now()
);

create index if not exists session_feedback_user_created_idx
  on public.session_feedback (user_id, created_at desc);

alter table public.session_feedback enable row level security;

drop policy if exists "feedback is the reader's own" on public.session_feedback;
create policy "feedback is the reader's own"
  on public.session_feedback for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Consented N-of-1 trials ───────────────────────────────────────────────
-- A trial only exists with the reader's consent, and stores the baseline it
-- was measured against so an effect estimate cannot be invented afterwards.
create table if not exists public.living_experiments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  question text not null,
  intervention text not null,
  outcome_metric text not null,
  baseline numeric,
  baseline_sittings integer not null default 0 check (baseline_sittings >= 0),
  exposure_sittings integer not null default 0 check (exposure_sittings >= 0),
  outcome numeric,
  confounders text[] not null default '{}',
  status text not null default 'proposed' check (status in ('proposed', 'running', 'paused', 'closed')),
  consent_given boolean not null default false,
  consent_at timestamptz,
  started_at timestamptz,
  closed_at timestamptz,
  effect_estimate numeric,
  effect_uncertainty numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists living_experiments_user_status_idx
  on public.living_experiments (user_id, status);

alter table public.living_experiments enable row level security;

drop policy if exists "experiments are the reader's own" on public.living_experiments;
create policy "experiments are the reader's own"
  on public.living_experiments for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);