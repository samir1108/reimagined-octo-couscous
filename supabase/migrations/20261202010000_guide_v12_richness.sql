-- ============================================================
-- GUIDE V12 â€” RICHNESS LAYER
-- Adds the lineage lens and the adaptive plan snapshot to explorations.
-- Both are optional; older rows keep working unchanged.
-- ============================================================

ALTER TABLE public.journal_explorations
  ADD COLUMN IF NOT EXISTS master_id text;

ALTER TABLE public.journal_explorations
  ADD COLUMN IF NOT EXISTS metadata jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS journal_explorations_user_status_idx
  ON public.journal_explorations(user_id, status, updated_at DESC);

COMMENT ON COLUMN public.journal_explorations.master_id IS
  'Guide V12 lineage lens (temple-guides id). A voice, never an authority.';
COMMENT ON COLUMN public.journal_explorations.metadata IS
  'Adaptive plan + strategy snapshot so a paused exploration can resume.';
