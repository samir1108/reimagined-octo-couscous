-- insight_confirmations — the reader's correction of an inferred insight.
--
-- Inferred observations are hypotheses. The Mirror lets a person confirm,
-- correct or dismiss any of them, and that verdict must survive reloads and
-- travel across devices. Additive-only migration; no existing table touched.
create table if not exists public.insight_confirmations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  insight_id text not null,
  status text not null check (status in ('confirmed', 'corrected', 'dismissed')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, insight_id)
);

create index if not exists insight_confirmations_user_idx
  on public.insight_confirmations (user_id, updated_at desc);

grant select, insert, update, delete on public.insight_confirmations to authenticated;
grant all on public.insight_confirmations to service_role;

alter table public.insight_confirmations enable row level security;

drop policy if exists "insight confirmations are the reader's own" on public.insight_confirmations;
create policy "insight confirmations are the reader's own"
  on public.insight_confirmations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
