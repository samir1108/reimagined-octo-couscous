-- Restore schema drift reported by the edge functions at runtime:
--   column active_loops.detected_at does not exist
--   column consciousness_signals.loop_id does not exist
--   column daily_themes.opening_prompt does not exist
--   column personalized_programs.title does not exist
--   Could not find the 'source_spine_id' column of 'future_self_whispers'
-- and the columns the same context readers select on those tables.
-- Safe to re-run: ADD COLUMN IF NOT EXISTS everywhere.

ALTER TABLE public.active_loops
  ADD COLUMN IF NOT EXISTS detected_at timestamptz DEFAULT now();

UPDATE public.active_loops
SET detected_at = COALESCE(detected_at, first_detected_at, created_at, now())
WHERE detected_at IS NULL;

ALTER TABLE public.consciousness_signals
  ADD COLUMN IF NOT EXISTS loop_id text,
  ADD COLUMN IF NOT EXISTS body_state text,
  ADD COLUMN IF NOT EXISTS mind_state text;

ALTER TABLE public.daily_themes
  ADD COLUMN IF NOT EXISTS opening_prompt text;

ALTER TABLE public.personalized_programs
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS master_id text,
  ADD COLUMN IF NOT EXISTS template_slug text,
  ADD COLUMN IF NOT EXISTS days integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS sessions jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.future_self_whispers
  ADD COLUMN IF NOT EXISTS source_spine_id uuid;

UPDATE public.personalized_programs
SET title = COALESCE(title, program_data->>'title', program_data->>'name'),
    master_id = COALESCE(master_id, program_data->>'master_id', guide_id),
    template_slug = COALESCE(template_slug, program_data->>'template_slug', program_data->>'slug'),
    days = COALESCE(NULLIF(days, 0), (program_data->>'days')::int, 0),
    status = CASE WHEN is_active THEN 'active' ELSE COALESCE(NULLIF(status, ''), 'inactive') END
WHERE title IS NULL OR master_id IS NULL OR template_slug IS NULL;

NOTIFY pgrst, 'reload schema';
