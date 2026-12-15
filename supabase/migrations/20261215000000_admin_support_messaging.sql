-- Admin <-> user messaging.
--
-- Two channels, one system:
--   notifications (existing table): admin announcements land here as
--     type='system', metadata.kind='admin_message'; appear in the app bell
--     (realtime) automatically. Support replies land as 'support_reply'.
--   support_messages: two-way threads, one implicit thread per user.
--   admin_messages: send log (who sent what to whom, delivered count).
--
-- Admin authority = a user_roles row with role='admin' (same check the
-- client useAdminRole hook performs). The edge function re-verifies
-- server-side; RLS here is the second wall, not the only one.

create or replace function public.is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and exists (
      select 1 from public.user_roles
      where user_id = auth.uid() and role = 'admin'
    );
$$;

-- ── Support threads ────────────────────────────────────────────────────────
create table if not exists public.support_messages (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  sender_id uuid not null,
  sender_role text not null check (sender_role in ('user', 'admin')),
  body text not null check (char_length(body) between 1 and 4000),
  read_by_admin_at timestamptz,
  read_by_user_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists support_messages_user_time_idx
  on public.support_messages (user_id, created_at);

alter table public.support_messages enable row level security;

drop policy if exists "support select own or admin" on public.support_messages;
create policy "support select own or admin"
  on public.support_messages for select to authenticated
  using (user_id = auth.uid() or public.is_app_admin());

drop policy if exists "support insert own or admin reply" on public.support_messages;
create policy "support insert own or admin reply"
  on public.support_messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and (
      (sender_role = 'user' and user_id = auth.uid())
      or (sender_role = 'admin' and public.is_app_admin())
    )
  );

drop policy if exists "support update own or admin" on public.support_messages;
create policy "support update own or admin"
  on public.support_messages for update to authenticated
  using (user_id = auth.uid() or public.is_app_admin())
  with check (user_id = auth.uid() or public.is_app_admin());

grant select, insert, update on public.support_messages to authenticated;

-- ── Announcement log ───────────────────────────────────────────────────────
create table if not exists public.admin_messages (
  id bigint generated always as identity primary key,
  admin_id uuid not null,
  title text not null,
  body text not null,
  target_user_id uuid,
  delivered integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.admin_messages enable row level security;

drop policy if exists "admin messages select admin" on public.admin_messages;
create policy "admin messages select admin"
  on public.admin_messages for select to authenticated
  using (public.is_app_admin());

drop policy if exists "admin messages insert admin" on public.admin_messages;
create policy "admin messages insert admin"
  on public.admin_messages for insert to authenticated
  with check (public.is_app_admin() and admin_id = auth.uid());

grant select, insert on public.admin_messages to authenticated;
