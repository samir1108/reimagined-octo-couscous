/**
 * mastery.ts — BKT-lite (Bayesian Knowledge Tracing, 4 parameters).
 *
 * Tracks the probability that a reader has mastered one practice/skill from a
 * sequence of success/failure observations. Interpretable, tiny, and local —
 * no ML runtime needed. Used for practice readiness + dose.
 *
 *   P(L0) = pInit      prior probability of already knowing
 *   P(T)  = pLearn     probability of learning on each attempt
 *   P(S)  = pSlip      probability of a mistake despite knowing
 *   P(G)  = pGuess     probability of a lucky correct without knowing
 */

export interface BktParams {
  pInit: number;
  pLearn: number;
  pSlip: number;
  pGuess: number;
}

export const DEFAULT_BKT: BktParams = {
  pInit: 0.1,
  pLearn: 0.15,
  pSlip: 0.1,
  pGuess: 0.2,
};

export interface MasteryState {
  /** 0..1 probability the skill is mastered right now. */
  probability: number;
  /** Number of observations folded in. */
  observations: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

export function initialMastery(params: BktParams = DEFAULT_BKT): MasteryState {
  return { probability: clamp01(params.pInit), observations: 0 };
}

/** One BKT update for a correct/incorrect attempt. */
export function updateMastery(
  state: MasteryState,
  correct: boolean,
  params: BktParams = DEFAULT_BKT,
): MasteryState {
  const p = Math.max(0.001, Math.min(0.999, state.probability));
  const { pLearn, pSlip, pGuess } = params;
  const posteriorKnown = correct
    ? (p * (1 - pSlip)) / (p * (1 - pSlip) + (1 - p) * pGuess)
    : (p * pSlip) / (p * pSlip + (1 - p) * (1 - pGuess));
  const next = posteriorKnown + (1 - posteriorKnown) * pLearn;
  return { probability: clamp01(next), observations: state.observations + 1 };
}

/** Fold a full success/failure history into one mastery state. */
export function estimateMastery(history: readonly boolean[], params: BktParams = DEFAULT_BKT): MasteryState {
  let state = initialMastery(params);
  for (const correct of history) state = updateMastery(state, correct, params);
  return state;
}

/** 0..10 mastery level for display; null when there is no data at all. */
export function masteryLevel(state: MasteryState): number | null {
  if (state.observations === 0) return null;
  return Math.round(state.probability * 100) / 10;
}

export type MasteryBand = "unmeasured" | "beginner" | "developing" | "practised" | "mastered";

export function masteryBand(state: MasteryState): MasteryBand {
  if (state.observations === 0) return "unmeasured";
  if (state.probability < 0.3) return "beginner";
  if (state.probability < 0.6) return "developing";
  if (state.probability < 0.85) return "practised";
  return "mastered";
}

/** Readiness weight 0..1 for choosing a practice (beginner-safe ramp). */
export function masteryReadiness(state: MasteryState): number {
  return clamp01(state.probability);
}
