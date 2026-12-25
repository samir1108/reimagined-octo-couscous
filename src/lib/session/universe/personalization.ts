/**
 * personalization.ts — bridge from the brain's reading of the Twin to the
 * 100,000-session universe.
 *
 * The brain's `weakestDomain` says what the reader would most benefit from
 * developing; the universe should prefer sessions that develop it. When the
 * Twin reports contradictions, the universe should avoid the intense domains
 * and keep the sitting settling rather than pushing.
 */

import type { SessionDomainId } from "./types";

/** brain.weakestDomain tag → universe domain. */
export const WEAKEST_TO_DOMAIN: Record<string, SessionDomainId> = {
  body: "body",
  emotion: "emotion",
  thought: "thought",
  awareness: "observation",
  breath: "breath",
  practice: "discipline",
  behaviour: "habits",
  relational: "relationship",
  purpose: "purpose",
  integration: "integration",
};

/** Domains a reader with many contradictions should probably avoid for now. */
export const CONTRADICTION_AVOID: SessionDomainId[] = ["shadow", "identity", "beliefs"];

/**
 * Rotation order through the universe's developmental domains. The brain's
 * default is "work the weakest dimension" — usually observation — so a day-
 * stable rotation keeps the recommendation personal without becoming a single
 * broken record.
 */
export const UNIVERSE_ROTATION_ORDER: SessionDomainId[] = [
  "observation",
  "body",
  "emotion",
  "thought",
  "relationship",
  "breath",
  "purpose",
  "integration",
  "habits",
  "discipline",
];

export interface BrainPreference {
  prefer: SessionDomainId[];
  avoid: SessionDomainId[];
}

/**
 * Rotate a brain preference across the domains the reader's Twin can speak,
 * day-stably. rotation = 0 keeps the brain's default (weakest domain).
 */
export function rotatedPreferDomains(pref: BrainPreference, rotation: number): BrainPreference {
  if (pref.prefer.length === 0) return pref;
  const step = Math.max(0, Math.trunc(rotation)) % UNIVERSE_ROTATION_ORDER.length;
  if (step === 0) return pref;
  const base = pref.prefer[0];
  const baseIdx = UNIVERSE_ROTATION_ORDER.indexOf(base);
  const target =
    (baseIdx >= 0 ? UNIVERSE_ROTATION_ORDER[(baseIdx + step) % UNIVERSE_ROTATION_ORDER.length] : UNIVERSE_ROTATION_ORDER[step]) ??
    base;
  return { prefer: [target], avoid: pref.avoid };
}

/** Turn the brain hint into universe retrieval preference. Never throws. */
export function preferDomainsFromBrain(
  brain: { weakestDomain?: string | null; contradictions?: number } | null | undefined,
): BrainPreference {
  const prefer: SessionDomainId[] = [];
  const avoid: SessionDomainId[] = [];

  if (brain) {
    const weakest = brain.weakestDomain ? WEAKEST_TO_DOMAIN[brain.weakestDomain] : null;
    if (weakest) prefer.push(weakest);
    const contradictions = Number(brain.contradictions) || 0;
    if (contradictions >= 2) avoid.push(...CONTRADICTION_AVOID);
  }

  return { prefer, avoid };
}