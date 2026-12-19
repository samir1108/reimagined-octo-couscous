/**
 * twin.ts — the Personal Twin.
 *
 * The Twin is the single object every surface reads and writes. Its defining
 * rule: **it stores evidence, never conclusions alone.** A belief without
 * evidence is not a belief, it is a rumour — so every estimate carries the
 * observations behind it, and every evidence record can be replayed.
 *
 * The second rule is the one that stops the engine from over-reaching: an
 * input may update only the constructs it is evidence for. A journal line
 * about fatigue must not move the V-Level, the chakra mapping and the
 * witness score on its way through.
 */

import {
  MIN_EVIDENCE,
  type RelationshipHypothesis,
  type Signal,
  type UnderstoodInput,
} from "./signals";

export const TWIN_VERSION = "twin.v1";

/** How confident the Twin is in an estimate, and how it got there. */
export interface Estimate {
  mean: number;
  /** Standard deviation. Together with mean this is the honest claim. */
  sd: number;
  /**
   * How much the readings actually disagree with the running mean. This is the
   * number that separates "a stable low reading" from "a reading that swings",
   * which `sd` alone cannot do: `sd` shrinks on a fixed schedule no matter how
   * far each new observation was from the last, so it converges to the same
   * value for a steady reader and an inconsistent one. Measured, so the
   * decision layer can tell the two apart.
   */
  spread: number;
  observations: number;
  lastUpdated: string;
  /** Evidence refs supporting it. */
  evidenceIds: string[];
}

export interface TwinBelief {
  concept: string;
  estimate: Estimate;
  /** Alternatives still considered plausible, so nothing is over-committed. */
  alternatives?: Array<{ label: string; weight: number }>;
  /** The model version that produced it, so a result can be traced to code. */
  modelVersion: string;
}

export interface EvidenceRecord {
  id: string;
  /** The envelope this came from. */
  inputId: string;
  concept: string;
  /** Every concept this observation moved — multi-concept signals move several. */
  concepts?: string[];
  /** The observed 0–1 value folded into the belief, kept so replay is exact. */
  observedValue?: number;
  observedAt: string;
  provenance: "reported" | "inferred" | "estimated";
  /** The sentence/event, verbatim where possible. */
  detail: string[];
  /** How strongly this evidence supports the belief, 0–1. */
  weight: number;
}

export interface Twin {
  id: string;
  version: typeof TWIN_VERSION;
  updatedAt: string;
  beliefs: Record<string, TwinBelief>;
  evidence: EvidenceRecord[];
  /** Relationships held back until they clear MIN_EVIDENCE. */
  pending: RelationshipHypothesis[];
}

export function emptyTwin(id: string): Twin {
  return {
    id,
    version: TWIN_VERSION,
    updatedAt: new Date().toISOString(),
    beliefs: {},
    evidence: [],
    pending: [],
  };
}

/**
 * The measurement matrix: which domains can inform which concepts. An input
 * about energy can move energy and stress; it cannot move the language model's
 * view of someone's karma. Anything not listed here is untouchable by that
 * domain, which is the whole point.
 */
export const MEASUREMENT_MATRIX: Record<string, string[]> = {
  energy: ["energy"],
  body: ["body_awareness", "stress"],
  emotion: ["emotion", "stress"],
  thought: ["thought", "awareness"],
  awareness: ["awareness", "thought"],
  attention: ["attention", "awareness"],
  behaviour: ["behaviour", "habits", "avoidance"],
  relationship: ["relationship", "integration"],
  purpose: ["purpose", "motivation", "integration"],
  knowledge: ["knowledge"],
  practice: ["practice_level", "practice_response", "witness"],
};

/** Concepts a signal's domain is allowed to touch. */
export function informedConcepts(domain: string): string[] {
  return MEASUREMENT_MATRIX[domain] ?? [];
}

/**
 * A belief moves by a weighted average of the prior and the evidence — never
 * by the evidence's value in full. That keeps one bad journal from rewriting a
 * trait, and makes a long series move the estimate slowly and steadily.
 */
/**
 * Fold one reading into an estimate.
 *
 * Two terms, and they must not be confused:
 *   `sd` — how far the estimate might still be from the truth. Shrinks as
 *   evidence accumulates, on its own schedule.
 *   `spread` — how far the readings disagree with each other. Shrinks only when
 *   the reader is actually consistent. This is the term that lets the decision
 *   layer tell a stable low reading from a swinging one.
 *
 * The first version of this conflated them, shrinking `sd` as though a steady
 * reader and an inconsistent one were the same evidence. Measured: after six
 * readings, "0.05 every time", "0.1/0.9 alternating" and "0.2 drifting to 0.8"
 * all produced sd = 0.150. That is not a measurement, it is a schedule.
 */
/**
 * Evidence ageing (Phase 2): a belief resting untouched for weeks counts for
 * less than fresh evidence, because a person changes. Retention is
 * exp(-rate × days) — at the default rate evidence halves in ~35 days. The
 * mean direction is preserved; only its weight and certainty age. A zero gap
 * (same-timestamp folds — tests, replays, bursts) is exactly the old blend.
 */
export const DEFAULT_DECAY_RATE = 0.02;

function blend(
  prior: Estimate | undefined,
  weight: number,
  value: number,
  observedAt: string,
  decayRate: number = DEFAULT_DECAY_RATE,
): Estimate {
  if (!prior) {
    return {
      mean: value,
      sd: Math.max(0.1, 1 - weight),
      spread: 0,
      observations: 1,
      lastUpdated: observedAt,
      evidenceIds: [],
    };
  }

  const gapMs = Date.parse(observedAt) - Date.parse(prior.lastUpdated);
  const gapDays = Number.isFinite(gapMs) ? Math.max(0, gapMs / 86_400_000) : 0;
  const retention = gapDays > 0 ? Math.exp(-decayRate * gapDays) : 1;
  const agedObservations = prior.observations * retention;
  // Uncertainty grows back as evidence ages — capped at 1, the same ceiling a
  // first reading starts from. (A tighter cap would fire on microsecond gaps
  // and distort same-session folds.)
  const agedSd = retention < 1 ? Math.min(1, prior.sd / Math.sqrt(retention)) : prior.sd;

  const n = agedObservations + 1;
  const denominator = agedObservations + weight;
  const mean = (prior.mean * agedObservations + value * weight) / denominator;

  // How far this reading was from what the estimate said before.
  const disagreement = Math.abs(value - prior.mean);

  // Shrink toward the floor, never below it.
  const FLOOR = 0.05;
  const decay = Math.sqrt(1 / (1 + agedObservations * weight));
  const sd = Math.max(FLOOR, agedSd * decay);

  // Spread does not shrink on a schedule. It only falls when the new reading
  // agrees with the old mean, so an inconsistent reader keeps a high spread and
  // a consistent one falls toward zero.
  const spreadDecay = Math.sqrt(1 / (1 + agedObservations * weight));
  const spread = Math.max(0, prior.spread * spreadDecay + disagreement - FLOOR);

  return { mean, sd, spread, observations: n, lastUpdated: observedAt, evidenceIds: [...prior.evidenceIds] };
}

export interface TwinUpdate {
  twin: Twin;
  /** Concepts this input actually moved, and by how much. */
  moved: Array<{ concept: string; from: number | null; to: number; weight: number }>;
  /** Concepts the input was evidence for but which lacked a usable signal. */
  skipped: string[];
}

/**
 * Fold one understood input into the Twin. Pure: it returns a new Twin, so the
 * same input folded twice can be compared in a test.
 */
/**
 * Fold one understood input into the Twin.
 *
 * `at` is the clock, injected. Reading the wall clock here meant folding the
 * same input twice a millisecond apart produced two different Twins, so the
 * function was not actually pure — which matters, because the whole claim of
 * this module is that it stores evidence rather than conclusions, and a
 * non-deterministic update is not evidence.
 */
export function updateTwin(
  twin: Twin,
  input: UnderstoodInput,
  weight = 0.2,
  at: string = new Date().toISOString(),
): TwinUpdate {
  const moved: TwinUpdate["moved"] = [];
  const skipped: TwinUpdate["skipped"] = [];
  const evidence: EvidenceRecord[] = [];

  const beliefs: Record<string, TwinBelief> = { ...twin.beliefs };

  for (const signal of input.signals) {
    const allowed = informedConcepts(signal.domain);
    if (allowed.length === 0) {
      skipped.push(`${signal.domain}:${signal.construct}`);
      continue;
    }

    // A signal is only worth a trait-sized move when it carries evidence.
    // Reported language with a quote is strong; an unsupported inference is not.
    const evidenceStrength = Math.min(1, signal.evidence.length / MIN_EVIDENCE);
    const signalWeight = signal.provenance === "reported"
      ? weight * (0.5 + evidenceStrength)
      : signal.provenance === "inferred"
        ? weight * 0.4
        : weight;

    const observedAt = signal.observedAt;
    const evidenceId = `ev_${input.id}_${signal.id}`;
    evidence.push({
      id: evidenceId,
      inputId: input.id,
      concept: allowed[0],
      concepts: [...allowed],
      observedValue: signal.confidence,
      observedAt,
      provenance: signal.provenance,
      detail: signal.evidence,
      weight: signalWeight,
    });

    for (const concept of allowed) {
      const prior = beliefs[concept];
      // Signals carry a 0–1 confidence here; a real construct would map its
      // construct to a scale. The mapping is the calibration layer's job, and
      // it must be explicit — not inferred from prose.
      const value = signal.confidence;
      const estimate = blend(prior?.estimate, signalWeight, value, observedAt);
      beliefs[concept] = {
        concept,
        estimate: { ...estimate, evidenceIds: [...estimate.evidenceIds, evidenceId] },
        modelVersion: "blend.v1",
        alternatives: prior?.alternatives,
      };
      moved.push({
        concept,
        from: prior?.estimate.mean ?? null,
        to: estimate.mean,
        weight: signalWeight,
      });
    }
  }

  // Relationships stay pending until they clear MIN_EVIDENCE.
  const pending = [...twin.pending];
  for (const hypothesis of input.relationships) {
    if (hypothesis.support >= MIN_EVIDENCE) continue;
    pending.push(hypothesis);
  }

  return {
    twin: {
      ...twin,
      updatedAt: at,
      beliefs,
      evidence: [...twin.evidence, ...evidence],
      pending,
    },
    moved,
    skipped,
  };
}

/** Rebuild a Twin from its evidence, to prove it stores evidence not conclusions. */
export function replayTwin(evidence: EvidenceRecord[]): Record<string, Estimate> {
  const out: Record<string, Estimate> = {};
  for (const record of evidence) {
    const concepts = record.concepts && record.concepts.length ? record.concepts : [record.concept];
    // Older records predate observedValue; their weight was the value.
    const value = record.observedValue ?? record.weight;
    for (const concept of concepts) {
      const prior = out[concept];
      out[concept] = blend(prior, record.weight, value, record.observedAt);
    }
  }
  return out;
}

/** Concepts with too little evidence to show a number for. */
export function underInformed(twin: Twin, minimum = MIN_EVIDENCE): string[] {
  return Object.values(twin.beliefs)
    .filter((belief) => belief.estimate.observations < minimum)
    .map((belief) => belief.concept);
}

/** True when two beliefs contradict each other in direction and both are informed. */
export function contradictions(twin: Twin): Array<{ a: string; b: string; gap: number }> {
  const out: Array<{ a: string; b: string; gap: number }> = [];
  // Known opposite pairs. Contradiction is not resolved here — it is reported.
  // Energy against body is the pair the engine actually meets: "high energy,
  // high fatigue" is common and legitimate, not an error to average away.
  const OPPOSITES: Array<[string, string]> = [
    ["energy", "body_awareness"],
    ["behaviour", "avoidance"],
    ["awareness", "reactivity"],
  ];
  for (const [a, b] of OPPOSITES) {
    const left = twin.beliefs[a];
    const right = twin.beliefs[b];
    if (!left || !right) continue;
    if (left.estimate.observations < MIN_EVIDENCE || right.estimate.observations < MIN_EVIDENCE) continue;
    const gap = left.estimate.mean - right.estimate.mean;
    if (Math.abs(gap) < 0.25) continue;
    out.push({ a, b, gap });
  }
  return out;
}