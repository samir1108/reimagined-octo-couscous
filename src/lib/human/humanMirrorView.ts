/**
 * humanMirrorView.ts — data model for "The Human Mirror" (F25).
 *
 * Six progressive experiences over the same reader state:
 *   Discover → Observe → Decode → Understand → Transform → Integrate
 *
 * Progressive disclosure: 3 mirrors a day (deterministic by date), 118 on demand.
 */
import type { UserMatrix } from "@/lib/user/userMatrix";
import type { UnifiedStateVector } from "@/lib/intelligence/unifiedState";
import { MIRROR_DEFINITIONS, type MirrorDefinition } from "@/data/human/mirrorDefinitions";
import { MASTER_DIMENSIONS } from "@/lib/human/schema";
import { witnessQuality } from "@/lib/consciousness/consciousnessV3";
import type { SalienceScore } from "@/lib/intelligence/salience";

export type HumanMirrorStageId =
  | "discover"
  | "observe"
  | "decode"
  | "understand"
  | "transform"
  | "integrate";

export interface HumanMirrorStage {
  id: HumanMirrorStageId;
  label: string;
  tagline: string;
}

export const HUMAN_MIRROR_STAGES: readonly HumanMirrorStage[] = [
  { id: "discover", label: "Discover", tagline: "Understand yourself" },
  { id: "observe", label: "Observe", tagline: "Track your current state" },
  { id: "decode", label: "Decode", tagline: "Discover patterns and relationships" },
  { id: "understand", label: "Understand", tagline: "Explore why patterns may occur" },
  { id: "transform", label: "Transform", tagline: "Choose appropriate practices" },
  { id: "integrate", label: "Integrate", tagline: "Observe real-life changes" },
] as const;

export interface HumanMirrorView {
  generatedAt: string;
  stages: readonly HumanMirrorStage[];
  discover: {
    vLevel: number | null;
    hLevel: number | null;
    dimensionCount: number;
    masterCount: number;
    dominantPath: string | null;
    practiceCount: number;
  };
  observe: {
    topMirrors: readonly SalienceScore[];
    dailyMirrors: readonly MirrorDefinition[];
    mirrorCount: number;
  };
  decode: {
    loops: readonly string[];
    weakest: UnifiedStateVector["weakestDimensions"];
    lifeStress: number;
  };
  understand: {
    witness: UnifiedStateVector["witness"];
    witnessBand: string;
    lifeDomains: ReadonlyArray<{ id: string; label: string; score: number; stressed: boolean }>;
  };
  transform: {
    practices: ReadonlyArray<{ id: string; label: string; level: number }>;
    due: readonly string[];
  };
  integrate: {
    measuredDims: number;
    totalDims: number;
    outcomes: { total: number; helped: number; hLevel: number | null };
  };
  progressive: { daily: number; weekly: number; all: number };
}

/** Deterministic 3 mirrors for a date (FNV-style hash — no randomness). */
export function pickDailyMirrors(dateStr: string, count = 3): MirrorDefinition[] {
  const total = MIRROR_DEFINITIONS.length;
  if (total === 0) return [];
  let hash = 2166136261;
  for (let i = 0; i < dateStr.length; i += 1) {
    hash ^= dateStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const start = Math.abs(hash) % total;
  const out: MirrorDefinition[] = [];
  for (let i = 0; i < Math.min(count, total); i += 1) {
    out.push(MIRROR_DEFINITIONS[(start + i * 7) % total]);
  }
  return out;
}

export interface BuildHumanMirrorViewInput {
  matrix: UserMatrix;
  state: UnifiedStateVector;
  duePracticeIds?: readonly string[];
  dateStr?: string;
}

export function buildHumanMirrorView(input: BuildHumanMirrorViewInput): HumanMirrorView {
  const { matrix, state } = input;
  const dateStr = input.dateStr ?? new Date().toISOString().slice(0, 10);
  const daily = pickDailyMirrors(dateStr, 3);
  const witness = witnessQuality(state.witness);

  return {
    generatedAt: matrix.generatedAt,
    stages: HUMAN_MIRROR_STAGES,
    discover: {
      vLevel: state.vLevel,
      hLevel: state.hLevel,
      dimensionCount: matrix.humanModel.measured,
      masterCount: MASTER_DIMENSIONS.length,
      dominantPath: matrix.paths.dominant,
      practiceCount: matrix.practices.filter((p) => p.level > 0).length,
    },
    observe: {
      topMirrors: state.salience,
      dailyMirrors: daily,
      mirrorCount: MIRROR_DEFINITIONS.length,
    },
    decode: {
      loops: state.loops,
      weakest: state.weakestDimensions,
      lifeStress: state.lifeStress,
    },
    understand: {
      witness: state.witness,
      witnessBand: witness.band,
      lifeDomains: matrix.lifeDomains.map((d) => ({
        id: d.id,
        label: d.label,
        score: d.score,
        stressed: d.stressed,
      })),
    },
    transform: {
      practices: matrix.practices
        .filter((p) => p.level > 0)
        .map((p) => ({ id: p.id, label: p.label, level: p.level })),
      due: input.duePracticeIds ?? [],
    },
    integrate: {
      measuredDims: matrix.humanModel.measured,
      totalDims: matrix.humanModel.total,
      outcomes: matrix.outcomes,
    },
    progressive: { daily: daily.length, weekly: MASTER_DIMENSIONS.length, all: MIRROR_DEFINITIONS.length },
  };
}
