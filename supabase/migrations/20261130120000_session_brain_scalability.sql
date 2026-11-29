-- Session brain scalability — carries the unified brain's determinism handle
-- and indexes the paths that grow with a lifetime of sittings (100k+ rows).
--
-- WHY:
--   • unifiedBrain stamps every plan with a `seed` + `fingerprint`. Persisting
--     them on `session_spine` is what makes "never the same sitting twice on
--     the same signals" enforceable: a new plan whose fingerprint equals the
--     previous one can be detected and re-composed instead of shipped.
--   • The soul model counts a user's resolved loops on every read. That count
--     needs an index on the integrated side of `user_loops`; the existing
--     `idx_user_loops_user_active` covers only the NOT-integrated side.
--
-- Safe / idempotent: ADD COLUMN IF NOT EXISTS + CREATE INDEX IF NOT EXISTS.

-- ── 1. Determinism handle on the spine ──────────────────────────────────────
ALTER TABLE public.session_spine
  ADD COLUMN IF NOT EXISTS brain_seed text;
ALTER TABLE public.session_spine
  ADD COLUMN IF NOT EXISTS brain_fingerprint text;

COMMENT ON COLUMN public.session_spine.brain_seed IS
  'Deterministic seed from lib/session/unifiedBrain. Same inputs ⇒ same seed.';
COMMENT ON COLUMN public.session_spine.brain_fingerprint IS
  'Short hash of brain_seed. Used to detect and repair duplicate sittings.';

-- Lookup: "did this user just get this exact sitting?"
CREATE INDEX IF NOT EXISTS idx_session_spine_user_fingerprint
  ON public.session_spine (user_id, brain_fingerprint)
  WHERE brain_fingerprint IS NOT NULL;

-- ── 2. Resolved-loop count path for the soul model ──────────────────────────
CREATE INDEX IF NOT EXISTS idx_user_loops_user_integrated
  ON public.user_loops (user_id, integrated_at)
  WHERE integrated_at IS NOT NULL;

-- ── 3. Directory-style read for "latest successful sitting" ─────────────────
-- sessions(user_id, status) and sessions(user_id, created_at DESC) already
-- exist from 20260719115434. This one lets status='completed' instantly drive
-- the soul model's lifetime-count and streak checks without a bitmap merge.
CREATE INDEX IF NOT EXISTS idx_sessions_user_status_created
  ON public.sessions (user_id, status, created_at DESC);
