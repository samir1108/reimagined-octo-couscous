/**
 * decision.ts — what the brain actually decides.
 *
 * Everything before this module *stores*: the Twin holds beliefs with evidence.
 * A store is not a brain. The brain's defining act is deciding what happens
 * next, and the decision that separates it from a recommender is **choosing to
 * do nothing**.
 *
 * A recommender must always recommend, because its metric is engagement. A
 * companion may say "rest today", or "I don't know you well enough yet" — and
 * both of those are legitimate outputs, not failures.
 *
 * The four properties this is built to guarantee:
 *
 *   1. It cites its evidence. Every decision names what it read.
 *   2. It reports its own coverage. When the Twin has too few observations it
 *      says so rather than guessing from one sitting.
 *   3. It preserves contradictions. "High energy, high fatigue" is held as a
 *      real state, not averaged into a single number.
 *   4. It can choose no intervention.
 */

import { MIN_EVIDENCE, type RelationshipHypothesis } from "./signals";
import {
  contradictions,
  informedConcepts,
  underInformed,
  type Estimate,
  type Twin,
} from "./twin";

/** The moment the brain is being asked about. */
export interface DecisionContext {
  /** Time of day the reader is in. */
  gate: "morning" | "midday" | "evening" | "night" | string;
  /** Self-reported energy right now, when they gave one. */
  energy: "low" | "medium" | "high" | null;
  /** Minutes offered. Absent means unknown, not unlimited. */
  minutes: number | null;
  /** What the reader asked for, when they did. */
  intent?: string | null;
  /** True when safety screening has already forced rest. */
  groundingOnly?: boolean;
}

/** What the brain concluded, and on what basis. */
export interface Decision {
  action: DecisionAction;
  /** One sentence the reader could be shown. */
  because: string;
  /** The evidence this rests on, as concept + reading. */
  evidence: EvidenceRef[];
  /** How much the Twin actually knows. 0–1. */
  coverage: number;
  /** Things the Twin believes that pull against each other. */
  conflicts: Conflict[];
  /** True when the honest answer was "not enough is known". */
  insufficient: boolean;
  /** What the brain is least certain about, among what it holds. */
  weakest: string | null;
}

export type DecisionAction =
  | "practice"
  | "reflect"
  | "rest"
  | "silence"
  | "ask"
  | "nothing";

export interface EvidenceRef {
  concept: string;
  reading: string;
  observations: number;
}

export interface Conflict {
  left: string;
  right: string;
  /** Signed: positive means the left reads higher. */
  gap: number;
  note: string;
}

/** How much the Twin knows overall, across the beliefs it holds. */
export function coverageOf(twin: Twin): number {
  const beliefs = Object.values(twin.beliefs);
  if (beliefs.length === 0) return 0;
  const mean = beliefs.reduce((sum, belief) => sum + belief.estimate.observations, 0) / beliefs.length;
  // 1.0 means enough to act on, not perfect knowledge. Doubling that is
  // unlikely to change any decision, so the scale compresses above it.
  return Math.min(1, mean / (MIN_EVIDENCE * 2));
}

function describe(estimate: Estimate, low: string, mid: string, high: string): string {
  if (estimate.mean < 0.35) return low;
  if (estimate.mean < 0.65) return mid;
  return high;
}

/**
 * Decide.
 *
 * The order of checks is deliberate: safety, then coverage, then conflict, then
 * energy, then the substantive reading. Coverage comes before the substantive
 * reading so an empty Twin never produces a confident practice.
 */
export function decide(twin: Twin, context: DecisionContext): Decision {
  const coverage = coverageOf(twin);
  const conflicts = conflictsOf(twin);
  /** The least-tended dimension the Twin actually knows. Null when it knows too little. */
  const weakest = weakestBelief(twin);
  const evidence: EvidenceRef[] = Object.entries(twin.beliefs).map(([concept, belief]) => ({
    concept,
    reading: describeConcept(concept, belief),
    observations: belief.estimate.observations,
  }));

  // Safety outranks everything, and it was settled before this was called.
  if (context.groundingOnly) {
    return {
      action: "rest",
      weakest,
      because: "Safety holds this sitting, so only rest is offered.",
      evidence, coverage, conflicts, insufficient: false,
    };
  }

  // A Twin with almost nothing in it must not make a confident call. Two
  // observations is not a reader; it is a coincidence.
  const informed = Object.values(twin.beliefs).filter((b) => b.estimate.observations >= MIN_EVIDENCE);
  if (informed.length === 0) {
    return {
      action: "ask",
      weakest,
      because:
        "Not enough has been observed yet. One ordinary sitting tells the model how to work with you.",
      evidence, coverage, conflicts, insufficient: true,
    };
  }

  // A contradiction is held, not resolved: the brain says so rather than
  // silently picking the one that makes a nicer recommendation.
  if (conflicts.length > 0) {
    const worst = conflicts[0];
    return {
      action: "ask",
      weakest,
      because:
        `Two readings disagree: ${worst.left} reads ${worst.gap > 0 ? "higher" : "lower"} than ${worst.right}. ` +
        `Which one fits today.`,
      evidence, coverage, conflicts, insufficient: false,
    };
  }

  // Energy is what the reader said, and it outranks what the model inferred —
  // the direct report is always the stronger evidence.
  if (context.energy === "low") {
    const restWanted = twin.beliefs.stress;
    if (restWanted && restWanted.estimate.mean > 0.65) {
      return {
        action: "rest",
      weakest,
        because: "Energy is low and stress reads high. That is a rest sitting, not a practice sitting.",
        evidence, coverage, conflicts, insufficient: false,
      };
    }
  }

// A body whose readings swing widely should be noticed, not worked. `spread` is
  // the term that carries this: it only falls when readings agree, so a body
  // that is merely low reads as low — a low body is what the practice branch
  // below exists for.
  const body = twin.beliefs.body_awareness;
  if (body && body.estimate.observations >= MIN_EVIDENCE && body.estimate.spread > 0.25) {
    return {
      action: "silence",
      weakest,
      because: "The body reads differently every time it is asked. Start by noticing it rather than working it.",
      evidence, coverage, conflicts, insufficient: false,
    };
  }

  // The weakest dimension is the one worth working, and only when the sitting
  // is long enough to do anything real with it.
  if (weakest && context.minutes !== null && context.minutes < 3) {
    return {
      action: "nothing",
      weakest,
      because: `Three minutes is too short to touch ${weakest}. A shorter sitting would keep it at the same depth.`,
      evidence, coverage, conflicts, insufficient: false,
    };
  }

  if (weakest) {
    return {
      action: "practice",
      weakest,
      because: `${weakest} has been the least tended lately, and the sitting is long enough to matter.`,
      evidence, coverage, conflicts, insufficient: false,
    };
  }

  return {
    action: "ask",
      weakest,
    because: "Nothing stands out enough to decide on. Tell the model more and it will know.",
    evidence, coverage, conflicts, insufficient: true,
  };
}

function describeConcept(concept: string, belief: Twin["beliefs"][string]): string {
  return describe(
    belief.estimate,
    `${concept} is low`,
    `${concept} is mid`,
    `${concept} is high`,
  );
}

/** The belief the reader has tended least, among those the Twin knows. */
export function weakestBelief(twin: Twin): string | null {
  let weakest: string | null = null;
  let lowest = Number.POSITIVE_INFINITY;
  for (const [concept, belief] of Object.entries(twin.beliefs)) {
    if (belief.estimate.observations < MIN_EVIDENCE) continue;
    if (belief.estimate.mean < lowest) {
      lowest = belief.estimate.mean;
      weakest = concept;
    }
  }
  return weakest;
}

/** Contradictions, described rather than collapsed. */
export function conflictsOf(twin: Twin): Conflict[] {
  return contradictions(twin).map((c) => ({
    left: c.a,
    right: c.b,
    gap: c.gap,
    note:
      Math.abs(c.gap) > 0.25
        ? "These two readings differ enough that the honest answer is to ask."
        : "",
  }));
}

/** The concepts the Twin is allowed to have an opinion on for this context. */
export function relevantConcepts(domain: string): string[] {
  return informedConcepts(domain);
}

/** The beliefs that carry too little evidence to act on. */
export function blindSpots(twin: Twin): string[] {
  return underInformed(twin);
}

/** Relationships held back until they clear the evidence floor. */
export function pendingRelationships(twin: Twin): RelationshipHypothesis[] {
  return twin.pending;
}