-- E6 — the outcome ledger.
--
-- The brain learns how a reader IS (Twin evidence), but nothing recorded
-- whether what it suggested actually helped. One row per sitting outcome:
-- was it finished, and (when the reader answers) did it help. The client-side
-- ledger (src/lib/intelligence/outcomeLedger.ts) turns these into per-practice
-- effectiveness the decider and genome weights can trust.
--
-- The reader owns every row: insert/select/update only when auth.uid() is the
-- owner. No deletes — history is evidence, not a scoreboard.

create table if not exists public.outcome_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id text,
  practice_id text not null check (char_length(practice_id) between 1 and 160),
  loop_id text,
  at timestamptz not null default now(),
  completed boolean not null default true,
  helped text check (helped is null or helped in ('yes', 'somewhat', 'no')),
  created_at timestamptz not null default now()
);

create index if not exists outcome_ledger_user_at_idx
  on public.outcome_ledger (user_id, at desc);
create index if not exists outcome_ledger_user_practice_idx
  on public.outcome_ledger (user_id, practice_id);
create index if not exists outcome_ledger_session_idx
  on public.outcome_ledger (session_id);

alter table public.outcome_ledger enable row level security;

grant select, insert, update on public.outcome_ledger to authenticated;
grant all on public.outcome_ledger to service_role;

drop policy if exists "outcome ledger select own" on public.outcome_ledger;
create policy "outcome ledger select own"
  on public.outcome_ledger for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "outcome ledger insert own" on public.outcome_ledger;
create policy "outcome ledger insert own"
  on public.outcome_ledger for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "outcome ledger update own" on public.outcome_ledger;
create policy "outcome ledger update own"
  on public.outcome_ledger for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
