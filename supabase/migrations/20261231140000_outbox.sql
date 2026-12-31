-- outbox — durable fan-out for post-completion work (F7).
--
-- Completions write here instead of fire-and-forget invokes. The
-- `outbox-worker` edge function drains rows with retries + backoff.
-- Additive-only.

create table if not exists public.outbox (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  topic text not null,
  payload jsonb not null default '{}'::jsonb,
  idempotency_key text,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'done', 'failed')),
  attempts integer not null default 0,
  available_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  last_error text
);

create index if not exists outbox_pending_idx
  on public.outbox (status, available_at)
  where status = 'pending';

create unique index if not exists outbox_idempotency_idx
  on public.outbox (idempotency_key)
  where idempotency_key is not null;

create index if not exists outbox_user_idx
  on public.outbox (user_id, created_at desc);

grant select, insert on public.outbox to authenticated;
grant all on public.outbox to service_role;

alter table public.outbox enable row level security;

drop policy if exists "outbox events are the reader's own" on public.outbox;
create policy "outbox events are the reader's own"
  on public.outbox for select
  using (auth.uid() = user_id);

drop policy if exists "readers can enqueue their own outbox events" on public.outbox;
create policy "readers can enqueue their own outbox events"
  on public.outbox for insert
  with check (auth.uid() = user_id);

-- Enqueue one memory-synthesis job per active reader for the previous UTC day.
-- Idempotent: the unique idempotency_key makes re-runs safe.
create or replace function public.enqueue_daily_memory_synthesis()
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.outbox (user_id, topic, payload, idempotency_key)
  select distinct
    s.user_id,
    'memory.synthesize',
    jsonb_build_object(
      'date',
      to_char((now() at time zone 'utc') - interval '1 day', 'YYYY-MM-DD')
    ),
    'memory:' || s.user_id || ':' || to_char((now() at time zone 'utc') - interval '1 day', 'YYYY-MM-DD')
  from public.sessions s
  where s.created_at >= now() - interval '2 days'
  on conflict (idempotency_key) do nothing;
$$;

revoke all on function public.enqueue_daily_memory_synthesis() from public;
grant execute on function public.enqueue_daily_memory_synthesis() to service_role;
