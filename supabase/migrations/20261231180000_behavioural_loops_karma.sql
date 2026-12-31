-- F16 — behavioural loops + karma action ledger.
--
-- behavioural_loops  confirmed/observed patterns from the loop catalog
-- karma_actions      intention → action → consequence → correction ledger
--
-- Deliberately no points/reward columns: karma here is pattern mapping, not a
-- score. Additive-only.

create table if not exists public.behavioural_loops (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  loop_id text not null,
  label text,
  chain jsonb not null default '{}'::jsonb,
  severity integer check (severity is null or (severity >= 1 and severity <= 10)),
  awareness integer check (awareness is null or (awareness >= 0 and awareness <= 10)),
  status text not null default 'observed'
    check (status in ('observed', 'confirmed', 'dismissed', 'resolved')),
  evidence_ids text[] not null default '{}',
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, loop_id)
);

create index if not exists behavioural_loops_user_status_idx
  on public.behavioural_loops (user_id, status, last_seen_at desc);

create table if not exists public.karma_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  intention text,
  action text not null,
  consequence text,
  awareness integer check (awareness is null or (awareness >= 0 and awareness <= 10)),
  correction text,
  user_verified boolean not null default false,
  observed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists karma_actions_user_time_idx
  on public.karma_actions (user_id, observed_at desc);

grant select, insert, update, delete on public.behavioural_loops to authenticated;
grant select, insert, update, delete on public.karma_actions to authenticated;
grant all on public.behavioural_loops to service_role;
grant all on public.karma_actions to service_role;

alter table public.behavioural_loops enable row level security;
alter table public.karma_actions enable row level security;

drop policy if exists "behavioural loops are the reader's own" on public.behavioural_loops;
create policy "behavioural loops are the reader's own"
  on public.behavioural_loops for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "karma actions are the reader's own" on public.karma_actions;
create policy "karma actions are the reader's own"
  on public.karma_actions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
