/**
 * UNIFIED SESSION BRAIN — the single chain.
 *
 * Before this file the app had four planners that never spoke to each other:
 *   gate (dailyGates) → need (needEngine) → dose (prescription) → steps (stepComposer)
 *
 * Each surface (Home, Practice, Guide) picked its own slice, so the same sitting
 * could be justified three different ways. This module is the ONE entry point
 * that runs the four engines in order and returns a single, explainable plan:
 *
 *   gate    — what time of day it is
 *   need    — the next honest step (deterministic, never the LLM)
 *   dose    — how much and whether it is safe today
 *   steps   — the ordered blueprint trimmed to the dose
 *
 * It also stamps a deterministic `seed` + `fingerprint` so the same inputs give
 * the same sitting (reproducible) and a changed input gives a new one (never
 * the same session twice on the same signals).
 *
 * Pure chain: `unifySession` is synchronous and side-effect free.
 * `unifiedSessionForUser` is the thin async reader around it.
 */

import { getCurrentGate } from "@/lib/consciousness/dailyGates";
import {
  detectNeed,
  readNeedSignals,
  type ConceptId,
  type NeedDecision,
  type NeedSignals,
} from "@/lib/needEngine";
import {
  prescribe,
  type Prescription,
  type PrescriptionNeed,
  type SuitabilityInput,
} from "@/lib/prescription";
import {
  composeSessionSteps,
  type ComposedSession,
} from "@/lib/session/stepComposer";
import type { GateId } from "@/lib/session/types";

/**
 * Bump when the chain's ordering, weights or blueprint mapping change.
 * Stored next to a session so an old plan can be reproduced exactly.
 */
export const UNIFIED_BRAIN_VERSION = "2026.11.1";

export type BrainEnergy = "low" | "medium" | "high";

export interface UnifySessionInput {
  /** Hour 0-23 in user local time. */
  hour: number;
  /** Signals already read from the DB (see readNeedSignals). */
  signals: NeedSignals;
  /** Optional safety/capability overrides. */
  suitability?: SuitabilityInput;
  /** Optional explicit concept request — wins only if prerequisites pass. */
  requested?: ConceptId[];
  /** Optional per-call time budget; defaults to signals.timeBudgetMin. */
  timeBudgetMin?: number;
  /** Sessions completed for this concept so far (for arc numbering). */
  completedSessions?: number;
  sessionNumber?: number;
  /**
   * Per-sitting entropy (e.g. `2026-11-29|12`) that rotates blueprint choice.
   * Omit for a fully reproducible plan; provide it in the live chain so the
   * same signals at the same gate do not replay the identical sitting.
   */
  variationSeed?: string;
}

export interface UnifiedSession {
  /** Brain version that produced this plan — for replay. */
  version: string;
  gate: GateId;
  energy: BrainEnergy;
  timeBudgetMin: number;
  /** The 6th axis: what the next honest step is, and why. */
  need: NeedDecision;
  /** Safety + dose + arc. */
  prescription: Prescription;
  /** Ordered steps from the blueprint, trimmed to the dose. */
  steps: ComposedSession;
  /** Deterministic inputs that produced this sitting. */
  seed: string;
  /** Short hash of the seed — store this to detect duplicates. */
  fingerprint: string;
  /** Human-readable, user-safe reason this sitting exists. */
  why: string;
}

/** Gate from the hour, matching the rest of the app. */
export function deriveGate(hour: number): GateId {
  return getCurrentGate(hour);
}

/**
 * Energy from the hour, consistent with sutra/orchestrator.deriveState.
 * Kept in one place so every surface agrees.
 */
export function deriveEnergy(hour: number): BrainEnergy {
  if (hour < 7 || hour >= 22) return "low";
  if (hour < 11 || hour >= 18) return "medium";
  return "high";
}

/** Map a NeedDecision onto the prescription engine's need shape. */
function toPrescriptionNeed(need: NeedDecision): PrescriptionNeed {
  return {
    concept: need.concept,
    label: need.label,
    intent: need.intent,
    familiarity: need.familiarity,
    why: need.why,
    evidence: need.evidence,
    ladder: need.ladder,
    entryLevel: need.entryLevel,
  };
}

/**
 * Choose the blueprint that matches the need + gate + energy + budget.
 *
 * The concept decides the family; the intent decides depth; safety overrides
 * everything (a rest verdict must never land on an inquiry blueprint).
 */
function pickBlueprintId(
  need: NeedDecision,
  prescription: Prescription,
  gate: GateId,
  energy: BrainEnergy,
  timeBudgetMin: number,
): string | undefined {
  const verdict = prescription.suitability.verdict;

  // Safety first: never send a rest/hold/refer verdict into deep inquiry.
  if (verdict === "rest_only" || verdict === "hold" || verdict === "refer") {
    return gate === "night" ? "night_release" : "breath_regulation";
  }

  // Orienting / first contact stays gentle and short.
  if (need.intent === "orient" || need.intent === "first_contact") {
    return timeBudgetMin >= 8 ? "open_awareness" : "breath_regulation";
  }

  // Concept family.
  switch (need.concept) {
    case "self_inquiry":
    case "neti_neti":
      return "self_inquiry_deep";
    case "witness":
    case "observation":
      return gate === "evening" ? "evening_integration" : "open_awareness";
    case "breath":
      return "breath_regulation";
    case "body":
      return "breath_regulation";
    default:
      break;
  }

  // Fall through to gate/energy defaults.
  if (gate === "morning") return energy === "high" ? "morning_deep" : "morning_quick";
  if (gate === "evening") return "evening_integration";
  if (gate === "night") return "night_release";
  return "midday_inquiry";
}

/** FNV-1a 32-bit — a stable, dependency-free short hash of the seed. */
export function fingerprintOf(seed: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/**
 * Build the deterministic seed. Every input that can change the sitting is in
 * here, so the same inputs reproduce the same plan and a changed input moves
 * the fingerprint (the non-repeat invariant).
 */
function buildSeed(
  need: NeedDecision,
  prescription: Prescription,
  gate: GateId,
  energy: BrainEnergy,
  timeBudgetMin: number,
  sessionNumber?: number,
  variationSeed?: string,
): string {
  return [
    UNIFIED_BRAIN_VERSION,
    need.concept,
    need.intent,
    gate,
    energy,
    String(timeBudgetMin),
    prescription.dose.depth,
    prescription.dose.intensity,
    String(prescription.suitability.verdict),
    String(Math.round(need.familiarity * 100)),
    String(sessionNumber ?? 0),
    variationSeed ?? "",
  ].join("|");
}

/**
 * THE CHAIN — pure. gate → need → dose → steps, plus seed/fingerprint.
 *
 * This is the single function a UI surface should read from when it needs
 * "what should this user do next, and why".
 */
export function unifySession(input: UnifySessionInput): UnifiedSession {
  const gate = deriveGate(input.hour);
  const energy = deriveEnergy(input.hour);
  const timeBudgetMin = Math.max(
    3,
    Math.round(input.timeBudgetMin ?? input.signals.timeBudgetMin ?? 10),
  );

  const need = detectNeed(
    { ...input.signals, energy, timeBudgetMin },
    { requested: input.requested },
  );

  const prescription = prescribe({
    need: toPrescriptionNeed(need),
    suitability: input.suitability,
    capabilityLevel: input.signals.capabilityLevels?.[need.concept],
    energy,
    timeBudgetMin,
    sessionNumber: input.sessionNumber,
    completedSessions:
      input.completedSessions ?? input.signals.concepts?.[need.concept]?.exposureCount ?? 0,
  });

  const blueprintId = pickBlueprintId(need, prescription, gate, energy, timeBudgetMin);

  const steps = composeSessionSteps({
    gate,
    energy,
    timeBudgetMin,
    blueprintId,
    variantSeed: input.variationSeed ?? input.sessionNumber,
  });

  const seed = buildSeed(
    need,
    prescription,
    gate,
    energy,
    timeBudgetMin,
    input.sessionNumber,
    input.variationSeed,
  );
  const fingerprint = fingerprintOf(seed);

  return {
    version: UNIFIED_BRAIN_VERSION,
    gate,
    energy,
    timeBudgetMin,
    need,
    prescription,
    steps,
    seed,
    fingerprint,
    why: prescription.why || need.why,
  };
}

/** True when a new sitting repeats the previous one's fingerprint. */
export function isRepeatOf(previous: string | null | undefined, next: UnifiedSession): boolean {
  return !!previous && previous === next.fingerprint;
}

export interface UnifiedSessionOptions {
  hour?: number;
  timeBudgetMin?: number;
  suitability?: SuitabilityInput;
  requested?: ConceptId[];
  completedSessions?: number;
  sessionNumber?: number;
  variationSeed?: string;
}

/**
 * Async wrapper — reads the user's signals, then runs the pure chain.
 * Missing tables mean "no evidence yet", never a broken sitting.
 */
export async function unifiedSessionForUser(
  userId: string | null | undefined,
  opts: UnifiedSessionOptions = {},
): Promise<UnifiedSession> {
  const now = new Date();
  const hour = opts.hour ?? now.getHours();
  const signals = await readNeedSignals(userId, {
    energy: deriveEnergy(hour),
    timeBudgetMin: opts.timeBudgetMin,
  });

  return unifySession({
    hour,
    signals,
    suitability: opts.suitability,
    requested: opts.requested,
    timeBudgetMin: opts.timeBudgetMin,
    completedSessions: opts.completedSessions,
    sessionNumber: opts.sessionNumber,
    // Date + 3-hour gate block: a new sitting on a new day is a new plan, while
    // a replay of the same sitting still reproduces the same fingerprint.
    variationSeed:
      opts.variationSeed ??
      `${now.toISOString().slice(0, 10)}|${Math.floor(hour / 3)}`,
  });
}
