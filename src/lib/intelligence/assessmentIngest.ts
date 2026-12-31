/**
 * assessmentIngest.ts — a completed assessment becomes Twin evidence.
 *
 * Assessments are structured self-report: the reader answered deliberately,
 * and the scores are the app's own baseline for them. Until now those scores
 * lived in profile/DNA rows the Twin never read — the model shaping sittings
 * started from zero even after a full onboarding assessment.
 *
 * Each band becomes one universal HumanSignal (evidenceType "assessment" →
 * reported provenance, full source validity). Band keys map onto pipeline
 * domains explicitly; an unmapped band is dropped by the adapter rather than
 * guessed into a domain.
 */

import { toIntelligenceSignals, type HumanSignal } from "./humanSignal";
import { ingestInput } from "./ingest";
import { updateTwin } from "./twin";
import { mutateTwin } from "./twinStore";
import { writeHumanSignals } from "./observationStore";

/** Elder-assessment band → intelligence domain. The reviewable mapping. */
export const ELDER_BAND_DOMAIN = {
  thought: "thought",
  emotion: "emotion",
  body: "body",
  awareness: "awareness",
  action: "behaviour",
  connection: "relationship",
} as const;

/**
 * Bands to universal signals. Bands are recorded on the 0–10 V-Level scale;
 * confidence is the band normalised to 0–1. Non-numeric bands are skipped.
 * Pure.
 */
export function elderBandSignals(
  bands: Partial<Record<string, unknown>> | null | undefined,
  userId: string,
  at = new Date().toISOString(),
): HumanSignal[] {
  if (!bands || typeof bands !== "object") return [];
  const signals: HumanSignal[] = [];
  for (const [band, domain] of Object.entries(ELDER_BAND_DOMAIN)) {
    const value = bands[band];
    if (typeof value !== "number" || !Number.isFinite(value)) continue;
    signals.push({
      userId,
      source: "assessment",
      timestamp: at,
      signalType: `elder:${band}`,
      dimension: domain,
      confidence: Math.max(0, Math.min(1, value / 10)),
      evidenceType: "assessment",
      validity: 1,
      evidence: [`elder assessment ${band} band`],
    });
  }
  return signals;
}

/**
 * Persist an assessment fold. Best-effort: onboarding completion must never
 * fail because the snapshot write did, and an empty band set writes nothing.
 */
export async function ingestAssessmentReading(
  client: unknown,
  userId: string,
  bands: Partial<Record<string, unknown>> | null | undefined,
  at = new Date().toISOString(),
): Promise<void> {
  if (!userId) return;
  try {
    const humans = elderBandSignals(bands, userId, at);
    if (humans.length === 0) return;
    const { understood } = ingestInput({
      modality: "assessment",
      source: "assessment",
      occurredAt: at,
      summary: "elder assessment",
      signals: toIntelligenceSignals(humans),
    });
    if (!understood) return;
    await mutateTwin(client, userId, (twin) => {
      const { twin: next, moved } = updateTwin(twin, understood, 0.35, at);
      return { next, changed: moved.length > 0 };
    });
    await writeHumanSignals(client, humans);
  } catch {
    /* best-effort: the assessment is saved; the model learns at the next one */
  }
}
