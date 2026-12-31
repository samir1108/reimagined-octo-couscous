-- F22 — correction ledger + consent audit (ConsciousOS governance).
--
-- user_corrections   every "not true" / "confirmed" / "corrected" the reader
--                    makes about an observation (the original is never deleted)
-- consent_events     append-only log of consent changes (who granted/revoked
--                    what scope and when) on top of signal_consents
--
-- Additive-only.

create table if not exists public.user_corrections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  observation_id uuid not null references public.evidence_records(id) on delete cascade,
  action text not null check (action in ('not_true', 'confirmed', 'corrected')),
  corrected_value double precision
    check (corrected_value is null or (corrected_value >= 0 and corrected_value <= 1)),
  note text,
  created_at timestamptz not null default now()
);

create index if not exists user_corrections_user_idx
  on public.user_corrections (user_id, created_at desc);

create index if not exists user_corrections_observation_idx
  on public.user_corrections (observation_id);

grant select, insert on public.user_corrections to authenticated;
grant all on public.user_corrections to service_role;

alter table public.user_corrections enable row level security;

drop policy if exists "corrections are the reader's own" on public.user_corrections;
create policy "corrections are the reader's own"
  on public.user_corrections for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.consent_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scope text not null check (scope in ('general', 'health', 'journal', 'relationships', 'behaviour')),
  granted boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists consent_events_user_idx
  on public.consent_events (user_id, created_at desc);

grant select, insert on public.consent_events to authenticated;
grant all on public.consent_events to service_role;

alter table public.consent_events enable row level security;

drop policy if exists "consent events are the reader's own" on public.consent_events;
create policy "consent events are the reader's own"
  on public.consent_events for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
