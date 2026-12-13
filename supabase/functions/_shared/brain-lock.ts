/**
 * brain-lock.ts — the server half of the session brain's reading.
 *
 * The client's decision layer may conclude that today's sitting is *not* a
 * practice: rest, silence, "I don't know you yet". That reading travels to the
 * composer as a hint, and it is not a suggestion — a companion that decides a
 * reader is not to be pushed does not get overridden by the layer that writes
 * the copy.
 *
 * The rule this module enforces, in one line:
 *
 *   A body the brain refused to work gets a shorter shape, never a deeper one.
 *
 * It is pure TypeScript — no Deno, no browser APIs — so it can be imported by
 * the edge functions AND by `src/` (through src/supabase/_shared/brain-lock).
 */

/** What the brain concluded, as the wire carries it. */
export type BrainAction = "practice" | "reflect" | "rest" | "silence" | "ask" | "nothing";

/** Minimal hint shape. Defensive: older clients send none of this. */
export interface BrainLockHint {
  action?: BrainAction | string | null;
  weakest?: string | null;
  weakestDomain?: string | null;
  coverage?: number | null;
  contradictions?: number | null;
  reason?: string | null;
}

/** Everything the composer needs to hold the brain's reading. */
export interface BrainLock {
  /** True when the brain asked for anything other than a practice sitting. */
  rests: boolean;
  /** Step ceiling the brain's reading allows. Never larger than what was asked. */
  stepCeil: number;
  /** Prompt lines. Empty when there is nothing to hold. */
  lines: string[];
}

/** Actions that are not "go practise something". Anything else is. */
const RESTING_ACTIONS: ReadonlySet<string> = new Set(["rest", "silence", "ask", "nothing"]);

/** True when this hint says the reader should not be worked. */
export function brainRests(hint: BrainLockHint | null | undefined): boolean {
  if (!hint || typeof hint.action !== "string") return false;
  return RESTING_ACTIONS.has(hint.action);
}

/**
 * Turn a hint into a shape ceiling plus the prompt lines that state it.
 *
 * The ceiling can only ever *lower* the requested step count. A model that
 * ignores the prompt is still capped by `applySkeleton`, which restores the
 * engine's own step count — so the real guarantee is the prompt *and* the
 * ceiling together.
 */
export function shapeBrainLock(
  hint: BrainLockHint | null | undefined,
  requestedSteps: number,
): BrainLock {
  const asked = Number.isFinite(requestedSteps) ? Math.max(1, Math.round(requestedSteps)) : 1;
  if (!brainRests(hint) || !hint) return { rests: false, stepCeil: asked, lines: [] };

  const ceil = Math.max(1, Math.min(asked, 2));
  const action = String(hint.action);
  const reason = typeof hint.reason === "string" ? hint.reason : "";

  const lines = [
    `BRAIN LOCK (absolute — you may not override it): the session brain read this reader and concluded "${action}", not practice. Its own reason: "${reason}".`,
    action === "rest" || action === "nothing"
      ? "REST SHAPE: breath and body-rest only. No progress steps, no insight-chasing, no journal prompts that name a pattern, no shadow work."
      : "",
    action === "silence"
      ? "SILENCE SHAPE: one unguided noticing step and one soft closing line. No instructions, no goals, no counting."
      : "",
    action === "ask"
      ? "ASK SHAPE: the engine could not decide from what it has seen. Compose a short, neutral sitting and make no claims about this reader's development."
      : "",
    `Steps: at most ${ceil}. Never a Confrontation, Shadow Mirror or Stuck-Loop Break arc.`,
  ].filter((line) => line.length > 0);

  return { rests: true, stepCeil: ceil, lines };
}

/**
 * Trim a slot list down to a brain ceiling, keeping the opener and the closer.
 *
 * The skeleton lock otherwise restores the full engine shape over the lock's
 * step ceiling — a resting reader whose intent won the decider still shipped
 * a 4-step sitting. Trimming keeps first+last so the rest shape stays a
 * shape (open soft, close softer) instead of an amputated middle.
 */
export function trimToCeiling<T>(slots: readonly T[], ceil: number): T[] {
  const cap = Math.max(1, Math.round(ceil));
  if (slots.length <= cap) return [...slots];
  if (cap === 1) return [slots[0]];
  return [slots[0], ...slots.slice(-(cap - 1))];
}

/** One line for the log, matching the style of `describeSkeleton`. */
export function describeBrainLock(hint: BrainLockHint | null | undefined): string {
  if (!hint) return "no reading";
  const action = typeof hint.action === "string" ? hint.action : "?";
  const coverage = typeof hint.coverage === "number" ? hint.coverage.toFixed(2) : "?";
  return `${action} coverage=${coverage} contradictions=${hint.contradictions ?? "?"}`;
}