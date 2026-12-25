-- P1 — declare and harden the dream log (`dream_entries`).
--
-- The table already existed in production with this shape (content, dream_date,
-- ai_analysis jsonb, ...). This migration brings it into the migration history
-- so schema drift stays at zero, adds the user/date index, and re-asserts the
-- reader-owns-own-rows policies. Dreams are symbolic reflections — never
-- diagnostics or predictions.

create table if not exists public.dream_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dream_date date not null default current_date,
  content text not null,
  emotions text[] default '{}'::text[],
  symbols text[] default '{}'::text[],
  ai_decoded_theme text,
  ai_analysis jsonb default '{}'::jsonb,
  samskara_links text[] default '{}'::text[],
  lucidity_level integer default 0,
  vividness integer default 5,
  linked_theme_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists dream_entries_user_created_idx
  on public.dream_entries (user_id, created_at desc);

alter table public.dream_entries enable row level security;

grant select, insert, update, delete on public.dream_entries to authenticated;
grant all on public.dream_entries to service_role;

drop policy if exists "Users can view own dreams" on public.dream_entries;
create policy "Users can view own dreams"
  on public.dream_entries for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create own dreams" on public.dream_entries;
create policy "Users can create own dreams"
  on public.dream_entries for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own dreams" on public.dream_entries;
create policy "Users can update own dreams"
  on public.dream_entries for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own dreams" on public.dream_entries;
create policy "Users can delete own dreams"
  on public.dream_entries for delete to authenticated
  using (auth.uid() = user_id);
