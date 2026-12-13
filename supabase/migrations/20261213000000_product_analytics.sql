-- Product analytics: first-party events (GA-class visibility, data stays in Supabase).
--
-- Privacy contract (health app — enforced by the client sink, documented here):
--   event names + categorical properties ONLY. Never journal text, chat
--   content, raw health values, or free-text console output. Errors keep a
--   truncated message for clustering; stacks never persist here (Sentry only).
--
-- Reads: aggregates via the views below, service_role only. The table itself
-- has an insert-only policy for authenticated users claiming their own id.

create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  event text not null,
  properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists analytics_events_event_time_idx
  on public.analytics_events (event, created_at desc);
create index if not exists analytics_events_user_time_idx
  on public.analytics_events (user_id, created_at desc);

alter table public.analytics_events enable row level security;

drop policy if exists analytics_events_insert_own on public.analytics_events;
create policy analytics_events_insert_own
  on public.analytics_events
  for insert
  to authenticated
  with check (user_id = auth.uid());

revoke all on public.analytics_events from public, anon, authenticated;
grant insert on public.analytics_events to authenticated;

-- Daily active users + volume, straight off the events ledger.
create or replace view public.analytics_daily_active as
select
  date_trunc('day', created_at)::date as day,
  count(distinct user_id) as active_users,
  count(*) as events
from public.analytics_events
group by 1
order by 1 desc;

-- Onboarding funnel by first-open week: opened → onboarded → first session.
create or replace view public.analytics_onboarding_funnel as
with firsts as (
  select
    user_id,
    min(created_at) filter (where event = 'app_open') as opened_at,
    min(created_at) filter (where event = 'onboarding_completed') as onboarded_at,
    min(created_at) filter (where event = 'session_completed') as first_session_at
  from public.analytics_events
  group by user_id
)
select
  date_trunc('week', opened_at)::date as cohort_week,
  count(*) as opened,
  count(onboarded_at) as onboarded,
  count(first_session_at) as first_session_done
from firsts
where opened_at is not null
group by 1
order by 1 desc;

-- Weekly retention by first-seen cohort (week 0 = their first week).
create or replace view public.analytics_retention_weekly as
with cohorts as (
  select user_id, date_trunc('week', min(created_at))::date as cohort_week
  from public.analytics_events
  group by user_id
), activity as (
  select distinct user_id, date_trunc('week', created_at)::date as week
  from public.analytics_events
  where event in ('app_open', 'session_completed', 'session_started')
)
select
  c.cohort_week,
  ((a.week - c.cohort_week) / 7)::int as week_offset,
  count(distinct a.user_id) as active_users
from cohorts c
join activity a on a.user_id = c.user_id
group by 1, 2
order by 1, 2;

revoke all on public.analytics_daily_active, public.analytics_onboarding_funnel, public.analytics_retention_weekly
  from public, anon, authenticated;
grant select on public.analytics_daily_active, public.analytics_onboarding_funnel, public.analytics_retention_weekly
  to service_role;
