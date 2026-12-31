-- evidence_records — the single Observation store (ConsciousOS F4).
--
-- One row per observation across every source (onboarding, check-in, journal,
-- guide, session, game, wearable, life event, assessment). Provenance,
-- confidence, validity, consent scope and ontology version are mandatory so
-- old data stays interpretable as the taxonomy evolves. Additive-only.

create table if not exists public.evidence_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  universe_id text,
  system_id text,
  mirror_id text,
  dimension_key text,
  layer text not null default 'state'
    check (layer in ('identity','state','pattern','mechanism','development','integration','transformation')),
  kind text not null default 'reported'
    check (kind in ('measured','reported','inferred')),
  value double precision
    check (value is null or (value >= 0 and value <= 1)),
  qualitative text,
  source text not null
    check (source in ('onboarding','checkin','journal','guide','session','game','behaviour','wearable','life_event','assessment')),
  source_id text,
  method text not null default 'unspecified',
  confidence double precision not null default 0.5
    check (confidence >= 0 and confidence <= 1),
  context text,
  observed_at timestamptz not null default now(),
  valid_until timestamptz,
  prev_value double precision
    check (prev_value is null or (prev_value >= 0 and prev_value <= 1)),
  delta double precision,
  user_verified boolean not null default false,
  consent_scope text not null default 'general'
    check (consent_scope in ('general','health','journal','relationships','behaviour')),
  ontology_version text not null default 'co.v1.0',
  created_at timestamptz not null default now(),
  -- every observation must point at something it measures
  check (mirror_id is not null or dimension_key is not null or universe_id is not null)
);

create index if not exists evidence_records_user_time_idx
  on public.evidence_records (user_id, observed_at desc);

create index if not exists evidence_records_user_dimension_idx
  on public.evidence_records (user_id, dimension_key, observed_at desc);

create index if not exists evidence_records_user_mirror_idx
  on public.evidence_records (user_id, mirror_id, observed_at desc);

create index if not exists evidence_records_user_layer_idx
  on public.evidence_records (user_id, layer);

grant select, insert, update, delete on public.evidence_records to authenticated;
grant all on public.evidence_records to service_role;

alter table public.evidence_records enable row level security;

drop policy if exists "evidence records are the reader's own" on public.evidence_records;
create policy "evidence records are the reader's own"
  on public.evidence_records for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
