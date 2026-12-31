/**
 * brainHint.ts — the one object the session engine needs from the brain.
 *
 * Deliberately a plain data type with no runtime imports: the session engine can
 * accept it with `import type`, so the pure decider gains a brain without
 * dragging the database or React into its module graph.
 */

export type BrainAction = "practice" | "reflect" | "rest" | "silence" | "ask" | "nothing";

export interface BrainHint {
  /** What the brain concluded the reader needs. */
  action: BrainAction;
  /** The least-developed concept, when there is one the Twin is sure about. */
  weakest: string | null;
  /** That concept mapped to a framework tag (e.g. body_awareness → body). */
  weakestDomain: string | null;
  /** 0–1: how much the Twin actually knows. */
  coverage: number;
  /** Beliefs that disagree, so the decider can prefer settling over pushing. */
  contradictions: number;
  /** The brain's own one-line reason, for the decision log. */
  reason: string;
  /**
   * The reader's most-developed practice and whether it suits *now* (energy +
   * minutes), from the practice-mastery ledger. Readiness is suitability now,
   * independent of level — the decider logs it today; widget selection can
   * consume it once that layer is arc-aware.
   */
  practice?: { practiceId: string; level: number; readiness: number } | null;
  /** First practice due for spaced review (FSRS-lite), when one is due. */
  duePractice?: { practiceId: string; retrievability: number } | null;
  /**
   * The Living Human Model's three headline coordinates from Twin evidence
   * (developmentProfile). Null fields mean the Twin cannot support a level yet.
   * The genome bridge reads these so a sitting's depth matches the reader.
   */
  development?: {
    band: number | null;
    observationLevel: number | null;
    selfInquiryLevel: number | null;
    confidence: number;
  } | null;
}