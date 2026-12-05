-- ============================================================
-- WIDGET TELEMETRY — the server sink for the kit's own signals
--
-- One row per widget lifecycle event. No copy, no reader scoring: ids, engine,
-- variant, timings, optional quality. Readers can insert their own events; the
-- rollup view is aggregated, so the tuning panel never shows people.
-- ============================================================

create table if not exists public.widget_telemetry (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  widget_id text not null,
  engine text not null,
  variant text check (variant in ('a', 'b')),
  kind text not null check (kind in ('started', 'completed', 'skipped', 'abandoned', 'errored')),
  at timestamptz not null default now(),
  active_ms integer check (active_ms is null or active_ms between 0 and 86400000),
  paused_ms integer check (paused_ms is null or paused_ms between 0 and 86400000),
  duration_sec integer check (duration_sec is null or duration_sec between 0 and 1800),
  quality_score integer check (quality_score is null or quality_score between 0 and 100),
  spec_title text,
  created_at timestamptz not null default now()
);

create index if not exists widget_telemetry_widget_idx on public.widget_telemetry (widget_id);
create index if not exists widget_telemetry_variant_idx on public.widget_telemetry (widget_id, variant);
create index if not exists widget_telemetry_at_idx on public.widget_telemetry (at desc);

alter table public.widget_telemetry enable row level security;

drop policy if exists widget_telemetry_insert_own on public.widget_telemetry;
create policy widget_telemetry_insert_own
  on public.widget_telemetry
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists widget_telemetry_select_own on public.widget_telemetry;
create policy widget_telemetry_select_own
  on public.widget_telemetry
  for select
  to authenticated
  using (user_id = auth.uid());

-- Aggregated readout: one row per widget and variant, 30-day window.
create or replace view public.widget_telemetry_rollup
with (security_invoker = true) as
select
  widget_id,
  engine,
  coalesce(variant, 'a') as variant,
  count(*) filter (where kind = 'started') as started,
  count(*) filter (where kind = 'completed') as completed,
  count(*) filter (where kind = 'skipped') as skipped,
  count(*) filter (where kind = 'abandoned') as abandoned,
  round(
    (count(*) filter (where kind = 'completed'))::numeric
      / greatest(count(*) filter (where kind = 'started'), 1),
    3
  ) as completion_rate,
  percentile_cont(0.5) within group (order by active_ms) filter (where active_ms is not null) as median_active_ms
from public.widget_telemetry
where at > now() - interval '30 days'
group by widget_id, engine, coalesce(variant, 'a');