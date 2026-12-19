/**
 * levelEngine.ts — the shared Level Engine for the 100 Human Dimensions.
 *
 * Every dimension gets the same five-layer reading, derived from the Twin's
 * evidence only:
 *
 *   LEVEL      — 0..10 on the dimension's ladder (null below the evidence floor)
 *   STATE      — current condition: recent evidence mean (last 30 days)
 *   CAPACITY   — demonstrated capability: weighted mean of informed beliefs
 *   STABILITY  — consistency: 1 minus the belief's spread
 *   EVOLUTION  — first → last evidence, trend, number of points
 *
 * The engine never invents a number: a dimension without informed concepts is
 * null, and the reading carries the concepts it came from (`basis`).
 */

import { MIN_EVIDENCE } from "@/lib/intelligence/signals";
import type { EvidenceRecord, Twin } from "@/lib/intelligence/twin";
import { levelNamesFor, type HumanDimension } from "./dimensions";

export const LEVEL_MIN = 0;
export const LEVEL_MAX = 10;
const RECENT_WINDOW_DAYS = 30;

export interface DimensionEvolution {
  from: number | null;
  to: number | null;
  trend: number | null;
  points: number;
}

export interface DimensionReading {
  id: number;
  key: string;
  label: string;
  group: string;
  /** 0..10 developmental level, or null below the evidence floor. */
  level: number | null;
  levelName: string | null;
  /** 0..1 demonstrated capability (weighted mean of informed beliefs). */
  capacity: number | null;
  /** 0..1 current condition (recent evidence mean), null without recent evidence. */
  state: number | null;
  /** 0..1 consistency (1 − belief spread), null without beliefs. */
  stability: number | null;
  evolution: DimensionEvolution;
  /** 0..1 confidence from evidence volume. */
  confidence: number;
  /** Twin concepts this reading derives from. */
  basis: string[];
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
}

function clampLevel(value: number): number {
  return Math.max(LEVEL_MIN, Math.min(LEVEL_MAX, value));
}

const EMPTY_EVOLUTION: DimensionEvolution = { from: null, to: null, trend: null, points: 0 };

function evidenceValue(record: EvidenceRecord): number {
  return typeof record.observedValue === "number" ? record.observedValue : record.weight;
}

function recordConcepts(record: EvidenceRecord): string[] {
  return record.concepts && record.concepts.length > 0 ? record.concepts : [record.concept];
}

/**
 * Read one dimension from a Twin.
 *
 * `at` is the clock for the STATE window; callers pass a fixed value in tests.
 */
export function readDimension(
  dimension: HumanDimension,
  twin: Twin | null | undefined,
  at: string = new Date().toISOString(),
): DimensionReading {
  const base = {
    id: dimension.id,
    key: dimension.key,
    label: dimension.label,
    group: dimension.group,
  };

  if (!twin) {
    return {
      ...base,
      level: null,
      levelName: null,
      capacity: null,
      state: null,
      stability: null,
      evolution: EMPTY_EVOLUTION,
      confidence: 0,
      basis: [],
    };
  }

  // ── CAPACITY: informed belief means (with optional inversion) ───────────
  const parts: Array<{ concept: string; value: number; observations: number; spread: number; invert: boolean }> = [];
  for (const mapping of dimension.concepts) {
    const belief = twin.beliefs[mapping.concept];
    if (!belief || belief.estimate.observations < MIN_EVIDENCE) continue;
    const raw = clamp01(belief.estimate.mean);
    parts.push({
      concept: mapping.concept,
      value: mapping.invert ? 1 - raw : raw,
      observations: belief.estimate.observations,
      spread: clamp01(belief.estimate.spread),
      invert: mapping.invert === true,
    });
  }

  const invertByConcept = new Map(parts.map((p) => [p.concept, p.invert]));

  // ── EVOLUTION / STATE from evidence records ─────────────────────────────
  const atMs = Date.parse(at);
  const windowStart = atMs - RECENT_WINDOW_DAYS * 86_400_000;
  const matching: EvidenceRecord[] = [];
  for (const record of twin.evidence ?? []) {
    const concepts = recordConcepts(record);
    if (concepts.some((concept) => dimension.concepts.some((m) => m.concept === concept))) {
      matching.push(record);
    }
  }
  matching.sort((a, b) => Date.parse(a.observedAt) - Date.parse(b.observedAt));

  let evolution = EMPTY_EVOLUTION;
  if (matching.length > 0) {
    const first = matching[0];
    const last = matching[matching.length - 1];
    const from = clamp01(evidenceValue(first));
    const to = clamp01(evidenceValue(last));
    evolution = { from, to, trend: to - from, points: matching.length };
  }

  let state: number | null = null;
  if (matchedRecent(matching, windowStart, atMs).length > 0) {
    let sum = 0;
    let weight = 0;
    for (const record of matching) {
      const t = Date.parse(record.observedAt);
      if (t < windowStart || t > atMs) continue;
      const concept = recordConcepts(record).find((c) =>
        dimension.concepts.some((m) => m.concept === c),
      );
      const invert = concept ? invertByConcept.get(concept) === true || dimension.concepts.some((m) => m.concept === concept && m.invert) : false;
      const value = clamp01(evidenceValue(record));
      sum += (invert ? 1 - value : value) * record.weight;
      weight += record.weight;
    }
    state = weight > 0 ? clamp01(sum / weight) : null;
  }

  if (parts.length === 0) {
    return {
      ...base,
      level: null,
      levelName: null,
      capacity: null,
      state,
      stability: null,
      evolution,
      confidence: 0,
      basis: [],
    };
  }

  const totalObs = parts.reduce((sum, p) => sum + p.observations, 0);
  const capacity = clamp01(parts.reduce((sum, p) => sum + p.value * p.observations, 0) / totalObs);
  const level = clampLevel(Math.ceil(capacity * LEVEL_MAX));
  const names = levelNamesFor(dimension);
  const avgSpread = parts.reduce((sum, p) => sum + p.spread * p.observations, 0) / totalObs;
  const stability = clamp01(1 - avgSpread);
  const confidence = clamp01(totalObs / (MIN_EVIDENCE * 4));

  return {
    ...base,
    level,
    levelName: names[level] ?? null,
    capacity,
    state,
    stability,
    evolution,
    confidence,
    basis: parts.map((p) => p.concept),
  };
}

function matchedRecent(records: EvidenceRecord[], windowStart: number, atMs: number): EvidenceRecord[] {
  return records.filter((record) => {
    const t = Date.parse(record.observedAt);
    return t >= windowStart && t <= atMs;
  });
}
