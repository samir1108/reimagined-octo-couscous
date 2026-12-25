-- P2 — state-space check-ins and observation assessments.
--
-- state_space_readings: six self-report axes (0–10) checked in by the reader.
-- observation_assessments: the 8-dimension observation self-report result.
-- Both are reader-owned rows (RLS own). Self-report only — never measurements.

create table if not exists public.state_space_readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  alertness smallint not null default 5 check (alertness between 0 and 10),
  self_awareness smallint not null default 5 check (self_awareness between 0 and 10),
  valence smallint not null default 5 check (valence between 0 and 10),
  clarity smallint not null default 5 check (clarity between 0 and 10),
  openness smallint not null default 5 check (openness between 0 and 10),
  temporal smallint not null default 5 check (temporal between 0 and 10),
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists state_space_readings_user_at_idx
  on public.state_space_readings (user_id, at desc);

alter table public.state_space_readings enable row level security;

grant select, insert, delete on public.state_space_readings to authenticated;
grant all on public.state_space_readings to service_role;

drop policy if exists "state space select own" on public.state_space_readings;
create policy "state space select own"
  on public.state_space_readings for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "state space insert own" on public.state_space_readings;
create policy "state space insert own"
  on public.state_space_readings for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "state space delete own" on public.state_space_readings;
create policy "state space delete own"
  on public.state_space_readings for delete to authenticated
  using (auth.uid() = user_id);

create table if not exists public.observation_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  overall numeric(4, 1) not null check (overall between 0 and 10),
  band text not null default '',
  subscores jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists observation_assessments_user_at_idx
  on public.observation_assessments (user_id, at desc);

alter table public.observation_assessments enable row level security;

grant select, insert, delete on public.observation_assessments to authenticated;
grant all on public.observation_assessments to service_role;

drop policy if exists "observation assessments select own" on public.observation_assessments;
create policy "observation assessments select own"
  on public.observation_assessments for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "observation assessments insert own" on public.observation_assessments;
create policy "observation assessments insert own"
  on public.observation_assessments for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "observation assessments delete own" on public.observation_assessments;
create policy "observation assessments delete own"
  on public.observation_assessments for delete to authenticated
  using (auth.uid() = user_id);
