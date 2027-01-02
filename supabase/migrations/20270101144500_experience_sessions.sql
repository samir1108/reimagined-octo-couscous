-- Cinematic Session Flow — additive data layer.
--
-- experience_sessions      one cinematic sitting (framework, title, snapshot,
--                          reasons, composer version, status, moods, minutes)
-- experience_step_results  per-step outcome with a unique (session_id, step_index)
--                          so writes are safe to repeat.
--
-- Reflection text stays in the existing private journal store — never here.
-- Additive-only; deletes cascade when the account is deleted.

create table if not exists public.experience_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  framework_id text not null,
  title text not null,
  steps jsonb not null default '[]'::jsonb,
  reasons jsonb not null default '[]'::jsonb,
  composer_version text not null,
  status text not null default 'composed'
    check (status in ('composed', 'active', 'completed', 'left')),
  mood_before text,
  mood_after text,
  minutes_available integer,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists experience_sessions_user_idx
  on public.experience_sessions (user_id, created_at desc);

create index if not exists experience_sessions_status_idx
  on public.experience_sessions (user_id, status);

create table if not exists public.experience_step_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.experience_sessions(id) on delete cascade,
  step_index integer not null check (step_index >= 0),
  kind text not null,
  widget_id text not null,
  outcome text not null check (outcome in ('completed', 'skipped')),
  active_seconds integer not null default 0 check (active_seconds >= 0),
  created_at timestamptz not null default now(),
  unique (session_id, step_index)
);

create index if not exists experience_step_results_session_idx
  on public.experience_step_results (session_id);

grant select, insert, update, delete on public.experience_sessions to authenticated;
grant all on public.experience_sessions to service_role;
grant select, insert, update, delete on public.experience_step_results to authenticated;
grant all on public.experience_step_results to service_role;

alter table public.experience_sessions enable row level security;
alter table public.experience_step_results enable row level security;

drop policy if exists "experience sessions are the reader's own" on public.experience_sessions;
create policy "experience sessions are the reader's own"
  on public.experience_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "experience step results are the reader's own" on public.experience_step_results;
create policy "experience step results are the reader's own"
  on public.experience_step_results for all
  using (
    exists (
      select 1 from public.experience_sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.experience_sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );

-- Feature flag row (default off). Safe to repeat.
insert into public.feature_flags (key, description, enabled)
select 'cinematicSessionFlow', 'Cinematic orb → session → completion flow', false
where not exists (select 1 from public.feature_flags where key = 'cinematicSessionFlow');
