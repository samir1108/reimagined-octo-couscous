/**
 * healthIngest.ts — wearable samples become Twin evidence (HISE Phase 5).
 *
 * The health bridge already pulls HRV, resting heart rate and sleep from
 * HealthKit / Health Connect and posts them to `ingest-signal` for the bio
 * ledger. The Twin — the model that shapes sittings — never saw them. This
 * folds the same samples in as sensor evidence: the body's own numbers,
 * estimated provenance, discounted validity (devices disagree with each
 * other), at a small weight. A wearable reading is evidence about state
 * today, never a diagnosis.
 *
 * Normalisation anchors are deliberately conservative and documented per
 * metric below; they turn raw device units into the 0–1 evidence strength
 * the fold expects. They are proxies, tuned to typical consumer ranges.
 */

import { toIntelligenceSignals, type HumanSignal } from "./humanSignal";
import { ingestInput } from "./ingest";
import { updateTwin } from "./twin";
import { mutateTwin } from "./twinStore";
import { writeHumanSignals } from "./observationStore";

/** Mirrors healthBridge's sample shape. */
export interface HealthSampleLike {
  metric: "hrv_rmssd" | "rhr" | "sleep_score" | "spo2" | "stress" | "readiness";
  value: number;
  unit?: string;
  recorded_at?: string;
}

/** Sleep apps report 0–100 scores (occasionally 0–1). Normalise either way. */
export function normalizeSleepScore(value: number): number {
  const score = value > 1 ? value / 100 : value;
  return Math.max(0, Math.min(1, score));
}

/** HRV RMSSD anchors: ~20ms reads weak (0.2), ~60ms strong (0.8). */
export function normalizeHrv(valueMs: number): number {
  return Math.max(0, Math.min(1, 0.2 + ((valueMs - 20) / 40) * 0.6));
}

/** Resting heart rate inverts: ~45bpm reads strong (0.85), ~85bpm weak (0.15). */
export function normalizeRhr(valueBpm: number): number {
  return Math.max(0, Math.min(1, 0.85 - ((valueBpm - 45) / 40) * 0.7));
}

/**
 * Samples → universal sensor signals. Pure. Unknown metrics are dropped —
 * a wearable metric with no honest mapping must not move any belief.
 */
export function healthHumanSignals(
  samples: readonly HealthSampleLike[],
  userId: string,
  at = new Date().toISOString(),
): HumanSignal[] {
  const signals: HumanSignal[] = [];
  for (const sample of samples) {
    if (!Number.isFinite(sample.value)) continue;
    const base = {
      userId,
      source: "wearable",
      timestamp: sample.recorded_at ?? at,
      evidenceType: "sensor" as const,
      validity: 0.7,
    };
    switch (sample.metric) {
      case "sleep_score":
        signals.push({
          ...base,
          signalType: "sleep_score",
          dimension: "energy",
          confidence: normalizeSleepScore(sample.value),
          evidence: [`sleep score ${sample.value}`],
        });
        break;
      case "hrv_rmssd":
        signals.push({
          ...base,
          signalType: "hrv",
          dimension: "energy",
          confidence: normalizeHrv(sample.value),
          evidence: [`hrv ${sample.value}ms`],
        });
        break;
      case "rhr":
        signals.push({
          ...base,
          signalType: "resting_heart_rate",
          dimension: "body",
          confidence: normalizeRhr(sample.value),
          evidence: [`resting hr ${sample.value}bpm`],
        });
        break;
      default:
        break;
    }
  }
  return signals;
}

/**
 * Persist a health fold. Best-effort, mirroring the energy tap: a sync must
 * never fail because the snapshot write did.
 */
export async function ingestHealthSamples(
  client: unknown,
  userId: string,
  samples: readonly HealthSampleLike[],
  at = new Date().toISOString(),
): Promise<void> {
  if (!userId || samples.length === 0) return;
  try {
    const humans = healthHumanSignals(samples, userId, at);
    if (humans.length === 0) return;
    const { understood } = ingestInput({
      modality: "physiological",
      source: "wearable",
      occurredAt: at,
      summary: "wearable samples",
      signals: toIntelligenceSignals(humans),
    });
    if (!understood) return;
    await mutateTwin(client, userId, (twin) => {
      const { twin: next, moved } = updateTwin(twin, understood, 0.15, at);
      return { next, changed: moved.length > 0 };
    });
    await writeHumanSignals(client, humans);
  } catch {
    /* best-effort: the bio ledger already has the samples */
  }
}
