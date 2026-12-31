-- F9 — durable rate-limit counters.
--
-- Replace the `ai_usage_log` COUNT scan with atomic counters keyed on
-- (user_id, bucket, window_start). `consume_rate_limit` increments and answers
-- in one call, so concurrent requests cannot slip past the limit.

create table if not exists public.rate_limit_counters (
  user_id uuid not null references auth.users(id) on delete cascade,
  bucket text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  primary key (user_id, bucket, window_start)
);

-- counters are service_role only (security definer function below)
alter table public.rate_limit_counters enable row level security;

grant all on public.rate_limit_counters to service_role;

create or replace function public.consume_rate_limit(
  p_user_id uuid,
  p_bucket text,
  p_max integer,
  p_window_seconds integer
) returns table (allowed boolean, remaining integer, reset_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_window timestamptz :=
    to_timestamp(floor(extract(epoch from now()) / greatest(1, p_window_seconds)) * greatest(1, p_window_seconds));
  v_count integer;
begin
  insert into public.rate_limit_counters (user_id, bucket, window_start, count)
  values (p_user_id, p_bucket, v_window, 1)
  on conflict (user_id, bucket, window_start)
  do update set count = public.rate_limit_counters.count + 1
  returning count into v_count;

  return query
    select
      v_count <= p_max,
      greatest(0, p_max - v_count),
      v_window + make_interval(secs => greatest(1, p_window_seconds));
end;
$$;

revoke all on function public.consume_rate_limit(uuid, text, integer, integer) from public;
grant execute on function public.consume_rate_limit(uuid, text, integer, integer) to service_role;

-- housekeeping helper (called by scheduler): delete windows older than a day
create or replace function public.purge_rate_limit_counters()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.rate_limit_counters where window_start < now() - interval '1 day';
$$;

revoke all on function public.purge_rate_limit_counters() from public;
grant execute on function public.purge_rate_limit_counters() to service_role;
