/**
 * userMatrix.ts — the one read of the reader.
 *
 * Every surface that needs to know a reader (composer, dashboard, guide,
 * mirror) reads this matrix instead of each querying its own subset. One load,
 * one shape: V-Level, H-Level, dimensions, loops, energy, body, mirror,
 * onboarding, yoga path levels, practice ladder, life domains, outcomes, and
 * the 100-dimension Living Human Model.
 */
import { computeHumanModel } from "@/lib/human/humanModel";
import { loadTwin } from "@/lib/intelligence/twinStore";
import { loadOutcomes } from "@/lib/intelligence/outcomeStore";
import { loadMirrorSignalSummary, type MirrorSignalSummary } from "@/lib/mirrors/mirrorBridge";
import { loadOnboardingEngineProfile, type OnboardingEngineProfile } from "@/lib/onboarding/engineProfile";
import { hLevelFromUniverseDomains, universeDomainsFromOutcomes } from "@/lib/session/universe/breadth";
import { LIFE_DOMAINS } from "@/lib/session/universe/lifeDomains";
import { YOGA_PATHS, YOGA_PATH_IDS } from "@/lib/session/universe/yogaPaths";
import { ALL_PRACTICES } from "@/types/practices";
import type { ComposerSnapshot } from "@/lib/session/compose/types";
import type { BrainHint } from "@/lib/intelligence/brainHint";
import type { OutcomeRecord } from "@/lib/intelligence/outcomeLedger";
import type { Twin } from "@/lib/intelligence/twin";

export interface UserMatrixReading {
  id: number;
  key: string;
  label: string;
  group: string;
  level: number | null;
  levelName: string | null;
  capacity: number | null;
  state: number | null;
  stability: number | null;
  confidence: number;
  evolution: { from: number | null; to: number | null; trend: number | null; points: number };
}

export interface UserMatrixPractice {
  id: string;
  label: string;
  layer: string;
  level: number;
  levelName: string | null;
  maxLevel: number;
  sessionsAtLevel: number;
  totalSessions: number;
}

export interface UserMatrixLifeDomain {
  id: string;
  label: string;
  score: number;
  trend: string;
  stressed: boolean;
  stressors: string[];
  strengths: string[];
  growthEdges: string[];
}

export interface UserMatrixPath {
  id: string;
  name: string;
  /** 0–6 current path level. */
  level: number;
  levelName: string | null;
  /** 0–1 affinity from the consciousness profile. */
  affinity: number;
}

export interface UserMatrix {
  generatedAt: string;
  userId: string | null;
  spiritual: {
    vLevel: number | null;
    hLevel: number | null;
    dimensionBands: Record<string, number> | null;
    witness: { stability: number; depth: number; gap: number };
    chittaVritti: string | null;
    journeyDay: number | null;
    journeyPhase: string | null;
  };
  loops: string[];
  loopDetails: Array<{ id: string; awareness: number }>;
  energy: "low" | "medium" | "high" | null;
  body: string | null;
  mirror: MirrorSignalSummary | null;
  onboarding: OnboardingEngineProfile | null;
  paths: { list: UserMatrixPath[]; dominant: string | null };
  practices: UserMatrixPractice[];
  lifeDomains: UserMatrixLifeDomain[];
  dimensionsToday: { thought: number; emotion: number; body: number; awareness: number } | null;
  humanModel: {
    total: number;
    measured: number;
    byGroup: Array<{ id: string; label: string; averageLevel: number | null; measured: number }>;
    readings: UserMatrixReading[];
  };
  outcomes: { total: number; helped: number; hLevel: number | null };
}

export interface UserMatrixPreloaded {
  brain?: BrainHint | null;
  mirror?: MirrorSignalSummary | null;
  outcomes?: OutcomeRecord[];
  onboarding?: OnboardingEngineProfile | null;
  twin?: Twin | null;
}

const EMPTY_MATRIX: UserMatrix = {
  generatedAt: "",
  userId: null,
  spiritual: {
    vLevel: null,
    hLevel: null,
    dimensionBands: null,
    witness: { stability: 0, depth: 0, gap: 0 },
    chittaVritti: null,
    journeyDay: null,
    journeyPhase: null,
  },
  loops: [],
  loopDetails: [],
  energy: null,
  body: null,
  mirror: null,
  onboarding: null,
  paths: { list: [], dominant: null },
  practices: [],
  lifeDomains: [],
  dimensionsToday: null,
  humanModel: { total: 0, measured: 0, byGroup: [], readings: [] },
  outcomes: { total: 0, helped: 0, hLevel: null },
};

/**
 * Build the complete reader matrix. All reads are best-effort — a missing
 * table or row returns the neutral value, never throws.
 */
export async function loadUserMatrix(
  client: unknown,
  userId: string | null,
  preloaded: UserMatrixPreloaded = {},
): Promise<UserMatrix> {
  const generatedAt = new Date().toISOString();
  const onboarding = preloaded.onboarding ?? (userId ? loadOnboardingEngineProfile(userId) : null);
  if (!userId) {
    return { ...EMPTY_MATRIX, generatedAt, onboarding };
  }
  const db = client as { from(table: string): any };
  try {
    const safe = <T>(p: PromiseLike<T>, fallback: T): Promise<T> =>
      Promise.resolve(p).catch(() => fallback);

    const [profileRes, practiceRes, lifeRes, dimRes, twin, mirror, outcomes] = await Promise.all([
      safe(
        db
          .from("user_consciousness_profile")
          .select(
            "dimension_bands, v_level_current, active_loops, yoga_path_affinity, witness_stability, witness_depth, witness_gap, chitta_vritti, journey_day, journey_phase, loop_awareness, dominant_path",
          )
          .eq("user_id", userId)
          .maybeSingle(),
        { data: null as Record<string, unknown> | null },
      ),
      safe(
        db
          .from("user_practice_levels")
          .select("practice_type, current_level, sessions_at_level, total_sessions")
          .eq("user_id", userId)
          .order("current_level", { ascending: false }),
        { data: [] as Array<Record<string, unknown>> },
      ),
      safe(
        db
          .from("life_domain_scores")
          .select("domain, score, trend, stressors, strengths, growth_edges")
          .eq("user_id", userId),
        { data: [] as Array<Record<string, unknown>> },
      ),
      safe(
        db
          .from("daily_dimension_summary")
          .select("thought_score, emotion_score, body_score, awareness_score")
          .eq("user_id", userId)
          .order("summary_date", { ascending: false })
          .limit(1)
          .maybeSingle(),
        { data: null as Record<string, unknown> | null },
      ),
      preloaded.twin !== undefined
        ? Promise.resolve(preloaded.twin)
        : loadTwin(client, userId).catch(() => null),
      preloaded.mirror !== undefined
        ? Promise.resolve(preloaded.mirror)
        : loadMirrorSignalSummary(userId).catch(() => null),
      preloaded.outcomes
        ? Promise.resolve(preloaded.outcomes)
        : loadOutcomes(client, userId, 60).catch(() => [] as OutcomeRecord[]),
    ]);

    const human = computeHumanModel(twin ?? null);
    const profile = profileRes?.data ?? null;
    const dimensionBands =
      profile && typeof profile.dimension_bands === "object" && profile.dimension_bands
        ? (profile.dimension_bands as Record<string, number>)
        : null;
    const loops = Array.isArray(profile?.active_loops) ? (profile.active_loops as string[]) : [];
    const loopAwareness =
      profile && typeof profile.loop_awareness === "object" && profile.loop_awareness
        ? (profile.loop_awareness as Record<string, number>)
        : {};
    const loopDetails = loops.map((id) => ({ id, awareness: Number(loopAwareness[id] ?? 0) }));

    // Practice ladder: every defined practice, even at level 0.
    const practiceRows = Array.isArray(practiceRes?.data) ? practiceRes.data : [];
    const practiceMap = new Map<string, Record<string, unknown>>();
    for (const row of practiceRows) practiceMap.set(String(row.practice_type ?? ""), row);
    const practices: UserMatrixPractice[] = ALL_PRACTICES.map((def) => {
      const row = practiceMap.get(def.id);
      const level = Number(row?.current_level ?? 0);
      const levelName = def.levels.find((l) => l.level === level)?.name ?? null;
      return {
        id: def.id,
        label: def.label,
        layer: def.layer,
        level,
        levelName,
        maxLevel: def.levels.length,
        sessionsAtLevel: Number(row?.sessions_at_level ?? 0),
        totalSessions: Number(row?.total_sessions ?? 0),
      };
    });

    // Yoga path ladder: affinity 0–1 → L0–L6 from the handbook.
    const affinityRaw =
      profile && typeof profile.yoga_path_affinity === "object" && profile.yoga_path_affinity
        ? (profile.yoga_path_affinity as Record<string, number>)
        : {};
    const pathList: UserMatrixPath[] = YOGA_PATH_IDS.map((id) => {
      const def = YOGA_PATHS.find((p) => p.id === id);
      const affinity = Math.max(0, Math.min(1, Number(affinityRaw[id] ?? 0)));
      const level = Math.min(6, Math.round(affinity * 6));
      return {
        id,
        name: def?.name ?? id,
        level,
        levelName: def?.levelNames?.[level] ?? null,
        affinity,
      };
    });
    const dominantPath =
      typeof profile?.dominant_path === "string" && profile.dominant_path
        ? profile.dominant_path
        : pathList.slice().sort((a, b) => b.affinity - a.affinity)[0]?.id ?? null;

    // Life domains: stored scores, labelled; below 5 is stressed.
    const labelForDomain = (id: string) =>
      LIFE_DOMAINS.find((l) => l.id === id)?.label ?? id;
    const lifeRows = Array.isArray(lifeRes?.data) ? lifeRes.data : [];
    const lifeDomains: UserMatrixLifeDomain[] = lifeRows.map((row) => {
      const score = Number(row.score ?? 5);
      return {
        id: String(row.domain ?? ""),
        label: labelForDomain(String(row.domain ?? "")),
        score,
        trend: String(row.trend ?? "stable"),
        stressed: score < 5,
        stressors: Array.isArray(row.stressors) ? (row.stressors as string[]) : [],
        strengths: Array.isArray(row.strengths) ? (row.strengths as string[]) : [],
        growthEdges: Array.isArray(row.growth_edges) ? (row.growth_edges as string[]) : [],
      };
    });

    const dimRow = dimRes?.data ?? null;
    const dimensionsToday = dimRow
      ? {
          thought: Number(dimRow.thought_score ?? 0),
          emotion: Number(dimRow.emotion_score ?? 0),
          body: Number(dimRow.body_score ?? 0),
          awareness: Number(dimRow.awareness_score ?? 0),
        }
      : null;

    const chronological = [...outcomes].reverse();
    const hState = hLevelFromUniverseDomains(universeDomainsFromOutcomes(chronological));
    const vLevel =
      preloaded.brain?.development?.band ??
      (profile && Number.isFinite(Number(profile.v_level_current))
        ? Number(profile.v_level_current)
        : null);

    return {
      generatedAt,
      userId,
      spiritual: {
        vLevel,
        hLevel: hState.totalSittings > 0 ? hState.overall : null,
        dimensionBands,
        witness: {
          stability: Number(profile?.witness_stability ?? 0),
          depth: Number(profile?.witness_depth ?? 0),
          gap: Number(profile?.witness_gap ?? 0),
        },
        chittaVritti: typeof profile?.chitta_vritti === "string" ? profile.chitta_vritti : null,
        journeyDay: profile && Number.isFinite(Number(profile.journey_day))
          ? Number(profile.journey_day)
          : null,
        journeyPhase: typeof profile?.journey_phase === "string" ? profile.journey_phase : null,
      },
      loops,
      loopDetails,
      energy: onboarding?.energy ?? null,
      body: null,
      mirror,
      onboarding,
      paths: { list: pathList, dominant: dominantPath },
      practices,
      lifeDomains,
      dimensionsToday,
      humanModel: {
        total: human.total,
        measured: human.measured,
        byGroup: human.byGroup.map((g) => ({
          id: g.id as string,
          label: g.label,
          averageLevel: g.averageLevel,
          measured: g.measured,
        })),
        readings: human.readings.map((r) => ({
          id: r.id,
          key: r.key,
          label: r.label,
          group: r.group,
          level: r.level,
          levelName: r.levelName,
          capacity: r.capacity,
          state: r.state,
          stability: r.stability,
          confidence: r.confidence,
          evolution: {
            from: r.evolution.from,
            to: r.evolution.to,
            trend: r.evolution.trend,
            points: r.evolution.points,
          },
        })),
      },
      outcomes: {
        total: outcomes.length,
        helped: outcomes.filter((o) => o.helped === "yes" || o.helped === "somewhat").length,
        hLevel: hState.totalSittings > 0 ? hState.overall : null,
      },
    };
  } catch {
    return { ...EMPTY_MATRIX, generatedAt, userId, onboarding };
  }
}

/** Compact snapshot the composer and the server prompt consume. */
export function matrixToComposerSnapshot(matrix: UserMatrix): ComposerSnapshot {
  return {
    vLevel: matrix.spiritual.vLevel,
    hLevel: matrix.spiritual.hLevel,
    dimensionBands: matrix.spiritual.dimensionBands,
    loops: matrix.loops,
    energy: matrix.energy,
    body: matrix.body,
    humanModel: {
      total: matrix.humanModel.total,
      measured: matrix.humanModel.measured,
      byGroup: matrix.humanModel.byGroup.map((g) => ({
        id: g.id,
        averageLevel: g.averageLevel,
        measured: g.measured,
      })),
    },
    paths: Object.fromEntries(
      matrix.paths.list
        .filter((p) => p.level > 0)
        .map((p) => [p.id, p.level]),
    ),
    practiceLevels: Object.fromEntries(
      matrix.practices.filter((p) => p.level > 0).map((p) => [p.id, p.level]),
    ),
    lifeDomains: matrix.lifeDomains.map((d) => ({
      id: d.id,
      score: d.score,
      stressed: d.stressed,
    })),
    witness: matrix.spiritual.witness,
  };
}
