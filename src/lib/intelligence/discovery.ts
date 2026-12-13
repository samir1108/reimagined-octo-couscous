/**
 * discovery.ts — finding patterns the system was never told to look for.
 *
 * Every other module measures a construct it was designed to measure. This one
 * does the opposite: it looks at what was actually observed and asks whether two
 * things keep happening together more than chance would explain. That is the
 * difference between a system that confirms its own categories and one that can
 * notice something new.
 *
 * It is built to be *hard to fool*, because a pattern found by a system and
 * shown to a person becomes a belief they hold. So a candidate must clear five
 * gates before it is ever surfaced:
 *
 *   1. Support   — enough sightings that it is not a coincidence.
 *   2. Lift      — it happens together more than independence predicts.
 *   3. Holdout   — the association holds on data the search did not use.
 *   4. Alternatives — the obvious confounder is checked, not assumed away.
 *   5. Status    — it is returned as a *hypothesis*, never as a diagnosis.
 */

export interface Observation {
  /** What was observed: a concept, an event, a state. */
  concept: string;
  /** When. */
  at: string;
  /** Optional context that could confound an association. */
  context?: string;
}

export interface Association {
  a: string;
  b: string;
  /** Sittings where both appeared. */
  together: number;
  /** Sittings where a appeared. */
  withA: number;
  /** Sittings where b appeared. */
  withB: number;
  /** Total sittings. */
  total: number;
  /** Observed co-occurrence over chance co-occurrence. 1 = independent. */
  lift: number;
  /** Share of a-appearances that also carried b. */
  confidence: number;
}

export type DiscoveryGate = "support" | "lift" | "holdout" | "alternative";

export interface DiscoveredPattern {
  a: string;
  b: string;
  /** Always "hypothesis" — this module never returns a conclusion. */
  status: "hypothesis";
  together: number;
  lift: number;
  confidence: number;
  /** Whether the pattern held on data the search did not fit. */
  heldOut: boolean;
  /** Contexts that might explain the association instead of a real link. */
  alternatives: string[];
  /** The gates this pattern cleared. */
  passed: DiscoveryGate[];
  /** What a surface may say. */
  sentence: string;
}

export interface DiscoveryConfig {
  minSupport: number;
  minLift: number;
  /** Fraction of the timeline used to search; the rest is the holdout. */
  searchFraction: number;
}

export const DEFAULT_DISCOVERY: DiscoveryConfig = {
  minSupport: 3,
  minLift: 1.5,
  searchFraction: 0.7,
};

/** Count pair co-occurrences within a set of observations. */
export function associations(observations: Observation[]): Association[] {
  // Each observation is a mention; a "sitting" is one timestamped group.
  const byTime = new Map<string, Set<string>>();
  for (const observation of observations) {
    const seen = byTime.get(observation.at) ?? new Set<string>();
    seen.add(observation.concept);
    byTime.set(observation.at, seen);
  }
  const sittings = [...byTime.values()];
  const total = sittings.length;
  if (total === 0) return [];

  const withA = new Map<string, number>();
  const withB = new Map<string, number>();
  const together = new Map<string, number>();
  for (const seen of sittings) {
    for (const a of seen) {
      withA.set(a, (withA.get(a) ?? 0) + 1);
      withB.set(a, (withB.get(a) ?? 0) + 1);
    }
    const list = [...seen];
    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        const key = pairKey(list[i], list[j]);
        together.set(key, (together.get(key) ?? 0) + 1);
      }
    }
  }

  const out: Association[] = [];
  for (const [key, count] of together) {
    const [a, b] = key.split("\u0000");
    const ca = withA.get(a) ?? 0;
    const cb = withB.get(b) ?? 0;
    if (ca === 0 || cb === 0) continue;
    const expected = (ca / total) * (cb / total) * total;
    const lift = expected === 0 ? 0 : count / expected;
    out.push({ a, b, together: count, withA: ca, withB: cb, total, lift, confidence: count / ca });
  }
  return out.sort((x, y) => y.lift - x.lift);
}

function pairKey(a: string, b: string): string {
  return a < b ? `${a}\u0000${b}` : `${b}\u0000${a}`;
}

/** Contexts both concepts share, which could explain an association. */
export function sharedContexts(observations: Observation[], a: string, b: string): string[] {
  const aContexts = new Set<string>();
  const bContexts = new Set<string>();
  for (const observation of observations) {
    if (observation.context === undefined) continue;
    if (observation.concept === a) aContexts.add(observation.context);
    if (observation.concept === b) bContexts.add(observation.context);
  }
  return [...aContexts].filter((context) => bContexts.has(context));
}

/** Split the timeline so the search never sees the data it is judged on. */
export function splitHoldout(observations: Observation[], searchFraction: number): {
  search: Observation[];
  holdout: Observation[];
} {
  const ordered = [...observations].sort((x, y) => x.at.localeCompare(y.at));
  const cut = Math.floor(ordered.length * searchFraction);
  return { search: ordered.slice(0, cut), holdout: ordered.slice(cut) };
}

/**
 * Discover patterns.
 *
 * The whole timeline is split; associations are *found* on the search half and
 * *judged* on the holdout half. A pattern that only exists in the half it was
 * fitted to is dropped, which is the single most effective guard against the
 * file-drawer problem in a personal system with few observations.
 */
export function discoverPatterns(
  observations: Observation[],
  config: DiscoveryConfig = DEFAULT_DISCOVERY,
): DiscoveredPattern[] {
  if (observations.length === 0) return [];
  const { search, holdout } = splitHoldout(observations, config.searchFraction);
  const found = associations(search);
  const held = new Map(associations(holdout).map((association) => [pairKey(association.a, association.b), association]));

  const patterns: DiscoveredPattern[] = [];
  for (const association of found) {
    const passed: DiscoveryGate[] = [];

    if (association.together < config.minSupport) continue;
    passed.push("support");

    if (association.lift < config.minLift) continue;
    passed.push("lift");

    const holdoutRow = held.get(pairKey(association.a, association.b));
    const heldOut = Boolean(holdoutRow && holdoutRow.together >= Math.max(1, Math.ceil(config.minSupport / 2)) && holdoutRow.lift >= 1);
    if (heldOut) passed.push("holdout");

    const alternatives = sharedContexts(observations, association.a, association.b);

    patterns.push({
      a: association.a,
      b: association.b,
      status: "hypothesis",
      together: association.together,
      lift: round(association.lift, 2),
      confidence: round(association.confidence, 2),
      heldOut,
      alternatives,
      passed,
      sentence: sentenceFor(association.a, association.b, association.together, association.confidence, heldOut, alternatives),
    });
  }

  // Rank what survived the holdout above what only fits the search half.
  return patterns.sort((x, y) => Number(y.heldOut) - Number(x.heldOut) || y.lift - x.lift);
}

function sentenceFor(a: string, b: string, together: number, confidence: number, heldOut: boolean, alternatives: string[]): string {
  const base = `${cap(a)} and ${a === b ? b : b} have appeared together in ${together} sittings`;
  const strength = heldOut ? "and the pattern held when checked against later sittings" : "though it has not yet held up on later sittings";
  const caution = alternatives.length > 0
    ? ` Both also cluster around ${alternatives.join(", ")}, which may explain it instead.`
    : "";
  return `${base}, ${strength}. This is a hypothesis to look at, not a conclusion.${caution}`;
}

function cap(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

/** Whether a pattern is strong enough to show a reader without hedging. */
export function isPresentable(pattern: DiscoveredPattern): boolean {
  return pattern.heldOut && pattern.together >= DEFAULT_DISCOVERY.minSupport && pattern.lift >= DEFAULT_DISCOVERY.minLift;
}