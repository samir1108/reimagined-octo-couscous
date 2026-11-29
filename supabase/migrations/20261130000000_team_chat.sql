-- ============================================================
-- TEAM CHAT (+ AI) & ADMIN SUPPORT INBOX
-- ------------------------------------------------------------
-- Users can open a conversation with the team about anything in the app.
-- Every conversation can also be answered by the built-in AI assistant.
-- Admins can see every conversation, reply as the team, change status,
-- and use AI assist/summary to handle the inbox.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.team_chat_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL DEFAULT 'New conversation',
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'assigned', 'waiting', 'resolved', 'closed')),
  priority TEXT NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  ai_enabled BOOLEAN NOT NULL DEFAULT true,
  assigned_admin_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_message_preview TEXT,
  unread_for_user INTEGER NOT NULL DEFAULT 0,
  unread_for_admin INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.team_chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES public.team_chat_threads(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  sender_role TEXT NOT NULL
    CHECK (sender_role IN ('user', 'admin', 'ai', 'system')),
  content TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_team_chat_threads_user
  ON public.team_chat_threads(user_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_team_chat_threads_status
  ON public.team_chat_threads(status, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_team_chat_messages_thread
  ON public.team_chat_messages(thread_id, created_at ASC);

-- Admin helper: avoids depending on which has_role overload is deployed.
CREATE OR REPLACE FUNCTION public.team_chat_is_admin(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id AND role = 'admin'
  );
$$;

GRANT EXECUTE ON FUNCTION public.team_chat_is_admin(UUID) TO authenticated, anon;

-- Keep the thread row (preview, counters, status) in sync with its messages.
CREATE OR REPLACE FUNCTION public.team_chat_touch_thread()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_new_status TEXT;
BEGIN
  v_new_status := CASE
    WHEN NEW.sender_role = 'user' AND (SELECT status FROM public.team_chat_threads WHERE id = NEW.thread_id) IN ('waiting', 'resolved', 'closed') THEN 'open'
    WHEN NEW.sender_role = 'admin' AND (SELECT status FROM public.team_chat_threads WHERE id = NEW.thread_id) NOT IN ('resolved', 'closed') THEN 'waiting'
    ELSE (SELECT status FROM public.team_chat_threads WHERE id = NEW.thread_id)
  END;

  UPDATE public.team_chat_threads
     SET last_message_at = NEW.created_at,
         last_message_preview = left(regexp_replace(NEW.content, '\s+', ' ', 'g'), 180),
         updated_at = now(),
         status = v_new_status,
         unread_for_admin = CASE WHEN NEW.sender_role = 'user' THEN unread_for_admin + 1 ELSE unread_for_admin END,
         unread_for_user = CASE WHEN NEW.sender_role IN ('admin', 'ai') THEN unread_for_user + 1 ELSE unread_for_user END
   WHERE id = NEW.thread_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS team_chat_touch_thread ON public.team_chat_messages;
CREATE TRIGGER team_chat_touch_thread
  AFTER INSERT ON public.team_chat_messages
  FOR EACH ROW EXECUTE FUNCTION public.team_chat_touch_thread();

-- Clear unread counters for the side that opened the conversation.
CREATE OR REPLACE FUNCTION public.team_chat_mark_read(p_thread_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_owner UUID;
  v_is_admin BOOLEAN := false;
BEGIN
  IF v_user IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'unauthenticated');
  END IF;

  SELECT user_id INTO v_owner FROM public.team_chat_threads WHERE id = p_thread_id;
  IF v_owner IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;

  v_is_admin := public.team_chat_is_admin(v_user);

  IF v_owner = v_user THEN
    UPDATE public.team_chat_threads
       SET unread_for_user = 0
     WHERE id = p_thread_id;
  END IF;

  IF v_is_admin THEN
    UPDATE public.team_chat_threads
       SET unread_for_admin = 0
     WHERE id = p_thread_id;
  END IF;

  RETURN jsonb_build_object('ok', true, 'admin', v_is_admin, 'owner', v_owner = v_user);
END;
$$;

GRANT EXECUTE ON FUNCTION public.team_chat_mark_read(UUID) TO authenticated;

-- ── RLS ─────────────────────────────────────────────────────
GRANT SELECT, INSERT, UPDATE ON public.team_chat_threads TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_chat_messages TO authenticated;
GRANT ALL ON public.team_chat_threads TO service_role;
GRANT ALL ON public.team_chat_messages TO service_role;

ALTER TABLE public.team_chat_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_chat_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "team_chat_threads_select" ON public.team_chat_threads;
CREATE POLICY "team_chat_threads_select" ON public.team_chat_threads
  FOR SELECT USING (
    user_id = auth.uid() OR public.team_chat_is_admin(auth.uid())
  );

DROP POLICY IF EXISTS "team_chat_threads_insert" ON public.team_chat_threads;
CREATE POLICY "team_chat_threads_insert" ON public.team_chat_threads
  FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "team_chat_threads_update" ON public.team_chat_threads;
CREATE POLICY "team_chat_threads_update" ON public.team_chat_threads
  FOR UPDATE USING (
    user_id = auth.uid() OR public.team_chat_is_admin(auth.uid())
  ) WITH CHECK (
    user_id = auth.uid() OR public.team_chat_is_admin(auth.uid())
  );

DROP POLICY IF EXISTS "team_chat_threads_delete" ON public.team_chat_threads;
CREATE POLICY "team_chat_threads_delete" ON public.team_chat_threads
  FOR DELETE USING (public.team_chat_is_admin(auth.uid()));

DROP POLICY IF EXISTS "team_chat_messages_select" ON public.team_chat_messages;
CREATE POLICY "team_chat_messages_select" ON public.team_chat_messages
  FOR SELECT USING (
    public.team_chat_is_admin(auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.team_chat_threads t
      WHERE t.id = team_chat_messages.thread_id AND t.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "team_chat_messages_insert" ON public.team_chat_messages;
CREATE POLICY "team_chat_messages_insert" ON public.team_chat_messages
  FOR INSERT WITH CHECK (
    (
      sender_role = 'user'
      AND sender_id = auth.uid()
      AND EXISTS (
        SELECT 1 FROM public.team_chat_threads t
        WHERE t.id = team_chat_messages.thread_id AND t.user_id = auth.uid()
      )
    )
    OR (
      public.team_chat_is_admin(auth.uid())
      AND sender_role IN ('admin', 'system')
    )
  );

DROP POLICY IF EXISTS "team_chat_messages_update" ON public.team_chat_messages;
CREATE POLICY "team_chat_messages_update" ON public.team_chat_messages
  FOR UPDATE USING (public.team_chat_is_admin(auth.uid()));

DROP POLICY IF EXISTS "team_chat_messages_delete" ON public.team_chat_messages;
CREATE POLICY "team_chat_messages_delete" ON public.team_chat_messages
  FOR DELETE USING (public.team_chat_is_admin(auth.uid()));

-- Support inbox needs the owner's display name, so give admins read access to
-- profiles. This is consistent with the existing admin RPCs that expose the
-- same people data to the admin panel.
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.team_chat_is_admin(auth.uid()));

-- ── Realtime ────────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'team_chat_messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.team_chat_messages;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'team_chat_threads'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.team_chat_threads;
  END IF;
END $$;
