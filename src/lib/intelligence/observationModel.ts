/**
 * observationModel.ts — witness capability as ten separate readings.
 *
 * The witness was one 0–1 number, which meant a reader could score highly for a
 * strong meditation practice while never noticing anything outside it. The ten
 * capabilities below split it, because they are separate skills:
 *
 *   - thought recognition, emotion recognition, body recognition  — noticing
 *   - attention stability, meta-awareness                            — holding
 *   - non-reactivity, decentering                                   — not gripping
 *   - continuity, self-inquiry, integration                         — carrying it out
 *
 * The split matters most at the last three, because those are the ones that
 * show whether the practice is changing anything off the cushion.
 *
 * Two rules carry through from the Twin. Each reading records its own evidence
 * count, and a capability with too few observations reports as unknown rather
 * than as zero — "not yet seen" and "lacking" are different claims.
 */

import { MIN_EVIDENCE } from "./signals";

export const OBSERVATION_CAPABILITIES = [
  "thought_recognition",
  "emotion_recognition",
  "body_recognition",
  "attention_stability",
  "non_reactivity",
  "decentering",
  "meta_awareness",
  "continuity",
  "self_inquiry",
  "integration",
] as const;

export type ObservationCapability = (typeof OBSERVATION_CAPABILITIES)[number];

/** Which of the ten a sitting can speak to, from what the reader actually did. */
export interface ObservationSignal {
  capability: ObservationCapability;
  /** 0–1, what the sitting suggests about this capability. */
  value: number;
  /** How strongly this sitting speaks to it: a tap is worth less than a page. */
  weight: number;
  observedAt: string;
  /** What the sitting was, so the reading can be traced back. */
  source: string;
}

export interface CapabilityReading {
  capability: ObservationCapability;
  /** 0–1. Null when there is not yet enough evidence to say. */
  level: number | null;
  observations: number;
  /** Whether this capability is known or merely unseen. */
  known: boolean;
  /**
   * The weakest recent agreement between consecutive readings, 0–1. A minimum,
   * not a mean: one sitting that reads 0.9 the day after reading 0.1 means the
   * capability is not being measured consistently, however good the average is.
   * Averaging was smoothing away exactly the signal that matters.
   */
  consistency: number;
  /** The previous signal's value, so the next one can be compared against it. */
  previousValue: number | null;
  lastUpdated: string;
}

export interface ObservationState {
  capabilities: Record<ObservationCapability, CapabilityReading>;
  observations: number;
  /** The mean of the capabilities that are actually known. */
  overall: number | null;
  lastUpdated: string;
}

export const EMPTY_OBSERVATION: ObservationState = {
  capabilities: Object.fromEntries(
    OBSERVATION_CAPABILITIES.map((capability) => [
      capability,
      { capability, level: null, observations: 0, known: false, consistency: 0, previousValue: null, lastUpdated: "" },
    ]),
  ) as Record<ObservationCapability, CapabilityReading>,
  observations: 0,
  overall: null,
  lastUpdated: "",
};

/**
 * Fold one signal into a reading.
 *
 * Weight matters both ways: a strongly-weighted signal moves the level further,
 * and consistency is measured against the *previous signal*, not against the
 * blended level. A sitting that swings 0.1 → 0.9 → 0.2 has a steady average and
 * wildly inconsistent sittings, and comparing against the average was reading
 * that as consistency — which is how a capability that is visibly unstable
 * ends up looking trustworthy.
 */
function blendLevel(prior: CapabilityReading, signal: ObservationSignal): CapabilityReading {
  const weight = Math.max(0, Math.min(1, signal.weight));
  const priorLevel = prior.level ?? signal.value;
  const observations = prior.observations + 1;

  // The level moves toward this signal, further when the signal speaks strongly.
  const move = weight * 0.5;
  const level = priorLevel + (signal.value - priorLevel) * move;

  // Agreement with the sitting before this one: the raw minimum of the recent
  // agreements. A maximum would read as "best recent agreement", a mean would
  // smooth it, and either lets a capability that swings twice a week read as
  // stable. The minimum is the reading that says one bad sitting matters.
  const reference = prior.previousValue ?? priorLevel;
  const agreement = 1 - Math.min(1, Math.abs(signal.value - reference));
  // The first observation has nothing to agree with, so it starts neutral
  // rather than bad: 0.5 means "neither settled nor swinging".
  const consistency = prior.observations === 0 ? Math.max(agreement, 0.5) : Math.min(prior.consistency, agreement);

  return {
    ...prior,
    level,
    observations,
    known: observations >= MIN_EVIDENCE,
    consistency,
    previousValue: signal.value,
    lastUpdated: signal.observedAt,
  };
}

/** Fold one sitting's signals in. */
export function observeObservation(
  state: ObservationState,
  signals: ObservationSignal[],
): ObservationState {
  const capabilities = { ...state.capabilities };
  for (const signal of signals) {
    const prior = capabilities[signal.capability];
    if (prior) capabilities[signal.capability] = blendLevel(prior, signal);
  }
  const known = OBSERVATION_CAPABILITIES.filter((c) => capabilities[c].known && capabilities[c].level !== null);
  const overall =
    known.length === 0
      ? null
      : Math.round((known.reduce((sum, c) => sum + (capabilities[c].level ?? 0), 0) / known.length) * 100) / 100;
  return {
    capabilities,
    observations: state.observations + 1,
    overall,
    lastUpdated: signals[0]?.observedAt ?? state.lastUpdated,
  };
}

/**
 * The capability the reader is shortest on, among the ones known. Null when the
 * model has seen too little to say — which is the honest answer, not a zero.
 */
export function weakestCapability(state: ObservationState): ObservationCapability | null {
  let weakest: ObservationCapability | null = null;
  let lowest = Number.POSITIVE_INFINITY;
  for (const capability of OBSERVATION_CAPABILITIES) {
    const reading = state.capabilities[capability];
    if (!reading.known || reading.level === null) continue;
    if (reading.level < lowest) {
      lowest = reading.level;
      weakest = capability;
    }
  }
  return weakest;
}

/** A capability that has swung between sittings is not yet a real reading. */
export function unstableCapabilities(state: ObservationState, floor = 0.35): ObservationCapability[] {
  return OBSERVATION_CAPABILITIES.filter(
    (capability) => state.capabilities[capability].known && state.capabilities[capability].consistency < floor,
  );
}

/** Capabilities not yet seen at all, which is not the same as being weak. */
export function unseenCapabilities(state: ObservationState): ObservationCapability[] {
  return OBSERVATION_CAPABILITIES.filter((capability) => !state.capabilities[capability].known);
}

/**
 * The capabilities that carry practice off the cushion, and their mean. These
 * are the ones that matter most and are reported separately, because a reader
 * can read beautifully in a sitting and change nothing afterwards.
 */
export function carriedCapabilities(state: ObservationState): {
  mean: number | null;
  known: ObservationCapability[];
} {
  const carried: ObservationCapability[] = ["continuity", "self_inquiry", "integration"];
  const known = carried.filter((capability) => state.capabilities[capability].known);
  const mean =
    known.length === 0
      ? null
      : Math.round(
          (known.reduce((sum, c) => sum + (state.capabilities[c].level ?? 0), 0) / known.length) * 100,
        ) / 100;
  return { mean, known };
}

/** A one-line reading a surface would show. */
export function observationSummary(state: ObservationState): string | null {
  if (state.observations === 0) return null;
  const unseen = unseenCapabilities(state);
  if (unseen.length === OBSERVATION_CAPABILITIES.length) {
    return "Not enough has been observed to describe your practice yet.";
  }
  const carried = carriedCapabilities(state);
  if (carried.mean !== null && carried.mean < 0.35) {
    return "Practice is present on the cushion and thinner off it.";
  }
  const weakest = weakestCapability(state);
  if (weakest) return `Steady overall. ${weakest.replace(/_/g, " ")} is the least developed.`;
  return "Even across the capabilities observed so far.";
}