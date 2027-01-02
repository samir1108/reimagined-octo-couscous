-- Restore the Engine V2 profile columns that the live user_consciousness_profile
-- is missing. The table on production was recreated without them, which broke
-- reads (user_consciousness_profile 400 "column ... does not exist") and the
-- session composer (compose-session-v3 500).
-- Safe to re-run: every column is ADD COLUMN IF NOT EXISTS.

ALTER TABLE public.user_consciousness_profile
  ADD COLUMN IF NOT EXISTS state_vector jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS v_level_baseline numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS v_level_peak numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS v_level_current numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS v_level_updated_at timestamptz,
  ADD COLUMN IF NOT EXISTS integration_score numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS chitta_vritti text NOT NULL DEFAULT 'vikshipta',
  ADD COLUMN IF NOT EXISTS yoga_path_affinity jsonb NOT NULL DEFAULT '{"karma":0,"bhakti":0,"jnana":0,"raja":0}'::jsonb,
  ADD COLUMN IF NOT EXISTS dominant_path text,
  ADD COLUMN IF NOT EXISTS h_capacities jsonb NOT NULL DEFAULT '{"awareness":0,"stillness":0,"presence":0,"inquiry":0,"equanimity":0,"compassion":0,"wisdom":0,"courage":0,"patience":0,"humility":0,"generosity":0,"dedication":0}'::jsonb,
  ADD COLUMN IF NOT EXISTS loop_awareness jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS loop_severity jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS samskara_clusters jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS relational jsonb NOT NULL DEFAULT '{"dimension_band":0,"trigger_map":{},"shadow_projections":[],"mirror_active":[]}'::jsonb,
  ADD COLUMN IF NOT EXISTS state text NOT NULL DEFAULT 'normal',
  ADD COLUMN IF NOT EXISTS bypassing_risk numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS regression jsonb NOT NULL DEFAULT '{"baseline_highest":0,"current_delta":0,"dark_night_count":0,"last_regression":null,"recovery_trajectory":null}'::jsonb,
  ADD COLUMN IF NOT EXISTS circadian_profile jsonb NOT NULL DEFAULT '{"peak_practice_time":null,"natural_rhythm":null,"consistency_score":0,"moon_sensitivity":0}'::jsonb,
  ADD COLUMN IF NOT EXISTS archetype text,
  ADD COLUMN IF NOT EXISTS shadow_archetype text,
  ADD COLUMN IF NOT EXISTS belief_level text NOT NULL DEFAULT 'mixed',
  ADD COLUMN IF NOT EXISTS attachment_style text NOT NULL DEFAULT 'mixed',
  ADD COLUMN IF NOT EXISTS emotion_maturity numeric NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS somatic_awareness numeric NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS purpose_clarity numeric NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS critic_volume numeric NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS shadow_owned numeric NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS last_session_at timestamptz;

-- Backfill from the legacy v_level column so existing readers see real values.
UPDATE public.user_consciousness_profile
SET
  v_level_current = CASE WHEN COALESCE(v_level_current, 0) = 0 THEN COALESCE(v_level, 0) ELSE v_level_current END,
  v_level_baseline = CASE WHEN COALESCE(v_level_baseline, 0) = 0 THEN COALESCE(v_level, 0) ELSE v_level_baseline END,
  v_level_peak = CASE WHEN COALESCE(v_level_peak, 0) = 0 THEN COALESCE(v_level, 0) ELSE v_level_peak END,
  v_level_updated_at = COALESCE(v_level_updated_at, updated_at, now())
WHERE v_level_current IS NULL OR v_level_current = 0 OR v_level_updated_at IS NULL;

-- Keep the two names in lockstep for new writes (v_level is the legacy column).
CREATE OR REPLACE FUNCTION public.sync_ucp_v_level_current()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.v_level_current IS NULL OR NEW.v_level_current = 0 THEN
    NEW.v_level_current := COALESCE(NEW.v_level, 0);
  END IF;
  IF NEW.v_level IS NULL OR NEW.v_level = 0 THEN
    NEW.v_level := COALESCE(NEW.v_level_current, 0);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_ucp_sync_v_level ON public.user_consciousness_profile;
CREATE TRIGGER trg_ucp_sync_v_level
  BEFORE INSERT OR UPDATE ON public.user_consciousness_profile
  FOR EACH ROW EXECUTE FUNCTION public.sync_ucp_v_level_current();

NOTIFY pgrst, 'reload schema';
