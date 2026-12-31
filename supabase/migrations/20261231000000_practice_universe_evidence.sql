-- practice_universe_evidence — one row per user per practice (Practice Universe v3).
--
-- Local evidence is the source of truth offline. When a session signs in and the
-- VITE_PRACTICE_SYNC flag is on, the client merges local + remote evidence and
-- upserts the merged rows here. Additive-only migration; no existing table touched.
create table if not exists public.practice_universe_evidence (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  practice_id text not null,
  domain_id text not null,
  level text not null check (level in ('L0', 'L1', 'L2', 'L3', 'L4', 'L5')),
  completed_at timestamptz not null,
  self_report smallint not null check (self_report between 0 and 10),
  confidence smallint not null check (confidence between 0 and 10),
  attempts integer not null default 1 check (attempts >= 1),
  observations integer,
  note text,
  integration text,
  duration_sec integer,
  source text not null default 'practice' check (source in ('practice', 'v1-migration')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, practice_id)
);

create index if not exists practice_universe_evidence_user_idx
  on public.practice_universe_evidence (user_id, completed_at desc);

grant select, insert, update, delete on public.practice_universe_evidence to authenticated;
grant all on public.practice_universe_evidence to service_role;

alter table public.practice_universe_evidence enable row level security;

drop policy if exists "practice universe evidence is the reader's own" on public.practice_universe_evidence;
create policy "practice universe evidence is the reader's own"
  on public.practice_universe_evidence for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
