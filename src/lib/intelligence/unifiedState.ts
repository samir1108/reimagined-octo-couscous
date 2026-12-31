/**
 * unifiedState.ts — the Unified State Vector (one state object every engine reads).
 *
 * Before this, each engine assembled its own subset of the reader (vLevel here,
 * loops there, dimensions elsewhere) and a dropped field silently changed
 * behaviour. Now one deterministic builder produces the state vector, and
 * salience rides on top of it.
 */
import { rankSalience, type SalienceInput, type SalienceScore } from "./salience";
import type { UserMatrix } from "@/lib/user/userMatrix";

export interface UnifiedDimension {
  key: string;
  label?: string;
  level: number | null;
  confidence: number;
  trend: number | null;
}

export interface UnifiedStateInput {
  generatedAt?: string;
  spiritual: {
    vLevel?: number | null;
    hLevel?: number | null;
    dimensionBands?: Record<string, number> | null;
    witness?: { stability: number; depth: number; gap: number };
  };
  energy?: "low" | "medium" | "high" | null;
  loops?: readonly string[];
  lifeDomains?: ReadonlyArray<{ id: string; score: number; stressed?: boolean }>;
  humanModel?: {
    readings: ReadonlyArray<{
      key: string;
      label?: string;
      level: number | null;
      confidence: number;
      evolution?: { trend: number | null };
    }>;
  } | null;
  /** Optional loop intensity map (0..1) from the loop detector. */
  loopSeverity?: Record<string, number>;
}

export interface UnifiedStateVector {
  generatedAt: string;
  vLevel: number | null;
  hLevel: number | null;
  witness: { stability: number; depth: number; gap: number };
  energy: "low" | "medium" | "high" | null;
  loops: string[];
  dimensionBands: Record<string, number>;
  /** 0..1 overall life-domain stress. */
  lifeStress: number;
  /** Weakest measured dimensions (lowest level, confidence-weighted). */
  weakestDimensions: UnifiedDimension[];
  /** Ranked salience candidates — the "what matters now" list. */
  salience: SalienceScore[];
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

export function buildUnifiedStateVector(input: UnifiedStateInput): UnifiedStateVector {
  const readings = input.humanModel?.readings ?? [];
  const measured = readings.filter((r) => r.level !== null && r.confidence > 0);
  const weakestDimensions: UnifiedDimension[] = measured
    .map((r) => ({
      key: r.key,
      label: r.label,
      level: r.level,
      confidence: clamp01(r.confidence),
      trend: r.evolution?.trend ?? null,
    }))
    .sort(
      (a, b) =>
        (a.level ?? 10) - (b.level ?? 10) ||
        b.confidence - a.confidence ||
        a.key.localeCompare(b.key),
    )
    .slice(0, 5);

  const domains = input.lifeDomains ?? [];
  const stressByDomain = new Map<string, number>();
  let lifeStressSum = 0;
  let lifeStressCount = 0;
  for (const d of domains) {
    const stressed = d.stressed ?? d.score < 5;
    const s = stressed ? clamp01((5 - d.score) / 5) : 0;
    stressByDomain.set(d.id, s);
    if (stressed) {
      lifeStressSum += s;
      lifeStressCount += 1;
    }
  }
  const lifeStress = lifeStressCount > 0 ? lifeStressSum / lifeStressCount : 0;

  const candidates: SalienceInput[] = [];
  for (const d of weakestDimensions) {
    candidates.push({
      id: `dimension:${d.key}`,
      label: d.label ?? d.key,
      severity: clamp01(1 - (d.level ?? 0) / 10),
      trend: d.trend ?? 0,
      confidence: d.confidence,
      lastObservedDays: undefined,
      practiceReady: 0.7,
    });
  }
  for (const loopId of input.loops ?? []) {
    candidates.push({
      id: `loop:${loopId}`,
      label: loopId,
      severity: 0.6,
      confidence: 0.5,
      loopActive: true,
      lifeStress,
      practiceReady: 0.6,
    });
  }
  for (const [domain, stress] of stressByDomain) {
    if (stress <= 0) continue;
    candidates.push({
      id: `life:${domain}`,
      label: domain,
      severity: stress,
      confidence: 0.6,
      lifeStress: stress,
      practiceReady: 0.5,
    });
  }

  return {
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    vLevel: input.spiritual.vLevel ?? null,
    hLevel: input.spiritual.hLevel ?? null,
    witness: input.spiritual.witness ?? { stability: 0, depth: 0, gap: 0 },
    energy: input.energy ?? null,
    loops: [...(input.loops ?? [])],
    dimensionBands: { ...(input.spiritual.dimensionBands ?? {}) },
    lifeStress: Math.round(lifeStress * 100) / 100,
    weakestDimensions,
    salience: rankSalience(candidates, 3),
  };
}

/** Build the unified state vector straight from the loaded UserMatrix. */
export function unifiedStateFromMatrix(matrix: UserMatrix): UnifiedStateVector {
  return buildUnifiedStateVector({
    generatedAt: matrix.generatedAt,
    spiritual: {
      vLevel: matrix.spiritual.vLevel,
      hLevel: matrix.spiritual.hLevel,
      dimensionBands: matrix.spiritual.dimensionBands,
      witness: matrix.spiritual.witness,
    },
    energy: matrix.energy,
    loops: matrix.loops,
    lifeDomains: matrix.lifeDomains.map((d) => ({ id: d.id, score: d.score, stressed: d.stressed })),
    humanModel: {
      readings: matrix.humanModel.readings.map((r) => ({
        key: r.key,
        label: r.label,
        level: r.level,
        confidence: r.confidence,
        evolution: r.evolution,
      })),
    },
  });
}
