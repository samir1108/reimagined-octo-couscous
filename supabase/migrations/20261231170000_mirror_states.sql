-- F11 — lazy mirror states (118 × 7 layers), one row per reader per mirror.
-- Additive-only.

create table if not exists public.mirror_states (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mirror_id text not null,
  label text,
  master text,
  observations integer not null default 0,
  confidence double precision not null default 0
    check (confidence >= 0 and confidence <= 1),
  layers jsonb not null default '{}'::jsonb,
  computed_at timestamptz not null default now(),
  unique (user_id, mirror_id)
);

create index if not exists mirror_states_user_idx
  on public.mirror_states (user_id, computed_at desc);

create index if not exists mirror_states_user_master_idx
  on public.mirror_states (user_id, master);

grant select, insert, update, delete on public.mirror_states to authenticated;
grant all on public.mirror_states to service_role;

alter table public.mirror_states enable row level security;

drop policy if exists "mirror states are the reader's own" on public.mirror_states;
create policy "mirror states are the reader's own"
  on public.mirror_states for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
