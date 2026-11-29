/**
 * SOUL READER — assembles the RawSoul rows and builds the SoulModel.
 *
 * Read-only and best-effort: a missing table means "no evidence yet", never a
 * broken companion. Mirrors the table reads already used by session/journey.ts
 * so the app keeps one source of truth per table.
 */

import { supabase } from "@/lib/supabase";
import {
  buildSoulModel,
  type RawSoul,
  type SoulEnergy,
  type SoulModel,
} from "./soulEngine";

export interface ReadSoulOptions {
  /** Hour used for the behavioural fingerprint. Defaults to now. */
  hour?: number;
  /** Energy override; otherwise derived from the hour. */
  energy?: SoulEnergy;
}

function deriveEnergy(hour: number): SoulEnergy {
  if (hour < 7 || hour >= 22) return "low";
  if (hour < 11 || hour >= 18) return "medium";
  return "high";
}

function daysSince(iso: string | null | undefined): number {
  if (!iso) return 999;
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return 999;
  return Math.max(0, Math.floor((Date.now() - t) / 86_400_000));
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

const PRACTICE_KEYS = [
  "observe",
  "witness",
  "breath",
  "body",
  "emotion",
  "inquiry",
  "lovingkindness",
  "openawareness",
  "bhakti",
  "karma",
  "jnana",
  "raja",
];

export async function readSoul(
  userId: string | null | undefined,
  opts: ReadSoulOptions = {},
): Promise<SoulModel | null> {
  if (!userId) return null;
  const hour = opts.hour ?? new Date().getHours();

  const db = supabase as unknown as { from: (table: string) => any };

  const [profileRes, constellationRes, loopsRes, streakRes, sessionsRes, resolvedRes] =
    await Promise.allSettled([
      db
        .from("user_consciousness_profile")
        .select("journey_day, v_level_current, overall_band, dimension_bands, last_session_at")
        .eq("user_id", userId)
        .maybeSingle(),
      db.from("user_practice_constellation").select("*").eq("user_id", userId).maybeSingle(),
      db.from("active_loops").select("loop_id, is_active").eq("user_id", userId).limit(50),
      db.from("user_session_streaks").select("*").eq("user_id", userId).maybeSingle(),
      db
        .from("sessions")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("status", "completed"),
      db
        .from("user_loops")
        .select("loop_type", { count: "exact", head: true })
        .eq("user_id", userId)
        .not("integrated_at", "is", null),
    ]);

  const profile =
    profileRes.status === "fulfilled" ? asRecord(profileRes.value?.data) : {};
  const constellation =
    constellationRes.status === "fulfilled" ? asRecord(constellationRes.value?.data) : {};
  const loops =
    loopsRes.status === "fulfilled" ? (loopsRes.value?.data ?? []) : [];
  const streak = streakRes.status === "fulfilled" ? asRecord(streakRes.value?.data) : {};

  const totalSessions =
    sessionsRes.status === "fulfilled" ? Number(sessionsRes.value?.count ?? 0) : 0;
  const loopsResolvedCount =
    resolvedRes.status === "fulfilled" ? Number(resolvedRes.value?.count ?? 0) : 0;

  const activeLoops = (loops as Array<Record<string, unknown>>)
    .filter((l) => l.is_active !== false)
    .map((l) => String(l.loop_id ?? ""))
    .filter(Boolean);

  const practiceLevels: Record<string, number> = {};
  for (const key of PRACTICE_KEYS) {
    const level = Number(constellation[`${key}_level`]);
    if (Number.isFinite(level)) practiceLevels[key] = level;
  }

  const lastSessionAt =
    (profile.last_session_at as string | null) ||
    (streak.last_session_date as string | null) ||
    null;

  const raw: RawSoul = {
    userId,
    journeyDay: Number(profile.journey_day ?? streak.journey_day ?? 1) || 1,
    vLevel: Number(profile.v_level_current ?? 0) || 0,
    overallBand: Number(profile.overall_band ?? 0) || 0,
    dimensionBands: asRecord(profile.dimension_bands) as Record<string, number>,
    practiceLevels,
    activeLoops,
    loopsResolvedCount,
    streakCurrent: Number(streak.current_streak ?? profile.streak_current ?? 0) || 0,
    streakLongest: Number(streak.longest_streak ?? profile.streak_longest ?? 0) || 0,
    totalSessions,
    gapDays: daysSince(lastSessionAt),
    hour,
    energy: opts.energy ?? deriveEnergy(hour),
  };

  return buildSoulModel(raw);
}
