-- ============================================================
-- JOURNAL V12 — THE LIVING JOURNAL
-- Multi-stage AI intelligence pipeline storage.
-- All rows are strictly user-owned (RLS) — private journal content
-- is never exposed to other users, and nothing here is trainable
-- data without explicit consent.
-- ============================================================

-- ── Autosave drafts (one active draft per user) ──────────────
CREATE TABLE IF NOT EXISTS public.journal_drafts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text,
  content text NOT NULL DEFAULT '',
  mood text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);
ALTER TABLE public.journal_drafts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal drafts" ON public.journal_drafts;
CREATE POLICY "Users view own journal drafts" ON public.journal_drafts FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own journal drafts" ON public.journal_drafts;
CREATE POLICY "Users insert own journal drafts" ON public.journal_drafts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users update own journal drafts" ON public.journal_drafts;
CREATE POLICY "Users update own journal drafts" ON public.journal_drafts FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users delete own journal drafts" ON public.journal_drafts;
CREATE POLICY "Users delete own journal drafts" ON public.journal_drafts FOR DELETE TO authenticated USING (auth.uid() = user_id);
DROP TRIGGER IF EXISTS update_journal_drafts_updated_at ON public.journal_drafts;
CREATE TRIGGER update_journal_drafts_updated_at BEFORE UPDATE ON public.journal_drafts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ── Analyses (one per entry, version-aware, status-tracked) ──
CREATE TABLE IF NOT EXISTS public.journal_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','complete','failed')),
  version integer NOT NULL DEFAULT 1,
  content_hash text,
  summary text,            -- semantic understanding: what this entry seems to be about
  concerns jsonb NOT NULL DEFAULT '[]'::jsonb,            -- underlying concerns (inferred, uncertain)
  uncertainties jsonb NOT NULL DEFAULT '[]'::jsonb,       -- what the system is NOT asserting
  exploration_suggestions jsonb NOT NULL DEFAULT '[]'::jsonb, -- [{method_id, family, reason}]
  model text,
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(entry_id)
);
ALTER TABLE public.journal_analyses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal analyses" ON public.journal_analyses;
CREATE POLICY "Users view own journal analyses" ON public.journal_analyses FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own journal analyses" ON public.journal_analyses;
CREATE POLICY "Users insert own journal analyses" ON public.journal_analyses FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users update own journal analyses" ON public.journal_analyses;
CREATE POLICY "Users update own journal analyses" ON public.journal_analyses FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users delete own journal analyses" ON public.journal_analyses;
CREATE POLICY "Users delete own journal analyses" ON public.journal_analyses FOR DELETE TO authenticated USING (auth.uid() = user_id);
DROP TRIGGER IF EXISTS update_journal_analyses_updated_at ON public.journal_analyses;
CREATE TRIGGER update_journal_analyses_updated_at BEFORE UPDATE ON public.journal_analyses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ── Experience segmentation ───────────────────────────────────
CREATE TABLE IF NOT EXISTS public.journal_segments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  title text NOT NULL,
  summary text,
  excerpt text,            -- the original words this segment came from
  confidence real NOT NULL DEFAULT 0.5,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.journal_segments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal segments" ON public.journal_segments;
CREATE POLICY "Users view own journal segments" ON public.journal_segments FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own journal segments" ON public.journal_segments;
CREATE POLICY "Users insert own journal segments" ON public.journal_segments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users delete own journal segments" ON public.journal_segments;
CREATE POLICY "Users delete own journal segments" ON public.journal_segments FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ── Emotional landscape (signals, not truths) ─────────────────
CREATE TABLE IF NOT EXISTS public.journal_emotional_signals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  segment_id uuid REFERENCES public.journal_segments(id) ON DELETE CASCADE,
  emotion text NOT NULL,             -- e.g. anxiety, gratitude, confusion
  family text,                       -- fear | sadness | anger | joy | calm | mixed
  confidence real NOT NULL DEFAULT 0.5,
  evidence text,                     -- the words that suggested it
  source text NOT NULL DEFAULT 'ai' CHECK (source IN ('ai','user')),
  user_state text NOT NULL DEFAULT 'unreviewed' CHECK (user_state IN ('unreviewed','confirmed','corrected','dismissed')),
  user_correction text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.journal_emotional_signals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal emotional signals" ON public.journal_emotional_signals;
CREATE POLICY "Users view own journal emotional signals" ON public.journal_emotional_signals FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own journal emotional signals" ON public.journal_emotional_signals;
CREATE POLICY "Users insert own journal emotional signals" ON public.journal_emotional_signals FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users update own journal emotional signals" ON public.journal_emotional_signals;
CREATE POLICY "Users update own journal emotional signals" ON public.journal_emotional_signals FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users delete own journal emotional signals" ON public.journal_emotional_signals;
CREATE POLICY "Users delete own journal emotional signals" ON public.journal_emotional_signals FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ── Thought mapping ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.journal_thoughts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  segment_id uuid REFERENCES public.journal_segments(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('repeated','assumption','internal_conflict','expectation','comparison','self_talk','recurring_question','narrative')),
  text text NOT NULL,                -- the thought as gently paraphrased
  evidence text,                     -- original words supporting it
  confidence real NOT NULL DEFAULT 0.5,
  source text NOT NULL DEFAULT 'ai' CHECK (source IN ('ai','user')),
  user_state text NOT NULL DEFAULT 'unreviewed' CHECK (user_state IN ('unreviewed','confirmed','corrected','dismissed')),
  user_correction text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.journal_thoughts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal thoughts" ON public.journal_thoughts;
CREATE POLICY "Users view own journal thoughts" ON public.journal_thoughts FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own journal thoughts" ON public.journal_thoughts;
CREATE POLICY "Users insert own journal thoughts" ON public.journal_thoughts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users update own journal thoughts" ON public.journal_thoughts;
CREATE POLICY "Users update own journal thoughts" ON public.journal_thoughts FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users delete own journal thoughts" ON public.journal_thoughts;
CREATE POLICY "Users delete own journal thoughts" ON public.journal_thoughts FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ── Themes (longitudinal) ────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.journal_themes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  description text,
  entry_count integer NOT NULL DEFAULT 1,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  confidence real NOT NULL DEFAULT 0.5,
  user_state text NOT NULL DEFAULT 'unreviewed' CHECK (user_state IN ('unreviewed','confirmed','dismissed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, slug)
);
ALTER TABLE public.journal_themes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal themes" ON public.journal_themes;
CREATE POLICY "Users view own journal themes" ON public.journal_themes FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own journal themes" ON public.journal_themes;
CREATE POLICY "Users insert own journal themes" ON public.journal_themes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users update own journal themes" ON public.journal_themes;
CREATE POLICY "Users update own journal themes" ON public.journal_themes FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users delete own journal themes" ON public.journal_themes;
CREATE POLICY "Users delete own journal themes" ON public.journal_themes FOR DELETE TO authenticated USING (auth.uid() = user_id);
DROP TRIGGER IF EXISTS update_journal_themes_updated_at ON public.journal_themes;
CREATE TRIGGER update_journal_themes_updated_at BEFORE UPDATE ON public.journal_themes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- entry ↔ theme join
CREATE TABLE IF NOT EXISTS public.journal_entry_themes (
  entry_id uuid NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  theme_id uuid NOT NULL REFERENCES public.journal_themes(id) ON DELETE CASCADE,
  confidence real NOT NULL DEFAULT 0.5,
  PRIMARY KEY (entry_id, theme_id)
);
ALTER TABLE public.journal_entry_themes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal entry themes" ON public.journal_entry_themes;
CREATE POLICY "Users view own journal entry themes" ON public.journal_entry_themes FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.journal_entries e WHERE e.id = journal_entry_themes.entry_id AND e.user_id = auth.uid())
);
DROP POLICY IF EXISTS "Users insert own journal entry themes" ON public.journal_entry_themes;
CREATE POLICY "Users insert own journal entry themes" ON public.journal_entry_themes FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.journal_entries e WHERE e.id = journal_entry_themes.entry_id AND e.user_id = auth.uid())
);

-- ── Connection engine (provenance + confidence) ──────────────
CREATE TABLE IF NOT EXISTS public.journal_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  from_type text NOT NULL CHECK (from_type IN ('entry','segment','emotion','thought','theme','memory','question','observation','insight','exploration','practice')),
  from_id uuid NOT NULL,
  to_type text NOT NULL CHECK (to_type IN ('entry','segment','emotion','thought','theme','memory','question','observation','insight','exploration','practice')),
  to_id uuid NOT NULL,
  relation text NOT NULL CHECK (relation IN ('similar_to','followed_by','triggered_by','associated_with','contradicts','evolved_into','revisited_in','explored_through')),
  confidence real NOT NULL DEFAULT 0.5,
  explanation text,
  provenance text NOT NULL DEFAULT 'ai' CHECK (provenance IN ('ai','user','deterministic')),
  user_state text NOT NULL DEFAULT 'unreviewed' CHECK (user_state IN ('unreviewed','confirmed','dismissed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(from_type, from_id, to_type, to_id, relation)
);
ALTER TABLE public.journal_connections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal connections" ON public.journal_connections;
CREATE POLICY "Users view own journal connections" ON public.journal_connections FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own journal connections" ON public.journal_connections;
CREATE POLICY "Users insert own journal connections" ON public.journal_connections FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users update own journal connections" ON public.journal_connections;
CREATE POLICY "Users update own journal connections" ON public.journal_connections FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users delete own journal connections" ON public.journal_connections;
CREATE POLICY "Users delete own journal connections" ON public.journal_connections FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ── Explorations + messages (Inner Explorer sessions) ─────────
CREATE TABLE IF NOT EXISTS public.journal_explorations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_id uuid REFERENCES public.journal_entries(id) ON DELETE SET NULL,
  theme_id uuid REFERENCES public.journal_themes(id) ON DELETE SET NULL,
  method_id text NOT NULL,           -- registry id from the exploration system
  method_family text NOT NULL,       -- observation | self_inquiry | neti_neti | emotional | cognitive | memory | integration
  title text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','complete','abandoned')),
  summary text,                      -- session summary written at completion
  source text NOT NULL DEFAULT 'entry' CHECK (source IN ('entry','insight','free')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.journal_explorations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal explorations" ON public.journal_explorations;
CREATE POLICY "Users view own journal explorations" ON public.journal_explorations FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own journal explorations" ON public.journal_explorations;
CREATE POLICY "Users insert own journal explorations" ON public.journal_explorations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users update own journal explorations" ON public.journal_explorations;
CREATE POLICY "Users update own journal explorations" ON public.journal_explorations FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users delete own journal explorations" ON public.journal_explorations;
CREATE POLICY "Users delete own journal explorations" ON public.journal_explorations FOR DELETE TO authenticated USING (auth.uid() = user_id);
DROP TRIGGER IF EXISTS update_journal_explorations_updated_at ON public.journal_explorations;
CREATE TRIGGER update_journal_explorations_updated_at BEFORE UPDATE ON public.journal_explorations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.journal_exploration_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exploration_id uuid NOT NULL REFERENCES public.journal_explorations(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user','assistant','system')),
  content text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.journal_exploration_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal exploration messages" ON public.journal_exploration_messages;
CREATE POLICY "Users view own journal exploration messages" ON public.journal_exploration_messages FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.journal_explorations x WHERE x.id = journal_exploration_messages.exploration_id AND x.user_id = auth.uid())
);
DROP POLICY IF EXISTS "Users insert own journal exploration messages" ON public.journal_exploration_messages;
CREATE POLICY "Users insert own journal exploration messages" ON public.journal_exploration_messages FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.journal_explorations x WHERE x.id = journal_exploration_messages.exploration_id AND x.user_id = auth.uid())
);

-- ── Personal insights (longitudinal, evidence-backed) ─────────
CREATE TABLE IF NOT EXISTS public.journal_insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  theme_id uuid REFERENCES public.journal_themes(id) ON DELETE SET NULL,
  statement text NOT NULL,           -- the insight itself
  explanation text NOT NULL,         -- "why am I seeing this" — transparent
  supporting_entry_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  entry_count integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','confirmed','dismissed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.journal_insights ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal insights" ON public.journal_insights;
CREATE POLICY "Users view own journal insights" ON public.journal_insights FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own journal insights" ON public.journal_insights;
CREATE POLICY "Users insert own journal insights" ON public.journal_insights FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users update own journal insights" ON public.journal_insights;
CREATE POLICY "Users update own journal insights" ON public.journal_insights FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users delete own journal insights" ON public.journal_insights;
CREATE POLICY "Users delete own journal insights" ON public.journal_insights FOR DELETE TO authenticated USING (auth.uid() = user_id);
DROP TRIGGER IF EXISTS update_journal_insights_updated_at ON public.journal_insights;
CREATE TRIGGER update_journal_insights_updated_at BEFORE UPDATE ON public.journal_insights
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ── Observations (what the user noticed in practice) ──────────
CREATE TABLE IF NOT EXISTS public.journal_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_id uuid REFERENCES public.journal_entries(id) ON DELETE SET NULL,
  exploration_id uuid REFERENCES public.journal_explorations(id) ON DELETE SET NULL,
  method_id text,
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.journal_observations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal observations" ON public.journal_observations;
CREATE POLICY "Users view own journal observations" ON public.journal_observations FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own journal observations" ON public.journal_observations;
CREATE POLICY "Users insert own journal observations" ON public.journal_observations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users delete own journal observations" ON public.journal_observations;
CREATE POLICY "Users delete own journal observations" ON public.journal_observations FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ── User feedback on AI interpretations (user is the authority) ─
CREATE TABLE IF NOT EXISTS public.journal_user_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_type text NOT NULL CHECK (target_type IN ('emotional_signal','thought','theme','connection','insight','analysis','exploration')),
  target_id uuid NOT NULL,
  feedback text NOT NULL CHECK (feedback IN ('confirm','correct','dismiss')),
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, target_type, target_id, feedback)
);
ALTER TABLE public.journal_user_feedback ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own journal feedback" ON public.journal_user_feedback;
CREATE POLICY "Users view own journal feedback" ON public.journal_user_feedback FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own journal feedback" ON public.journal_user_feedback;
CREATE POLICY "Users insert own journal feedback" ON public.journal_user_feedback FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users delete own journal feedback" ON public.journal_user_feedback;
CREATE POLICY "Users delete own journal feedback" ON public.journal_user_feedback FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ── Indexes for the common access paths ──────────────────────
CREATE INDEX IF NOT EXISTS journal_segments_entry_idx ON public.journal_segments(entry_id, position);
CREATE INDEX IF NOT EXISTS journal_emotions_entry_idx ON public.journal_emotional_signals(entry_id);
CREATE INDEX IF NOT EXISTS journal_emotions_user_created_idx ON public.journal_emotional_signals(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS journal_thoughts_entry_idx ON public.journal_thoughts(entry_id);
CREATE INDEX IF NOT EXISTS journal_thoughts_user_kind_idx ON public.journal_thoughts(user_id, kind);
CREATE INDEX IF NOT EXISTS journal_themes_user_count_idx ON public.journal_themes(user_id, entry_count DESC);
CREATE INDEX IF NOT EXISTS journal_connections_user_idx ON public.journal_connections(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS journal_explorations_user_idx ON public.journal_explorations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS journal_exploration_messages_idx ON public.journal_exploration_messages(exploration_id, created_at);
CREATE INDEX IF NOT EXISTS journal_insights_user_status_idx ON public.journal_insights(user_id, status);
CREATE INDEX IF NOT EXISTS journal_observations_user_idx ON public.journal_observations(user_id, created_at DESC);