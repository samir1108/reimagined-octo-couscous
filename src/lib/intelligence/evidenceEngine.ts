/**
 * evidenceEngine.ts — the Evidence Engine (F6).
 *
 * Reads Observations and answers the only three questions the rest of the
 * system is allowed to ask of them:
 *   - how much evidence is there, and how much of it is still valid?
 *   - which sources disagree with each other?
 *   - what is the single strongest reading for a target?
 *
 * Contradictions are surfaced, never averaged away. Conflicting sources lower
 * confidence, they do not silently overwrite each other.
 */
import {
  detectConflicts,
  evidenceWeight,
  isValidNow,
  type Observation,
  type ObservationConflict,
} from "./observation";
import { readoutContradictions, type EngineReading, type ReadoutContradiction } from "./meta";

const DAY_MS = 86_400_000;
const round3 = (v: number) => Math.round(v * 1000) / 1000;
const round2 = (v: number) => Math.round(v * 100) / 100;

export interface EvidenceSummaryOptions {
  now?: number;
  /** Window for conflict detection (days). */
  windowDays?: number;
  /** Minimum value gap that counts as a conflict. */
  threshold?: number;
}

export interface SourceStats {
  count: number;
  confidence: number;
}

export interface EvidenceSummary {
  total: number;
  valid: number;
  expired: number;
  unverified: number;
  averageConfidence: number;
  byDimension: Record<string, { count: number; weight: number }>;
  bySource: Record<string, SourceStats>;
  /** Same target + layer, contradictory values within the window. */
  conflicts: ObservationConflict[];
  /** Different sources disagreeing on the same concept (cross-source). */
  sourceContradictions: ReadoutContradiction[];
}

/** Cross-source disagreement for one concept (mirror or dimension key). */
export function sourceContradictions(
  observations: readonly Observation[],
  now: number = Date.now(),
  threshold = 0.3,
): ReadoutContradiction[] {
  const grouped = new Map<string, Map<string, { sum: number; weight: number; count: number }>>();
  for (const o of observations) {
    const concept = o.mirrorId ?? o.dimensionKey;
    if (!concept || o.value === null) continue;
    if (!isValidNow(o, now)) continue;
    const w = evidenceWeight(o, now) || 0.01;
    const bySource = grouped.get(concept) ?? new Map();
    const prev = bySource.get(o.source) ?? { sum: 0, weight: 0, count: 0 };
    prev.sum += o.value * w;
    prev.weight += w;
    prev.count += 1;
    bySource.set(o.source, prev);
    grouped.set(concept, bySource);
  }
  const readings: EngineReading[] = [];
  for (const [concept, bySource] of grouped) {
    for (const [source, s] of bySource) {
      if (s.weight <= 0) continue;
      readings.push({
        engine: source,
        concept,
        value: round3(s.sum / s.weight),
        observations: s.count,
      });
    }
  }
  return readoutContradictions(readings, threshold);
}

/** Complete evidence report for one batch of observations. */
export function summarizeEvidence(
  observations: readonly Observation[],
  opts: EvidenceSummaryOptions = {},
): EvidenceSummary {
  const now = opts.now ?? Date.now();
  const windowDays = opts.windowDays ?? 7;
  const threshold = opts.threshold ?? 0.4;

  const byDimension: Record<string, { count: number; weight: number }> = {};
  const bySource: Record<string, SourceStats> = {};
  let valid = 0;
  let expired = 0;
  let unverified = 0;
  let confSum = 0;

  for (const o of observations) {
    if (isValidNow(o, now)) valid += 1;
    else expired += 1;
    if (!o.userVerified) unverified += 1;
    confSum += o.confidence;

    if (o.dimensionKey) {
      const slot = byDimension[o.dimensionKey] ?? { count: 0, weight: 0 };
      slot.count += 1;
      slot.weight += evidenceWeight(o, now);
      byDimension[o.dimensionKey] = slot;
    }
    const src = bySource[o.source] ?? { count: 0, confidence: 0 };
    src.count += 1;
    src.confidence += o.confidence;
    bySource[o.source] = src;
  }
  for (const src of Object.values(bySource)) {
    src.confidence = src.count > 0 ? round2(src.confidence / src.count) : 0;
  }

  return {
    total: observations.length,
    valid,
    expired,
    unverified,
    averageConfidence: observations.length > 0 ? round2(confSum / observations.length) : 0,
    byDimension,
    bySource,
    conflicts: detectConflicts(observations, {
      windowDays,
      threshold: opts.threshold ?? 0.4,
    }),
    sourceContradictions: sourceContradictions(observations, now),
  };
}

/** The single strongest valid numeric reading for a target (dimension or mirror). */
export function strongestObservation(
  observations: readonly Observation[],
  target: string,
  now: number = Date.now(),
): Observation | null {
  let best: Observation | null = null;
  let bestWeight = -1;
  for (const o of observations) {
    if (o.value === null) continue;
    if (o.dimensionKey !== target && o.mirrorId !== target) continue;
    if (!isValidNow(o, now)) continue;
    const w = evidenceWeight(o, now);
    if (w > bestWeight) {
      best = o;
      bestWeight = w;
    }
  }
  return best;
}

// ── Read from the store ──────────────────────────────────────────────────────

export interface StoredEvidenceRow {
  id: string;
  user_id: string;
  universe_id?: string | null;
  system_id?: string | null;
  mirror_id?: string | null;
  dimension_key?: string | null;
  layer: string;
  kind: string;
  value: number | null;
  qualitative?: string | null;
  source: string;
  source_id?: string | null;
  method?: string | null;
  confidence: number;
  context?: string | null;
  observed_at: string;
  valid_until?: string | null;
  prev_value?: number | null;
  delta?: number | null;
  user_verified?: boolean | null;
  consent_scope?: string | null;
  ontology_version?: string | null;
}

/** Map a stored evidence_records row back into the Observation shape. */
export function rowToObservation(row: StoredEvidenceRow): Observation {
  return {
    id: row.id,
    userId: row.user_id,
    universeId: row.universe_id ?? null,
    systemId: row.system_id ?? null,
    mirrorId: row.mirror_id ?? null,
    dimensionKey: row.dimension_key ?? null,
    layer: row.layer as Observation["layer"],
    kind: row.kind as Observation["kind"],
    value: row.value,
    qualitative: row.qualitative ?? null,
    source: row.source as Observation["source"],
    sourceId: row.source_id ?? null,
    method: row.method ?? "unspecified",
    confidence: row.confidence,
    context: row.context ?? null,
    observedAt: row.observed_at,
    validUntil: row.valid_until ?? null,
    prevValue: row.prev_value ?? null,
    delta: row.delta ?? null,
    userVerified: Boolean(row.user_verified),
    consentScope: (row.consent_scope ?? "general") as Observation["consentScope"],
    ontologyVersion: row.ontology_version ?? "co.v1.0",
  };
}

interface EvidenceReadClient {
  from(table: string): {
    select(columns: string): {
      eq(column: string, value: string): {
        order(column: string, options?: { ascending?: boolean }): {
          limit(count: number): PromiseLike<{ data: StoredEvidenceRow[] | null; error: { message?: string } | null }>;
        };
      };
    };
  };
}

/**
 * Best-effort read of a reader's recent Observations. Returns [] on failure.
 * `days` limits how far back the query goes (default 90).
 */
export async function loadEvidence(
  client: unknown,
  userId: string,
  opts: { limit?: number; days?: number } = {},
): Promise<Observation[]> {
  if (!userId) return [];
  try {
    const db = client as EvidenceReadClient;
    const limit = Math.max(1, Math.min(1000, opts.limit ?? 200));
    const res = await db
      .from("evidence_records")
      .select("*")
      .eq("user_id", userId)
      .order("observed_at", { ascending: false })
      .limit(limit);
    if (res?.error || !Array.isArray(res?.data)) return [];
    const cutoff = Date.now() - (opts.days ?? 90) * DAY_MS;
    return res.data
      .map(rowToObservation)
      .filter((o) => {
        const t = Date.parse(o.observedAt);
        return !Number.isFinite(t) || t >= cutoff;
      });
  } catch {
    return [];
  }
}
