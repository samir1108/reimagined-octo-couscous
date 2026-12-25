/**
 * breadth.ts — H-Level (horizontal breadth) wired into the session universe.
 *
 * V-Level is depth; H-Level is breadth across eight horizontal domains
 * (cognitive, emotional, physical, relational, creative, social, spiritual,
 * practical). The Twin's weakest domain answers "where am I thin?"; H-Level
 * answers "is the practice only touching one corner of my life?".
 *
 * Universe completions are recorded as `universe:<domain>` in the outcome
 * ledger, rebuilt here into an HLevelState, and used to decide whether the
 * next sitting should EXPAND into an untouched horizontal domain or DEEPEN.
 */

import {
  EMPTY_H,
  isNarrow,
  observeH,
  untouchedDomains,
  type HLevelState,
  type HorizontalDomain,
  type SittingDomains,
} from "@/lib/intelligence/hLevel";
import { SESSION_DOMAINS } from "./taxonomy";
import type { SessionDomainId } from "./types";

/** Universe domain → the horizontal domain it primarily trains. */
export const DOMAIN_TO_HORIZONTAL: Record<SessionDomainId, HorizontalDomain> = {
  observation: "cognitive",
  self_inquiry: "cognitive",
  attention: "cognitive",
  focus: "cognitive",
  thought: "cognitive",
  beliefs: "cognitive",
  memory: "cognitive",
  emotion: "emotional",
  regulation: "emotional",
  shadow: "emotional",
  body: "physical",
  breath: "physical",
  sleep: "physical",
  energy: "physical",
  stress: "physical",
  relationship: "relational",
  communication: "relational",
  creativity: "creative",
  habits: "practical",
  discipline: "practical",
  purpose: "practical",
  integration: "social",
  yogic: "spiritual",
  compassion: "spiritual",
  identity: "spiritual",
};

/** Horizontal domain → universe domains that train it. */
export const HORIZONTAL_TO_UNIVERSE: Record<HorizontalDomain, SessionDomainId[]> = (() => {
  const map = {} as Record<HorizontalDomain, SessionDomainId[]>;
  for (const domain of SESSION_DOMAINS) {
    const horizontal = DOMAIN_TO_HORIZONTAL[domain.id];
    (map[horizontal] ??= []).push(domain.id);
  }
  return map;
})();

const KNOWN_DOMAINS = new Set<string>(SESSION_DOMAINS.map((d) => d.id));
export const UNIVERSE_OUTCOME_PREFIX = "universe:";

/** The `universe:<domain>` practice-id written by the outcome ledger. */
export function universePracticeId(domain: SessionDomainId): string {
  return `${UNIVERSE_OUTCOME_PREFIX}${domain}`;
}

/** Rebuild the H-Level state from chronological universe completions. */
export function hLevelFromUniverseDomains(
  domainsChronological: SessionDomainId[],
  observedAt = new Date().toISOString(),
): HLevelState {
  let state = EMPTY_H;
  for (const domain of domainsChronological) {
    const horizontal = DOMAIN_TO_HORIZONTAL[domain];
    if (!horizontal) continue;
    const sitting: SittingDomains = { domains: [horizontal], weights: [1], observedAt };
    state = observeH(state, sitting);
  }
  return state;
}

/**
 * Universe domains from outcome records. Pass records in chronological order
 * (oldest first) so H-Level's window is replayed the way it happened.
 */
export function universeDomainsFromOutcomes(outcomes: Array<{ practiceId: string }>): SessionDomainId[] {
  const out: SessionDomainId[] = [];
  for (const record of outcomes) {
    if (!record.practiceId.startsWith(UNIVERSE_OUTCOME_PREFIX)) continue;
    const domain = record.practiceId.slice(UNIVERSE_OUTCOME_PREFIX.length);
    if (KNOWN_DOMAINS.has(domain)) out.push(domain as SessionDomainId);
  }
  return out;
}

export interface BreadthChoice {
  domain: SessionDomainId | null;
  mode: "expand" | "deepen" | "steady";
  overall: number;
}

/**
 * Decide whether the next sitting should expand into an untouched horizontal
 * domain (H-Level narrow) or deepen in the given/weakest universe domain.
 * Below three sittings the reading is not yet a reading: steady.
 */
export function chooseBreadthDomain(input: {
  hState: HLevelState;
  weakest?: SessionDomainId | null;
  rotation?: number;
}): BreadthChoice {
  const { hState, weakest = null } = input;
  const rotation = Math.max(0, Math.trunc(input.rotation ?? 0));
  if (hState.totalSittings < 3) return { domain: weakest, mode: "steady", overall: hState.overall };
  if (isNarrow(hState)) {
    const candidates: SessionDomainId[] = [];
    for (const horizontal of untouchedDomains(hState)) {
      for (const domain of HORIZONTAL_TO_UNIVERSE[horizontal] ?? []) candidates.push(domain);
    }
    const expanded = candidates.filter((d) => d !== weakest);
    const pool = expanded.length > 0 ? expanded : candidates;
    const pick = pool.length > 0 ? pool[rotation % pool.length] : weakest;
    return { domain: pick, mode: "expand", overall: hState.overall };
  }
  return { domain: weakest, mode: "deepen", overall: hState.overall };
}
