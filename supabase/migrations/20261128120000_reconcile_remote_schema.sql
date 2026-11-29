-- Reconcile drifted remote schema
-- The remote migration history records these objects as applied, but the
-- tables/columns/RPCs are missing (schema reset after history was recorded).
-- Idempotent: every object uses IF NOT EXISTS / OR REPLACE.

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================
-- guru_rotations (consumed by useActiveGuru; no local CREATE migration)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.guru_rotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  from_guru_id text,
  to_guru_id text NOT NULL,
  reason text,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_guru_rotations_user_created
  ON public.guru_rotations(user_id, created_at DESC);

ALTER TABLE public.guru_rotations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own rotations" ON public.guru_rotations;
CREATE POLICY "Users view own rotations"
  ON public.guru_rotations FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own rotations" ON public.guru_rotations;
CREATE POLICY "Users insert own rotations"
  ON public.guru_rotations FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own rotations" ON public.guru_rotations;
CREATE POLICY "Users update own rotations"
  ON public.guru_rotations FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE ON public.guru_rotations TO authenticated;

-- ============================================================
-- karma_events (log behind award_karma / award_karma_event)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.karma_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  source text NOT NULL,
  base_points integer NOT NULL DEFAULT 0,
  weight numeric NOT NULL DEFAULT 1.0,
  awarded integer NOT NULL DEFAULT 0,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_karma_events_user_created
  ON public.karma_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_karma_events_user_source_created
  ON public.karma_events(user_id, source, created_at DESC);

ALTER TABLE public.karma_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own karma events" ON public.karma_events;
CREATE POLICY "Users can view their own karma events"
  ON public.karma_events FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own karma events" ON public.karma_events;
CREATE POLICY "Users can insert their own karma events"
  ON public.karma_events FOR INSERT WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT ON public.karma_events TO authenticated;

-- ============================================================
-- profiles: missing columns
-- ============================================================
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS display_name text,
  ADD COLUMN IF NOT EXISTS bio text,
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS wake_time text,
  ADD COLUMN IF NOT EXISTS sleep_time text,
  ADD COLUMN IF NOT EXISTS lifestyle jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS occupation text,
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS preferred_theme text NOT NULL DEFAULT 'sunrise',
  ADD COLUMN IF NOT EXISTS ai_mode text NOT NULL DEFAULT 'fast'
    CHECK (ai_mode IN ('fast', 'premium'));

CREATE INDEX IF NOT EXISTS profiles_ai_mode_idx ON public.profiles(ai_mode);

-- ============================================================
-- user_consciousness_profile: missing columns
-- ============================================================
ALTER TABLE public.user_consciousness_profile
  ADD COLUMN IF NOT EXISTS overall_band numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS dimension_bands jsonb NOT NULL DEFAULT '{"thought": 0, "emotion": 0, "body": 0, "awareness": 0}'::jsonb,
  ADD COLUMN IF NOT EXISTS life_domains jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS assessment_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS last_assessed_at timestamptz,
  ADD COLUMN IF NOT EXISTS paused_at timestamptz,
  ADD COLUMN IF NOT EXISTS pause_reason text,
  ADD COLUMN IF NOT EXISTS journey_day integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS streak_current integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS streak_longest integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_sessions integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_journal_entries integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS session_config jsonb DEFAULT '{
    "focusType": "focus",
    "timeBudgetMin": 20,
    "domainWeights": {
      "relationship": 0.5,
      "work": 0.5,
      "finance": 0.3,
      "health": 0.5,
      "creativity": 0.3,
      "spirituality": 0.7
    },
    "speedProfile": "adaptive",
    "preferredGate": "flexible",
    "energyMode": "adaptive",
    "guideStyle": "gentle",
    "includedPracticeIds": [],
    "excludedPracticeIds": [],
    "includedTags": [],
    "excludedTags": [],
    "structure": "guided",
    "reflectionDepth": "standard",
    "archetypeWeights": {},
    "ingredientPreferences": {},
    "voiceEnabled": true,
    "language": "en",
    "difficultyOverride": "standard",
    "reducedMotion": false,
    "screenReaderOptimized": false,
    "version": 1,
    "updatedAt": "2026-11-28T00:00:00Z"
  }'::jsonb;

CREATE INDEX IF NOT EXISTS idx_user_consciousness_profile_session_config
  ON public.user_consciousness_profile USING gin (session_config);

-- ============================================================
-- daily_themes: missing columns (base + designed-day expansion)
-- ============================================================
ALTER TABLE public.daily_themes
  ADD COLUMN IF NOT EXISTS sequence_no integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS max_depth integer NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS current_depth integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS sub_angle text,
  ADD COLUMN IF NOT EXISTS evolution_status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS deepened_wisdom text,
  ADD COLUMN IF NOT EXISTS deepened_reasoning text,
  ADD COLUMN IF NOT EXISTS deepened_practice text,
  ADD COLUMN IF NOT EXISTS deepened_identity text,
  ADD COLUMN IF NOT EXISTS theme_rationale jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS daily_intentions jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS action_items jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS felt_sense_opener text,
  ADD COLUMN IF NOT EXISTS inner_inquiry text,
  ADD COLUMN IF NOT EXISTS engagement_question text,
  ADD COLUMN IF NOT EXISTS micro_practice jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS micro_prompt text,
  ADD COLUMN IF NOT EXISTS real_life_trigger text,
  ADD COLUMN IF NOT EXISTS resistance_warning text,
  ADD COLUMN IF NOT EXISTS forbidden_thing text,
  ADD COLUMN IF NOT EXISTS evening_close text,
  ADD COLUMN IF NOT EXISTS tradition_lens text,
  ADD COLUMN IF NOT EXISTS chakra_focus text,
  ADD COLUMN IF NOT EXISTS spiral_marker text,
  ADD COLUMN IF NOT EXISTS yesterday_bridge text,
  ADD COLUMN IF NOT EXISTS completed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS theme_quality numeric(3,2) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS day_arc jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS handoffs jsonb DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS idx_daily_themes_user_date ON public.daily_themes(user_id, theme_date);

-- ============================================================
-- enrolled_programs: expose guru_id (view over guru_program_enrollments)
-- ============================================================
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_views WHERE viewname = 'enrolled_programs' AND schemaname = 'public') THEN
    EXECUTE 'DROP VIEW public.enrolled_programs';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'enrolled_programs' AND schemaname = 'public') THEN
    ALTER TABLE public.enrolled_programs ADD COLUMN IF NOT EXISTS guru_id text;
  ELSE
    EXECUTE 'CREATE VIEW public.enrolled_programs WITH (security_invoker = true) AS
      SELECT id, user_id, guru_id, program_id, status, current_day, started_at, completed_at, created_at, updated_at
      FROM public.guru_program_enrollments';
  END IF;
END $$;

GRANT SELECT ON public.enrolled_programs TO authenticated;

-- ============================================================
-- RPCs: karma awarders
-- ============================================================
CREATE OR REPLACE FUNCTION public.award_karma_event(
  p_source text,
  p_base integer DEFAULT 1,
  p_weight numeric DEFAULT 1.0,
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_award integer;
  v_throttle interval;
  v_recent timestamptz;
  v_new_points integer;
  v_new_lifetime integer;
  v_prev_lifetime integer;
  v_karma_row public.user_karma%ROWTYPE;
  v_new_breakthrough text := NULL;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  v_award := LEAST(25, GREATEST(1, ROUND(p_base * COALESCE(p_weight, 1.0))::int));

  v_throttle := CASE p_source
    WHEN 'app_open'          THEN interval '6 hours'
    WHEN 'ai_chat'           THEN interval '90 seconds'
    WHEN 'mood_pulse'        THEN interval '2 hours'
    WHEN 'journal_open'      THEN interval '2 hours'
    WHEN 'journal_entry'     THEN interval '15 minutes'
    WHEN 'temple_enter'      THEN interval '4 hours'
    WHEN 'practice_start'    THEN interval '30 minutes'
    WHEN 'practice_complete' THEN interval '5 minutes'
    WHEN 'session_complete'  THEN interval '5 minutes'
    WHEN 'game_complete'     THEN interval '3 minutes'
    WHEN 'guru_session'      THEN interval '5 minutes'
    WHEN 'witness_session'   THEN interval '5 minutes'
    WHEN 'observation_task'  THEN interval '5 minutes'
    WHEN 'daily_task'        THEN interval '5 minutes'
    WHEN 'evening_reflection' THEN interval '4 hours'
    WHEN 'gratitude_logged'  THEN interval '2 hours'
    WHEN 'sankalpa_set'      THEN interval '12 hours'
    WHEN 'dream_logged'      THEN interval '4 hours'
    ELSE interval '60 seconds'
  END;

  SELECT created_at INTO v_recent
  FROM public.karma_events
  WHERE user_id = v_user AND source = p_source
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_recent IS NOT NULL AND v_recent > now() - v_throttle THEN
    RETURN jsonb_build_object(
      'awarded', 0,
      'reason', 'throttled',
      'next_eligible_at', v_recent + v_throttle
    );
  END IF;

  INSERT INTO public.user_karma (user_id, points, lifetime_points)
  VALUES (v_user, 0, 0)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT * INTO v_karma_row FROM public.user_karma WHERE user_id = v_user;
  v_prev_lifetime := COALESCE(v_karma_row.lifetime_points, 0);

  UPDATE public.user_karma
     SET points = points + v_award,
         lifetime_points = lifetime_points + v_award,
         last_event_at = now(),
         today_event_count = CASE
           WHEN last_event_date = CURRENT_DATE THEN today_event_count + 1
           ELSE 1
         END,
         week_event_count = CASE
           WHEN week_anchor_date IS NOT NULL AND week_anchor_date > CURRENT_DATE - interval '7 days' THEN week_event_count + 1
           ELSE 1
         END,
         last_event_date = CURRENT_DATE,
         week_anchor_date = COALESCE(
           CASE WHEN week_anchor_date IS NOT NULL AND week_anchor_date > CURRENT_DATE - interval '7 days' THEN week_anchor_date END,
           CURRENT_DATE
         )
   WHERE user_id = v_user
   RETURNING points, lifetime_points INTO v_new_points, v_new_lifetime;

  IF v_prev_lifetime < 300 AND v_new_lifetime >= 300 THEN
    v_new_breakthrough := 'minor_300';
  ELSIF v_prev_lifetime < 1000 AND v_new_lifetime >= 1000 THEN
    v_new_breakthrough := 'major_1000';
  END IF;

  INSERT INTO public.karma_events (user_id, source, base_points, weight, awarded, metadata)
  VALUES (v_user, p_source, p_base, COALESCE(p_weight, 1.0), v_award, COALESCE(p_metadata, '{}'::jsonb));

  RETURN jsonb_build_object(
    'awarded', v_award,
    'points', v_new_points,
    'lifetime_points', v_new_lifetime,
    'new_breakthrough', v_new_breakthrough
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.award_karma(
  p_source text,
  p_base integer DEFAULT 10,
  p_weight numeric DEFAULT 1.0,
  p_metadata jsonb DEFAULT '{}'::jsonb
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_award integer;
  v_prev integer;
  v_new integer;
  v_tier text;
  v_breakthroughs jsonb;
  v_new_breakthrough text := NULL;
  v_credit_bonus integer := 0;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  v_award := GREATEST(1, ROUND(p_base * COALESCE(p_weight, 1.0))::int);

  INSERT INTO public.user_karma (user_id, points, lifetime_points)
  VALUES (v_user, 0, 0)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT points, breakthroughs INTO v_prev, v_breakthroughs
  FROM public.user_karma WHERE user_id = v_user FOR UPDATE;

  v_new := v_prev + v_award;

  IF v_prev < 300 AND v_new >= 300 AND NOT (v_breakthroughs ? 'minor_300') THEN
    v_new_breakthrough := 'minor_300';
    v_credit_bonus := 500;
    v_breakthroughs := v_breakthroughs || jsonb_build_object('minor_300', jsonb_build_object('at', now(), 'points', v_new));
  ELSIF v_prev < 1000 AND v_new >= 1000 AND NOT (v_breakthroughs ? 'major_1000') THEN
    v_new_breakthrough := 'major_1000';
    v_credit_bonus := 2000;
    v_breakthroughs := v_breakthroughs || jsonb_build_object('major_1000', jsonb_build_object('at', now(), 'points', v_new));
  END IF;

  v_tier := CASE
    WHEN v_new >= 5000 THEN 'sage'
    WHEN v_new >= 2500 THEN 'adept'
    WHEN v_new >= 1000 THEN 'practitioner'
    WHEN v_new >= 300  THEN 'seeker_plus'
    ELSE 'seeker'
  END;

  UPDATE public.user_karma
  SET points = v_new,
      lifetime_points = lifetime_points + v_award,
      current_tier = v_tier,
      breakthroughs = v_breakthroughs,
      last_event_at = now()
  WHERE user_id = v_user;

  INSERT INTO public.karma_events (user_id, source, base_points, weight, awarded, metadata)
  VALUES (v_user, p_source, p_base, p_weight, v_award, COALESCE(p_metadata, '{}'::jsonb));

  RETURN jsonb_build_object(
    'awarded', v_award,
    'points', v_new,
    'tier', v_tier,
    'new_breakthrough', v_new_breakthrough,
    'credit_bonus_paise', v_credit_bonus
  );
END;
$$;

-- Reload PostgREST schema cache so the new objects are immediately visible
NOTIFY pgrst, 'reload schema';