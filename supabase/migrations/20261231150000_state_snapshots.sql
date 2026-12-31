-- F8 — state snapshots + longitudinal scores + trajectories.
--
-- human_states          one row per reader per day (Unified State Vector snapshot)
-- intelligence_scores   longitudinal V/H/witness/… scores (one row per type per day)
-- growth_trajectories   derived deltas over a window
-- plus a latest-state view. Additive-only.

create table if not exists public.human_states (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  captured_on date not null default ((now() at time zone 'utc')::date),
  v_level numeric,
  h_level numeric,
  state jsonb not null default '{}'::jsonb,
  top_mirrors jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, captured_on)
);

create index if not exists human_states_user_date_idx
  on public.human_states (user_id, captured_on desc);

create table if not exists public.intelligence_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  score_type text not null,
  score numeric,
  band text,
  recorded_on date not null default ((now() at time zone 'utc')::date),
  created_at timestamptz not null default now(),
  unique (user_id, score_type, recorded_on)
);

create index if not exists intelligence_scores_user_type_idx
  on public.intelligence_scores (user_id, score_type, recorded_on desc);

create table if not exists public.growth_trajectories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  metric text not null,
  window_days integer not null,
  delta numeric,
  direction text not null default 'unknown'
    check (direction in ('up', 'down', 'flat', 'unknown')),
  computed_on date not null default ((now() at time zone 'utc')::date),
  created_at timestamptz not null default now(),
  unique (user_id, metric, window_days, computed_on)
);

create index if not exists growth_trajectories_user_metric_idx
  on public.growth_trajectories (user_id, metric, computed_on desc);

-- Latest snapshot per reader (cheap read for dashboards).
create or replace view public.human_state_latest as
  select distinct on (user_id)
    user_id, captured_on, v_level, h_level, state, top_mirrors, created_at
  from public.human_states
  order by user_id, captured_on desc;

grant select, insert on public.human_states to authenticated;
grant select, insert on public.intelligence_scores to authenticated;
grant select, insert on public.growth_trajectories to authenticated;
grant select on public.human_state_latest to authenticated;
grant all on public.human_states to service_role;
grant all on public.intelligence_scores to service_role;
grant all on public.growth_trajectories to service_role;

alter table public.human_states enable row level security;
alter table public.intelligence_scores enable row level security;
alter table public.growth_trajectories enable row level security;

drop policy if exists "human states are the reader's own" on public.human_states;
create policy "human states are the reader's own"
  on public.human_states for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "intelligence scores are the reader's own" on public.intelligence_scores;
create policy "intelligence scores are the reader's own"
  on public.intelligence_scores for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "growth trajectories are the reader's own" on public.growth_trajectories;
create policy "growth trajectories are the reader's own"
  on public.growth_trajectories for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
