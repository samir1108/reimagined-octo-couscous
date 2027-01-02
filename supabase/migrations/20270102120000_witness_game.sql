-- THE WITNESS (game 01 / 11) — data layer.
--
-- Prefix game_witness_* so the game's tables never collide with legacy
-- `games` / `game_sessions` used by the older training library.
--
-- Tables
--   game_witness_levels      the 105-level catalog (7 worlds × 15 levels)
--   game_witness_sessions    one play-through of a level
--   game_witness_attempts    one attempt; idempotent by (user_id, attempt_key)
--   game_witness_progress    per-level best state (PK: user_id, level_id)
--   game_witness_events      analytics events (no PII)
--   game_witness_rewards     karma grants; idempotent by (user_id, idempotency_key)
--   game_witness_reflections optional reflections after a level
--   game_witness_settings    per-user accessibility / audio / difficulty
--
-- Additive and re-runnable. Owner-scoped RLS on every table.

-- ── 1. Catalog ───────────────────────────────────────────────────────────────
create table if not exists public.game_witness_levels (
  id                  text primary key,
  world_id            text not null,
  level_index         integer not null check (level_index between 1 and 15),
  title               text not null,
  objective           text not null,
  primary_mechanic    text not null,
  secondary_mechanic  text,
  tier                text not null check (tier in ('intro', 'skill', 'mastery')),
  seed                bigint not null default 1,
  config              jsonb not null default '{}'::jsonb,
  duration_seconds    integer,
  star_silver         integer not null default 60,
  star_gold           integer not null default 85,
  is_active           boolean not null default true,
  created_at          timestamptz not null default now(),
  unique (world_id, level_index)
);

create index if not exists game_witness_levels_world_idx
  on public.game_witness_levels (world_id, level_index);

-- ── 2. Sessions ──────────────────────────────────────────────────────────────
create table if not exists public.game_witness_sessions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  level_id        text references public.game_witness_levels(id) on delete set null,
  world_id        text,
  status          text not null default 'active'
                  check (status in ('active', 'completed', 'abandoned')),
  started_at      timestamptz not null default now(),
  ended_at        timestamptz,
  duration_ms     integer not null default 0 check (duration_ms >= 0),
  attempts        integer not null default 0,
  hints_used      integer not null default 0,
  best_score      integer not null default 0,
  best_accuracy   numeric not null default 0,
  difficulty      text not null default 'auto',
  meta            jsonb not null default '{}'::jsonb
);

create index if not exists game_witness_sessions_user_idx
  on public.game_witness_sessions (user_id, started_at desc);

create index if not exists game_witness_sessions_level_idx
  on public.game_witness_sessions (level_id, status);

-- ── 3. Attempts (idempotent) ─────────────────────────────────────────────────
create table if not exists public.game_witness_attempts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  session_id    uuid references public.game_witness_sessions(id) on delete cascade,
  level_id      text references public.game_witness_levels(id) on delete set null,
  world_id      text,
  attempt_key   text not null,
  attempt_no    integer not null default 1,
  completed     boolean not null default false,
  accuracy      numeric not null default 0 check (accuracy >= 0 and accuracy <= 100),
  score         integer not null default 0,
  duration_ms   integer not null default 0,
  hints_used    integer not null default 0,
  difficulty    text not null default 'auto',
  created_at    timestamptz not null default now(),
  unique (user_id, attempt_key)
);

create index if not exists game_witness_attempts_level_idx
  on public.game_witness_attempts (level_id, created_at desc);

-- ── 4. Progress ──────────────────────────────────────────────────────────────
create table if not exists public.game_witness_progress (
  user_id         uuid not null references auth.users(id) on delete cascade,
  level_id        text not null references public.game_witness_levels(id) on delete cascade,
  completed       boolean not null default false,
  best_accuracy   numeric not null default 0 check (best_accuracy >= 0 and best_accuracy <= 100),
  best_score      integer not null default 0,
  attempts        integer not null default 0,
  stars           smallint not null default 0 check (stars between 0 and 3),
  last_played_at  timestamptz,
  updated_at      timestamptz not null default now(),
  primary key (user_id, level_id)
);

-- ── 5. Events ────────────────────────────────────────────────────────────────
create table if not exists public.game_witness_events (
  id          bigserial primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  event       text not null,
  level_id    text,
  world_id    text,
  payload     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

create index if not exists game_witness_events_user_idx
  on public.game_witness_events (user_id, created_at desc);

-- ── 6. Rewards (idempotent) ──────────────────────────────────────────────────
create table if not exists public.game_witness_rewards (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  idempotency_key  text not null,
  kind             text not null,
  amount           integer not null default 0 check (amount >= 0),
  reason           text,
  meta             jsonb not null default '{}'::jsonb,
  granted_at       timestamptz not null default now(),
  unique (user_id, idempotency_key)
);

create index if not exists game_witness_rewards_user_idx
  on public.game_witness_rewards (user_id, granted_at desc);

-- ── 7. Reflections ───────────────────────────────────────────────────────────
create table if not exists public.game_witness_reflections (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  level_id    text references public.game_witness_levels(id) on delete set null,
  session_id  uuid references public.game_witness_sessions(id) on delete set null,
  prompt      text,
  response    text not null check (char_length(response) between 1 and 4000),
  created_at  timestamptz not null default now()
);

create index if not exists game_witness_reflections_user_idx
  on public.game_witness_reflections (user_id, created_at desc);

-- ── 8. Settings ──────────────────────────────────────────────────────────────
create table if not exists public.game_witness_settings (
  user_id             uuid primary key references auth.users(id) on delete cascade,
  reduced_motion      boolean not null default false,
  audio_enabled       boolean not null default true,
  ambience_volume     numeric not null default 0.5 check (ambience_volume >= 0 and ambience_volume <= 1),
  adaptive_difficulty boolean not null default true,
  manual_difficulty   text not null default 'auto'
                      check (manual_difficulty in ('auto', 'intro', 'skill', 'mastery')),
  text_scale          numeric not null default 1
                      check (text_scale in (1, 1.15, 1.3)),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ── Grants ───────────────────────────────────────────────────────────────────
grant select on public.game_witness_levels to authenticated;
grant all on public.game_witness_levels to service_role;

grant select, insert, update, delete on public.game_witness_sessions to authenticated;
grant all on public.game_witness_sessions to service_role;

grant select, insert, update, delete on public.game_witness_attempts to authenticated;
grant all on public.game_witness_attempts to service_role;

grant select, insert, update, delete on public.game_witness_progress to authenticated;
grant all on public.game_witness_progress to service_role;

grant select, insert on public.game_witness_events to authenticated;
grant all on public.game_witness_events to service_role;

grant select on public.game_witness_rewards to authenticated;
grant all on public.game_witness_rewards to service_role;

grant select, insert, delete on public.game_witness_reflections to authenticated;
grant all on public.game_witness_reflections to service_role;

grant select, insert, update on public.game_witness_settings to authenticated;
grant all on public.game_witness_settings to service_role;

-- ── RLS ──────────────────────────────────────────────────────────────────────
alter table public.game_witness_levels     enable row level security;
alter table public.game_witness_sessions   enable row level security;
alter table public.game_witness_attempts   enable row level security;
alter table public.game_witness_progress   enable row level security;
alter table public.game_witness_events     enable row level security;
alter table public.game_witness_rewards    enable row level security;
alter table public.game_witness_reflections enable row level security;
alter table public.game_witness_settings   enable row level security;

drop policy if exists "witness levels are a public read" on public.game_witness_levels;
create policy "witness levels are a public read"
  on public.game_witness_levels for select
  to authenticated
  using (is_active);

drop policy if exists "witness sessions are the player's own" on public.game_witness_sessions;
create policy "witness sessions are the player's own"
  on public.game_witness_sessions for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "witness attempts are the player's own" on public.game_witness_attempts;
create policy "witness attempts are the player's own"
  on public.game_witness_attempts for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "witness progress is the player's own" on public.game_witness_progress;
create policy "witness progress is the player's own"
  on public.game_witness_progress for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "witness events are the player's own" on public.game_witness_events;
create policy "witness events are the player's own"
  on public.game_witness_events for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "witness rewards are a read for their owner" on public.game_witness_rewards;
create policy "witness rewards are a read for their owner"
  on public.game_witness_rewards for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "witness reflections are the player's own" on public.game_witness_reflections;
create policy "witness reflections are the player's own"
  on public.game_witness_reflections for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "witness settings are the player's own" on public.game_witness_settings;
create policy "witness settings are the player's own"
  on public.game_witness_settings for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── updated_at ───────────────────────────────────────────────────────────────
drop trigger if exists trg_game_witness_progress_touch on public.game_witness_progress;
create trigger trg_game_witness_progress_touch
  before update on public.game_witness_progress
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_game_witness_settings_touch on public.game_witness_settings;
create trigger trg_game_witness_settings_touch
  before update on public.game_witness_settings
  for each row execute function public.touch_updated_at();

-- ── RPC: idempotent reward grant ─────────────────────────────────────────────
create or replace function public.game_witness_grant_reward(
  p_key     text,
  p_kind    text,
  p_amount  integer,
  p_reason  text default null,
  p_meta    jsonb default '{}'::jsonb
) returns table (granted boolean, reward_id uuid, amount integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.game_witness_rewards%rowtype;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;
  if coalesce(p_key, '') = '' then
    raise exception 'idempotency key required';
  end if;

  select * into v_row
    from public.game_witness_rewards
   where user_id = v_uid and idempotency_key = p_key;
  if found then
    return query select false, v_row.id, v_row.amount;
    return;
  end if;

  insert into public.game_witness_rewards (user_id, idempotency_key, kind, amount, reason, meta)
  values (v_uid, p_key, p_kind, greatest(0, coalesce(p_amount, 0)), p_reason, coalesce(p_meta, '{}'::jsonb))
  returning * into v_row;

  return query select true, v_row.id, v_row.amount;
end;
$$;

grant execute on function public.game_witness_grant_reward(text, text, integer, text, jsonb) to authenticated;

-- ── RPC: record attempt + progress (idempotent) ──────────────────────────────
create or replace function public.game_witness_record_attempt(
  p_attempt_key   text,
  p_level_id      text,
  p_world_id      text,
  p_completed     boolean,
  p_accuracy      numeric,
  p_score         integer,
  p_duration_ms   integer default 0,
  p_hints_used    integer default 0,
  p_difficulty    text default 'auto',
  p_session_id    uuid default null
) returns public.game_witness_progress
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_inserted boolean := false;
  v_stars smallint;
  v_acc numeric := least(100, greatest(0, coalesce(p_accuracy, 0)));
  v_row public.game_witness_progress%rowtype;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  insert into public.game_witness_attempts (
    user_id, session_id, level_id, world_id, attempt_key,
    completed, accuracy, score, duration_ms, hints_used, difficulty
  ) values (
    v_uid, p_session_id, p_level_id, p_world_id, p_attempt_key,
    coalesce(p_completed, false), v_acc, coalesce(p_score, 0),
    greatest(0, coalesce(p_duration_ms, 0)), greatest(0, coalesce(p_hints_used, 0)),
    coalesce(p_difficulty, 'auto')
  )
  on conflict (user_id, attempt_key) do nothing;

  v_inserted := found;

  if v_inserted and coalesce(p_completed, false) then
    v_stars := case when v_acc >= 90 then 3 when v_acc >= 70 then 2 else 1 end;

    insert into public.game_witness_progress (user_id, level_id, completed, best_accuracy, best_score, attempts, stars, last_played_at)
    values (v_uid, p_level_id, true, v_acc, coalesce(p_score, 0), 1, v_stars, now())
    on conflict (user_id, level_id) do update set
      completed      = true,
      best_accuracy  = greatest(public.game_witness_progress.best_accuracy, excluded.best_accuracy),
      best_score     = greatest(public.game_witness_progress.best_score, excluded.best_score),
      attempts       = public.game_witness_progress.attempts + 1,
      stars          = greatest(public.game_witness_progress.stars, excluded.stars),
      last_played_at = now();
  elsif v_inserted then
    insert into public.game_witness_progress (user_id, level_id, completed, best_accuracy, best_score, attempts, stars, last_played_at)
    values (v_uid, p_level_id, false, v_acc, coalesce(p_score, 0), 1, 0::smallint, now())
    on conflict (user_id, level_id) do update set
      best_accuracy  = greatest(public.game_witness_progress.best_accuracy, excluded.best_accuracy),
      best_score     = greatest(public.game_witness_progress.best_score, excluded.best_score),
      attempts       = public.game_witness_progress.attempts + 1,
      last_played_at = now();
  end if;

  select * into v_row from public.game_witness_progress r
   where r.user_id = v_uid and r.level_id = p_level_id;
  return v_row;
end;
$$;

grant execute on function public.game_witness_record_attempt(text, text, text, boolean, numeric, integer, integer, integer, text, uuid) to authenticated;

-- ── Analytics view (service role only) ───────────────────────────────────────
create or replace view public.game_witness_level_stats as
select
  a.level_id,
  count(*) as attempts,
  count(*) filter (where a.completed) as completions,
  round(avg(a.accuracy), 1) as avg_accuracy,
  round(avg(a.duration_ms) / 1000.0, 1) as avg_seconds,
  round(avg(a.hints_used), 2) as avg_hints
from public.game_witness_attempts a
group by a.level_id;

revoke all on public.game_witness_level_stats from authenticated;
grant select on public.game_witness_level_stats to service_role;

notify pgrst, 'reload schema';
