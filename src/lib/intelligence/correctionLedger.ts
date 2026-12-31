/**
 * correctionLedger.ts — the reader can correct the model (F22).
 *
 * A correction never deletes an observation: it records what the reader said
 * ("not true" / "confirmed" / "corrected to X") and derives an effective
 * confidence/value for downstream reads. The original evidence stays intact.
 */
import type { Observation } from "./observation";

export type CorrectionAction = "not_true" | "confirmed" | "corrected";

export interface Correction {
  observationId: string;
  action: CorrectionAction;
  correctedValue?: number | null;
  note?: string | null;
  createdAt?: string;
}

export interface CorrectedObservation extends Observation {
  correction: Correction | null;
  /** Confidence after applying the correction (0..1). */
  effectiveConfidence: number;
  /** Value after applying the correction (null when still unknown). */
  effectiveValue: number | null;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
const round3 = (v: number) => Math.round(v * 1000) / 1000;

/** Apply one reader correction to one observation (pure). */
export function applyCorrection(observation: Observation, correction?: Correction | null): CorrectedObservation {
  const base: CorrectedObservation = {
    ...observation,
    correction: correction ?? null,
    effectiveConfidence: observation.confidence,
    effectiveValue: observation.value,
  };
  if (!correction) return base;

  if (correction.action === "not_true") {
    // Keep the original, lower the trust; the contradiction stays exploreable.
    return { ...base, effectiveConfidence: round3(clamp01(observation.confidence * 0.25)) };
  }
  if (correction.action === "confirmed") {
    return {
      ...base,
      effectiveConfidence: round3(clamp01(observation.confidence + 0.15)),
      userVerified: true,
    };
  }
  // corrected
  const value =
    typeof correction.correctedValue === "number" && Number.isFinite(correction.correctedValue)
      ? round3(clamp01(correction.correctedValue))
      : observation.value;
  return { ...base, effectiveValue: value, userVerified: true };
}

/** Apply the latest correction per observation id. */
export function applyCorrections(
  observations: readonly Observation[],
  corrections: readonly Correction[],
): CorrectedObservation[] {
  const latest = new Map<string, Correction>();
  for (const c of corrections) {
    const prev = latest.get(c.observationId);
    if (!prev || String(c.createdAt ?? "") >= String(prev.createdAt ?? "")) {
      latest.set(c.observationId, c);
    }
  }
  return observations.map((o) => applyCorrection(o, latest.get(o.id) ?? null));
}

export interface CorrectionInput {
  observationId: string;
  action: CorrectionAction;
  correctedValue?: number | null;
  note?: string | null;
}

/** Persist one correction row (best-effort). */
export async function recordCorrection(
  client: unknown,
  userId: string,
  input: CorrectionInput,
): Promise<boolean> {
  if (!userId || !input.observationId || !input.action) return false;
  try {
    const db = client as {
      from(table: string): {
        insert(row: Record<string, unknown>): PromiseLike<{ error: { message?: string } | null }>;
      };
    };
    const res = await db.from("user_corrections").insert({
      user_id: userId,
      observation_id: input.observationId,
      action: input.action,
      corrected_value: input.correctedValue ?? null,
      note: input.note ?? null,
      created_at: new Date().toISOString(),
    });
    return !res?.error;
  } catch {
    return false;
  }
}
