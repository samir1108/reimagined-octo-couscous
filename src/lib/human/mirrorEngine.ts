/**
 * mirrorEngine.ts — lazy Mirror State reducer (F11).
 *
 * Observations → 118 × 7 MirrorState, computed ONLY for mirrors that actually
 * have evidence (on-demand, never 118×7 per page load). Unknown stays null.
 */
import {
  isValidNow,
  evidenceWeight,
  type Observation,
} from "@/lib/intelligence/observation";
import {
  MIRROR_DEFINITIONS,
  mirrorDefinitionById,
  type MirrorDefinition,
} from "@/data/human/mirrorDefinitions";
import type { MasterDimensionId } from "@/lib/human/schema";

const DAY_MS = 86_400_000;
const round3 = (v: number) => Math.round(v * 1000) / 1000;
const round2 = (v: number) => Math.round(v * 100) / 100;
const clamp01 = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

export interface MirrorLayerState {
  /** Current reading (weighted mean of valid numeric observations). */
  state: { value: number | null; text: string | null; confidence: number; observedAt: string | null };
  pattern: { text: string | null; occurrences: number; confidence: number };
  trigger: { contexts: string[]; confidence: number };
  belief: { ids: string[]; confidence: number };
  capacity: { level: number | null; trend: "up" | "down" | "flat" | "unknown" };
  trajectory: { delta30d: number | null; points: number };
  integration: { value: number | null; evidence: string[] };
}

export interface MirrorState {
  mirrorId: string;
  label: string;
  master: MasterDimensionId;
  observations: number;
  confidence: number;
  sources: string[];
  layers: MirrorLayerState;
  computedAt: string;
}

/**
 * Which mirrors does an observation speak to?
 * 1) explicit mirrorId equals a definition id (or its suffix),
 * 2) dimensionKey equals a mirror suffix (e.g. "body_awareness").
 */
export function mirrorsForObservation(observation: Observation): MirrorDefinition[] {
  const out = new Map<string, MirrorDefinition>();
  const direct = observation.mirrorId ? mirrorDefinitionById(observation.mirrorId) : null;
  if (direct) out.set(direct.id, direct);
  const key = observation.dimensionKey;
  if (key) {
    for (const def of MIRROR_DEFINITIONS) {
      if (def.id === observation.mirrorId || def.id.endsWith(`.${key}`)) out.set(def.id, def);
    }
  }
  if (observation.mirrorId && !direct) {
    for (const def of MIRROR_DEFINITIONS) {
      if (def.id.endsWith(`.${observation.mirrorId}`)) out.set(def.id, def);
    }
  }
  return [...out.values()];
}

/** Reduce a single mirror's observations into its 7-layer state. Null if none. */
export function reduceMirrorState(
  mirrorId: string,
  observations: readonly Observation[],
  now: number = Date.now(),
): MirrorState | null {
  const def = mirrorDefinitionById(mirrorId);
  if (!def) return null;

  const relevant = observations.filter((o) =>
    o.mirrorId === def.id || (o.dimensionKey !== null && def.id.endsWith(`.${o.dimensionKey}`)),
  );
  if (relevant.length === 0) return null;

  const sorted = [...relevant].sort(
    (a, b) => Date.parse(a.observedAt) - Date.parse(b.observedAt),
  );
  const valid = sorted.filter((o) => isValidNow(o, now));
  const numeric = valid.filter((o) => o.value !== null);

  // state: confidence-weighted mean of valid numeric readings
  let weightSum = 0;
  let valueSum = 0;
  for (const o of numeric) {
    const w = evidenceWeight(o, now);
    weightSum += w;
    valueSum += (o.value ?? 0) * w;
  }
  const stateValue = weightSum > 0 ? round3(valueSum / weightSum) : null;
  const latest = sorted[sorted.length - 1];
  const stateConfidence =
    numeric.length > 0
      ? round2(numeric.reduce((s, o) => s + o.confidence, 0) / numeric.length)
      : 0;

  // trajectory: mean of last 30d minus mean of the previous 30d window
  let recentSum = 0;
  let recentN = 0;
  let priorSum = 0;
  let priorN = 0;
  for (const o of numeric) {
    const age = (now - Date.parse(o.observedAt)) / DAY_MS;
    if (!Number.isFinite(age)) continue;
    if (age <= 30) {
      recentSum += o.value ?? 0;
      recentN += 1;
    } else if (age <= 60) {
      priorSum += o.value ?? 0;
      priorN += 1;
    }
  }
  const delta30d =
    recentN > 0 && priorN > 0 ? round3(recentSum / recentN - priorSum / priorN) : null;
  const trend: MirrorLayerState["capacity"]["trend"] =
    delta30d === null ? "unknown" : delta30d > 0.05 ? "up" : delta30d < -0.05 ? "down" : "flat";

  // integration: session-sourced evidence only
  const sessionObs = valid.filter((o) => o.source === "session" && o.value !== null);
  const integrationValue =
    sessionObs.length > 0
      ? round3(sessionObs.reduce((s, o) => s + (o.value ?? 0), 0) / sessionObs.length)
      : null;

  const contexts = Array.from(
    new Set(valid.map((o) => o.context).filter((c): c is string => Boolean(c))),
  ).slice(0, 5);

  const confidence = round2(
    clamp01((stateConfidence + (relevant.length >= 3 ? 0.1 : 0)) / 1.1),
  );

  return {
    mirrorId: def.id,
    label: def.label,
    master: def.master,
    observations: relevant.length,
    confidence,
    sources: Array.from(new Set(relevant.map((o) => o.source))),
    computedAt: new Date(now).toISOString(),
    layers: {
      state: {
        value: stateValue,
        text: latest?.qualitative ?? null,
        confidence: stateConfidence,
        observedAt: latest?.observedAt ?? null,
      },
      pattern: {
        text: relevant.length >= 3 ? `${relevant.length} observations` : null,
        occurrences: relevant.length,
        confidence: relevant.length >= 3 ? 0.6 : 0.2,
      },
      trigger: { contexts, confidence: contexts.length > 0 ? 0.5 : 0 },
      belief: { ids: [], confidence: 0 },
      capacity: {
        level: stateValue !== null ? Math.round(stateValue * 100) / 10 : null,
        trend,
      },
      trajectory: { delta30d, points: numeric.length },
      integration: {
        value: integrationValue,
        evidence: sessionObs.map((o) => o.id).slice(0, 5),
      },
    },
  };
}

/**
 * Lazy reducer: only mirrors that have evidence are computed.
 * Returns a map keyed by mirror id.
 */
export function reduceMirrorStates(
  observations: readonly Observation[],
  now: number = Date.now(),
): Record<string, MirrorState> {
  const grouped = new Map<string, Observation[]>();
  for (const o of observations) {
    for (const def of mirrorsForObservation(o)) {
      const list = grouped.get(def.id);
      if (list) list.push(o);
      else grouped.set(def.id, [o]);
    }
  }
  const out: Record<string, MirrorState> = {};
  for (const [mirrorId, list] of grouped) {
    const state = reduceMirrorState(mirrorId, list, now);
    if (state) out[mirrorId] = state;
  }
  return out;
}

// ── Persistence ──────────────────────────────────────────────────────────────

export interface MirrorStateRow {
  user_id: string;
  mirror_id: string;
  label: string;
  master: string;
  observations: number;
  confidence: number;
  layers: MirrorLayerState;
  computed_at: string;
}

export function toMirrorStateRow(userId: string, state: MirrorState): MirrorStateRow {
  return {
    user_id: userId,
    mirror_id: state.mirrorId,
    label: state.label,
    master: state.master,
    observations: state.observations,
    confidence: state.confidence,
    layers: state.layers,
    computed_at: state.computedAt,
  };
}

interface UpsertClient {
  from(table: string): {
    upsert(rows: Record<string, unknown>[], opts: { onConflict: string }): PromiseLike<{ error: { message?: string } | null }>;
  };
}

/** Best-effort upsert of computed states into mirror_states. */
export async function saveMirrorStates(
  client: unknown,
  userId: string,
  states: Record<string, MirrorState>,
): Promise<number> {
  const rows = Object.values(states);
  if (rows.length === 0 || !userId) return 0;
  try {
    const db = client as UpsertClient;
    const res = await db
      .from("mirror_states")
      .upsert(rows.map((s) => toMirrorStateRow(userId, s) as unknown as Record<string, unknown>), {
        onConflict: "user_id,mirror_id",
      });
    return res?.error ? 0 : rows.length;
  } catch {
    return 0;
  }
}
