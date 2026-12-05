-- ============================================================
-- LIFE V1 — Personal Life Intelligence System
-- ------------------------------------------------------------
-- Built on top of the existing ConsciousOS journal infrastructure.
-- Reuses: journal_entries, journal_drafts, journal_analyses,
--         journal_segments, journal_emotional_signals, journal_thoughts,
--         journal_themes, journal_connections, journal_explorations,
--         journal_exploration_messages, journal_insights,
--         journal_observations, journal_user_feedback.
--
-- LIFE adds only what does not exist yet:
--   1. capture kinds on journal_entries (text / voice / thought / memory /
--      dream / event / emotion / relationship / decision)
--   2. life_discoveries — evidence-backed discoveries with confidence
--      and explicit user validation state (provenance is never "fact")
--   3. life_graph_nodes / life_graph_edges — the persistent LIFE knowledge
--      graph (people, events, memories, thoughts, beliefs, decisions,
--      goals, relationships, patterns, discoveries)
--   4. life_processing — async analysis job queue with retry + dedupe
--   5. life_consent — privacy controls for analysis and retention
-- ============================================================

-- 1. CAPTURE KINDS ------------------------------------------------
-- The LIFE capture engine reuses the existing journal_drafts table for
-- autosave. The kind column lets a draft remember how the user was writing.
ALTER TABLE public.journal_drafts
  ADD COLUMN IF NOT EXISTS kind text;

ALTER TABLE public.journal_entries
  ADD COLUMN IF NOT EXISTS entry_kind text NOT NULL DEFAULT 'text';

ALTER TABLE public.journal_entries
  ADD COLUMN IF NOT EXISTS source_channel text;

ALTER TABLE public.journal_entries
  ADD COLUMN IF NOT EXISTS audio_path text;

ALTER TABLE public.journal_entries
  ADD COLUMN IF NOT EXISTS duration_ms integer;

ALTER TABLE public.journal_entries
  ADD COLUMN IF NOT EXISTS analysis_status text NOT NULL DEFAULT 'pending';

COMMENT ON COLUMN public.journal_entries.entry_kind IS
  'LIFE capture kind: text | voice | thought | memory | dream | event | emotion | relationship | decision';
COMMENT ON COLUMN public.journal_entries.analysis_status IS
  'LIFE pipeline status: pending | analyzing | complete | failed | opted_out';

-- 2. LIFE DISCOVERIES ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.life_discoveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  statement text NOT NULL,
  explanation text,
  analyst text NOT NULL,
  supporting_entry_ids uuid[] NOT NULL DEFAULT '{}',
  evidence jsonb NOT NULL DEFAULT '[]'::jsonb,
  confidence numeric NOT NULL DEFAULT 0.5,
  status text NOT NULL DEFAULT 'active',
  user_state text NOT NULL DEFAULT 'unreviewed',
  user_context text,
  domain text,
  window_days integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.life_discoveries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own life discoveries" ON public.life_discoveries;
CREATE POLICY "Users view own life discoveries"
  ON public.life_discoveries FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own life discoveries" ON public.life_discoveries;
CREATE POLICY "Users insert own life discoveries"
  ON public.life_discoveries FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own life discoveries" ON public.life_discoveries;
CREATE POLICY "Users update own life discoveries"
  ON public.life_discoveries FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own life discoveries" ON public.life_discoveries;
CREATE POLICY "Users delete own life discoveries"
  ON public.life_discoveries FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Backfill-shape any pre-existing table before its indexes/constraints depend
-- on these columns.
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS title text;
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS statement text;
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS explanation text;
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS analyst text NOT NULL DEFAULT 'behavior';
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS supporting_entry_ids uuid[] DEFAULT '{}';
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS evidence jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS confidence numeric DEFAULT 0.5;
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS status text DEFAULT 'active';
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS user_state text DEFAULT 'unreviewed';
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS user_context text;
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS domain text;
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS window_days integer;
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
ALTER TABLE public.life_discoveries ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

CREATE INDEX IF NOT EXISTS life_discoveries_user_status_idx
  ON public.life_discoveries(user_id, status, updated_at DESC);

CREATE INDEX IF NOT EXISTS life_discoveries_user_state_idx
  ON public.life_discoveries(user_id, user_state);

COMMENT ON TABLE public.life_discoveries IS
  'Evidence-backed life discoveries. confidence < 1 by default; user_state tracks validation (unreviewed | confirmed | not_quite | dismissed).';

-- 3. LIFE KNOWLEDGE GRAPH -----------------------------------------
CREATE TABLE IF NOT EXISTS public.life_graph_nodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  node_type text NOT NULL,
  label text NOT NULL,
  normalized_label text NOT NULL,
  summary text,
  entry_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  confidence numeric NOT NULL DEFAULT 0.5,
  mention_count integer NOT NULL DEFAULT 1,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.life_graph_nodes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own life nodes" ON public.life_graph_nodes;
CREATE POLICY "Users view own life nodes"
  ON public.life_graph_nodes FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own life nodes" ON public.life_graph_nodes;
CREATE POLICY "Users insert own life nodes"
  ON public.life_graph_nodes FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own life nodes" ON public.life_graph_nodes;
CREATE POLICY "Users update own life nodes"
  ON public.life_graph_nodes FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own life nodes" ON public.life_graph_nodes;
CREATE POLICY "Users delete own life nodes"
  ON public.life_graph_nodes FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- A previous LIFE deployment may have created this table without the columns
-- this version indexes or writes. Bring any pre-existing table up to shape so
-- the migration is safe to apply over an existing install.
ALTER TABLE public.life_graph_nodes ADD COLUMN IF NOT EXISTS node_type text;
ALTER TABLE public.life_graph_nodes ADD COLUMN IF NOT EXISTS label text;
ALTER TABLE public.life_graph_nodes ADD COLUMN IF NOT EXISTS normalized_label text;
UPDATE public.life_graph_nodes SET normalized_label = '' WHERE normalized_label IS NULL;
ALTER TABLE public.life_graph_nodes ALTER COLUMN normalized_label SET DEFAULT '';
ALTER TABLE public.life_graph_nodes ADD COLUMN IF NOT EXISTS summary text;
ALTER TABLE public.life_graph_nodes ADD COLUMN IF NOT EXISTS entry_id uuid;
ALTER TABLE public.life_graph_nodes ADD COLUMN IF NOT EXISTS metadata jsonb DEFAULT '{}'::jsonb;
ALTER TABLE public.life_graph_nodes ADD COLUMN IF NOT EXISTS confidence numeric DEFAULT 0.5;
ALTER TABLE public.life_graph_nodes ADD COLUMN IF NOT EXISTS mention_count integer DEFAULT 1;
ALTER TABLE public.life_graph_nodes ADD COLUMN IF NOT EXISTS first_seen_at timestamptz DEFAULT now();
ALTER TABLE public.life_graph_nodes ADD COLUMN IF NOT EXISTS last_seen_at timestamptz DEFAULT now();
ALTER TABLE public.life_graph_nodes ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS life_graph_nodes_unique_idx
  ON public.life_graph_nodes(user_id, node_type, normalized_label);

CREATE INDEX IF NOT EXISTS life_graph_nodes_type_idx
  ON public.life_graph_nodes(user_id, node_type, mention_count DESC);

CREATE TABLE IF NOT EXISTS public.life_graph_edges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  from_node uuid NOT NULL REFERENCES public.life_graph_nodes(id) ON DELETE CASCADE,
  to_node uuid NOT NULL REFERENCES public.life_graph_nodes(id) ON DELETE CASCADE,
  relation text NOT NULL,
  relation_kind text NOT NULL DEFAULT 'semantic',
  entry_id uuid,
  explanation text,
  confidence numeric NOT NULL DEFAULT 0.5,
  provenance text NOT NULL DEFAULT 'ai',
  user_state text NOT NULL DEFAULT 'unreviewed',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.life_graph_edges ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own life edges" ON public.life_graph_edges;
CREATE POLICY "Users view own life edges"
  ON public.life_graph_edges FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own life edges" ON public.life_graph_edges;
CREATE POLICY "Users insert own life edges"
  ON public.life_graph_edges FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own life edges" ON public.life_graph_edges;
CREATE POLICY "Users update own life edges"
  ON public.life_graph_edges FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own life edges" ON public.life_graph_edges;
CREATE POLICY "Users delete own life edges"
  ON public.life_graph_edges FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

ALTER TABLE public.life_graph_edges ADD COLUMN IF NOT EXISTS from_node uuid;
ALTER TABLE public.life_graph_edges ADD COLUMN IF NOT EXISTS to_node uuid;
ALTER TABLE public.life_graph_edges ADD COLUMN IF NOT EXISTS relation text;
ALTER TABLE public.life_graph_edges ADD COLUMN IF NOT EXISTS relation_kind text DEFAULT 'semantic';
ALTER TABLE public.life_graph_edges ADD COLUMN IF NOT EXISTS entry_id uuid;
ALTER TABLE public.life_graph_edges ADD COLUMN IF NOT EXISTS explanation text;
ALTER TABLE public.life_graph_edges ADD COLUMN IF NOT EXISTS confidence numeric DEFAULT 0.5;
ALTER TABLE public.life_graph_edges ADD COLUMN IF NOT EXISTS provenance text DEFAULT 'ai';
ALTER TABLE public.life_graph_edges ADD COLUMN IF NOT EXISTS user_state text DEFAULT 'unreviewed';
ALTER TABLE public.life_graph_edges ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
ALTER TABLE public.life_graph_edges ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS life_graph_edges_unique_idx
  ON public.life_graph_edges(user_id, from_node, to_node, relation);

CREATE INDEX IF NOT EXISTS life_graph_edges_from_idx
  ON public.life_graph_edges(user_id, from_node);

CREATE INDEX IF NOT EXISTS life_graph_edges_to_idx
  ON public.life_graph_edges(user_id, to_node);

-- 4. LIFE PROCESSING QUEUE (async + retry + dedupe) -----------------
CREATE TABLE IF NOT EXISTS public.life_processing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  entry_id uuid NOT NULL,
  job_kind text NOT NULL DEFAULT 'full_analysis',
  status text NOT NULL DEFAULT 'queued',
  attempts integer NOT NULL DEFAULT 0,
  max_attempts integer NOT NULL DEFAULT 3,
  input_hash text NOT NULL,
  last_error text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.life_processing ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own life processing" ON public.life_processing;
CREATE POLICY "Users view own life processing"
  ON public.life_processing FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own life processing" ON public.life_processing;
CREATE POLICY "Users insert own life processing"
  ON public.life_processing FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own life processing" ON public.life_processing;
CREATE POLICY "Users update own life processing"
  ON public.life_processing FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- Deduplication: one active job per (entry, job, hash).
ALTER TABLE public.life_processing ADD COLUMN IF NOT EXISTS job_kind text DEFAULT 'full_analysis';
ALTER TABLE public.life_processing ADD COLUMN IF NOT EXISTS status text DEFAULT 'queued';
ALTER TABLE public.life_processing ADD COLUMN IF NOT EXISTS attempts integer DEFAULT 0;
ALTER TABLE public.life_processing ADD COLUMN IF NOT EXISTS max_attempts integer DEFAULT 3;
ALTER TABLE public.life_processing ADD COLUMN IF NOT EXISTS input_hash text;
ALTER TABLE public.life_processing ADD COLUMN IF NOT EXISTS last_error text;
ALTER TABLE public.life_processing ADD COLUMN IF NOT EXISTS started_at timestamptz;
ALTER TABLE public.life_processing ADD COLUMN IF NOT EXISTS completed_at timestamptz;
ALTER TABLE public.life_processing ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS life_processing_dedupe_idx
  ON public.life_processing(entry_id, job_kind, input_hash)
  WHERE status IN ('queued', 'running', 'failed');

-- 5. LIFE CONSENT / PRIVACY ----------------------------------------
CREATE TABLE IF NOT EXISTS public.life_consent (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  analysis_enabled boolean NOT NULL DEFAULT true,
  voice_transcription boolean NOT NULL DEFAULT true,
  graph_enabled boolean NOT NULL DEFAULT true,
  retention_days integer,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.life_consent ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own life consent" ON public.life_consent;
CREATE POLICY "Users view own life consent"
  ON public.life_consent FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own life consent" ON public.life_consent;
CREATE POLICY "Users insert own life consent"
  ON public.life_consent FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own life consent" ON public.life_consent;
CREATE POLICY "Users update own life consent"
  ON public.life_consent FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

ALTER TABLE public.life_consent ADD COLUMN IF NOT EXISTS analysis_enabled boolean DEFAULT true;
ALTER TABLE public.life_consent ADD COLUMN IF NOT EXISTS voice_transcription boolean DEFAULT true;
ALTER TABLE public.life_consent ADD COLUMN IF NOT EXISTS graph_enabled boolean DEFAULT true;
ALTER TABLE public.life_consent ADD COLUMN IF NOT EXISTS retention_days integer;
ALTER TABLE public.life_consent ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
ALTER TABLE public.life_consent ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

COMMENT ON TABLE public.life_consent IS
  'LIFE privacy controls. analysis_enabled=false means entries stay raw and are never sent to the AI pipeline.';