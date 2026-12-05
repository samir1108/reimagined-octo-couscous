-- ============================================================
-- SESSION LIBRARY — the 1,000-session universe, executable.
--
-- `session_library` holds one canonical row per session. Steps carry the eight
-- layers, an explicit output and a next transition, so the AI composes inside a
-- known journey instead of inventing one. The graph table links prerequisites,
-- related sessions and progression edges.
-- ============================================================

create table if not exists public.session_library (
  id text primary key check (id ~ '^[A-Z]{3}-[0-9]{3}$'),
  universe text not null,
  title text not null,
  methodology text not null,
  objective text not null,
  difficulty smallint not null check (difficulty between 1 and 5),
  steps smallint not null check (steps between 1 and 24),
  minutes smallint not null check (minutes between 1 and 120),
  engines text[] not null default '{}',
  safety text,
  status text not null default 'seed' check (status in ('seed', 'authored', 'validated')),
  created_at timestamptz not null default now()
);

create index if not exists session_library_universe_idx on public.session_library (universe);
create index if not exists session_library_difficulty_idx on public.session_library (difficulty);

create table if not exists public.session_library_steps (
  id text primary key,
  session_id text not null references public.session_library(id) on delete cascade,
  ord smallint not null check (ord between 1 and 24),
  type text not null,
  engine text not null,
  widget_id text not null,
  objective text not null,
  seconds smallint not null check (seconds between 15 and 1800),
  entry text not null,
  interaction text not null,
  ai_role text not null,
  output text not null,
  next_id text,
  safety text,
  layers jsonb not null,
  unique (session_id, ord)
);

create index if not exists session_steps_session_idx on public.session_library_steps (session_id, ord);

create table if not exists public.session_graph (
  session_id text not null references public.session_library(id) on delete cascade,
  related_id text not null references public.session_library(id) on delete cascade,
  kind text not null check (kind in ('prerequisite', 'related', 'next')),
  primary key (session_id, related_id, kind)
);

alter table public.session_library enable row level security;
alter table public.session_library_steps enable row level security;
alter table public.session_graph enable row level security;

drop policy if exists session_library_read on public.session_library;
create policy session_library_read on public.session_library for select to authenticated using (true);

drop policy if exists session_steps_read on public.session_library_steps;
create policy session_steps_read on public.session_library_steps for select to authenticated using (true);

drop policy if exists session_graph_read on public.session_graph;
create policy session_graph_read on public.session_graph for select to authenticated using (true);

-- Writes are service-role only (importer / composer), never client.

create or replace view public.session_library_summary
with (security_invoker = true) as
select
  universe,
  count(*) as sessions,
  round(avg(steps)) as avg_steps,
  round(avg(minutes)) as avg_minutes,
  min(difficulty) as min_difficulty,
  max(difficulty) as max_difficulty,
  count(*) filter (where status = 'validated') as validated
from public.session_library
group by universe;