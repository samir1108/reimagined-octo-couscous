/**
 * brainContext.ts — assemble the brain's reading for the session engine.
 *
 * The decider (`decideSession`) was blind: it chose a sitting from gate, energy
 * and language, never from what the Twin had learned. This loads the Twin, asks
 * the decision layer what it concludes, and reduces it to the small `BrainHint`
 * the decider can use.
 *
 * It returns null when the Twin knows too little to say anything, so a new
 * reader's sitting is decided exactly as it was before — the brain never
 * overrides the decider on the strength of two observations.
 */

import { decide } from "./decision";
import { updateTwin } from "./twin";
import { loadTwin, mutateTwin } from "./twinStore";
import { writeHumanSignals } from "./observationStore";
import { ingestInput } from "./ingest";
import { toIntelligenceSignals, type HumanSignal } from "./humanSignal";
import { loadPracticeState } from "./practiceStore";
import { duePracticeReviews, masteryOf, readinessFor, retrievabilityOf, strongestPractice } from "./practice";
import { developmentProfile } from "./developmentProfile";
import type { BrainHint } from "./brainHint";

export interface BrainContextInput {
  gate: string;
  energy: "low" | "medium" | "high" | string | null;
  minutes: number | null;
}

/** Twin concept → framework tag, so a weak concept can steer the arc. */
const CONCEPT_DOMAIN: Record<string, string> = {
  body_awareness: "body",
  emotion: "emotion",
  thought: "thought",
  awareness: "awareness",
  spirit: "awareness",
  energy: "breath",
  stress: "body",
  practice_level: "practice",
  behaviour: "behaviour",
  habits: "behaviour",
  avoidance: "behaviour",
  relationship: "relational",
  purpose: "purpose",
  integration: "integration",
};

export function conceptToDomain(concept: string | null): string | null {
  if (!concept) return null;
  return CONCEPT_DOMAIN[concept] ?? null;
}

/**
 * Fold the reader's energy tap into the Twin as a reported observation.
 *
 * The energy button is a genuine self-report and was thrown away after shaping
 * one sitting. Folding it in means the twin learns from how every sitting
 * *opens*, not only from how it closes. Best-effort: never fails a start.
 */
export async function ingestEnergyReport(
  client: unknown,
  userId: string,
  energy: "low" | "medium" | "high" | string | null | undefined,
  at = new Date().toISOString(),
): Promise<void> {
  if (!userId || !energy) return;
  try {
    const value = energy === "low" ? 0.25 : energy === "high" ? 0.7 : 0.55;
    // Universal envelope: a tap is a self-report at full source validity, so
    // effective confidence is the tap value itself (unchanged behaviour).
    const human: HumanSignal = {
      userId,
      source: "energy_tap",
      timestamp: at,
      signalType: "energy",
      dimension: "energy",
      confidence: value,
      evidenceType: "self_report",
      validity: 1,
      evidence: [],
    };
    const { understood } = ingestInput({
      modality: "assessment",
      source: "self_report",
      occurredAt: at,
      summary: `energy ${energy}`,
      signals: toIntelligenceSignals([human]),
    });
    if (!understood) return;
    await mutateTwin(client, userId, (twin) => {
      const { twin: next, moved } = updateTwin(twin, understood, 0.25, at);
      return { next, changed: moved.length > 0 };
    });
    await writeHumanSignals(client, [human]);
  } catch {
    /* best-effort: a start must never fail on a snapshot write */
  }
}

/** Read the reader's Twin and reduce it to a hint the decider can use. */
export async function loadBrainHint(
  client: unknown,
  userId: string,
  context: BrainContextInput,
): Promise<BrainHint | null> {
  if (!userId) return null;
  try {
    const twin = await loadTwin(client, userId);
    if (Object.keys(twin.beliefs).length === 0) return null;

    const decision = decide(twin, {
      gate: context.gate,
      energy: (context.energy as "low" | "medium" | "high" | null) ?? null,
      minutes: context.minutes,
    });

    // Practice mastery, when there is an established practice to speak of:
    // the reader's most-developed practice and whether it suits this moment.
    const practiceState = loadPracticeState(userId);
    const strongest = strongestPractice(practiceState);
    const practice = strongest
      ? {
          practiceId: strongest,
          level: masteryOf(practiceState, strongest).level,
          readiness: readinessFor(practiceState, strongest, {
            energy:
              context.energy === "low" || context.energy === "high" ? context.energy : "medium",
            minutes: context.minutes ?? 8,
          }),
        }
      : null;
    const dueId = duePracticeReviews(practiceState, Date.now(), 1)[0] ?? null;
    const duePractice = dueId
      ? {
          practiceId: dueId,
          retrievability: retrievabilityOf(practiceState, dueId) ?? 0,
        }
      : null;

    // The Living Human Model's headline coordinates, from the same Twin.
    const profile = developmentProfile(twin);
    const development = {
      band: profile.band?.band ?? null,
      observationLevel: profile.observationLevel?.level ?? null,
      selfInquiryLevel: profile.selfInquiryLevel?.level ?? null,
      confidence: profile.confidence,
    };

    return {
      action: decision.action,
      weakest: decision.weakest,
      weakestDomain: conceptToDomain(decision.weakest),
      coverage: decision.coverage,
      contradictions: decision.conflicts.length,
      reason: decision.because,
      practice,
      duePractice,
      development,
    };
  } catch {
    return null;
  }
}