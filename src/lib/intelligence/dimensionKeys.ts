/**
 * dimensionKeys.ts — the vocabulary boundary.
 *
 * The engine's canonical dimension ids are `thought, emotion, body, action,
 * connection, spirit` (types/consciousness.ts). But two writers disagree:
 *
 *   - Onboarding writes `awareness` (the label for spirit in the UI)
 *   - `user_consciousness_profile.dimension_bands` stores `awareness`
 *
 * Meanwhile `calculateVLevel` reads `dims.awareness` and the dimension tracker
 * writes `spirit`. A fully developed reader stored as `spirit` therefore reads
 * as V-Level **0.7** — Sleeper — because the fourth primary dimension is always
 * zero and the weakest-link blend collapses to it. The same reader stored as
 * `awareness` reads as **3.6**.
 *
 * The fix is not a rename: `spirit` is the documented concept and appears in
 * fifteen files. The fix is a normaliser at every read boundary, so either key
 * works, and one canonical alias pair is declared in one place.
 */

import type { DimensionId } from "@/types/consciousness";

/** Keys the raw profile has been observed to use. */
export const DIMENSION_KEY_ALIASES: Record<string, DimensionId> = {
  awareness: "spirit",
  witness: "spirit",
  awareness_level: "spirit",
  mind: "thought",
  cognition: "thought",
  feelings: "emotion",
  somatic: "body",
  behaviour: "action",
  relationships: "connection",
};

/** The canonical id for any key, passing unknown keys through unchanged. */
export function canonicalDimensionId(key: string): DimensionId {
  return DIMENSION_KEY_ALIASES[key] ?? (key as DimensionId);
}

/**
 * A dimension map with every key normalised to the canonical id. Unknown keys
 * are kept, because dropping them would hide data rather than fix it.
 */
export function normalizeDimensionScores<T extends Record<string, number>>(scores: T): Record<string, number> {
  const out: Record<string, number> = {};
  const ordered: Array<[string, number]> = [];

  for (const [key, value] of Object.entries(scores)) {
    ordered.push([key, Number(value)]);
  }
  // Canonical keys win over aliases: if both `spirit` and `awareness` are
  // present, `spirit` is the documented value and `awareness` is the drift.
  const canonicalEntries = ordered.filter(([key]) => canonicalDimensionId(key) === key);
  const aliasEntries = ordered.filter(([key]) => canonicalDimensionId(key) !== key);
  for (const [key, value] of [...canonicalEntries, ...aliasEntries]) {
    const id = canonicalDimensionId(key);
    if (out[id] === undefined) out[id] = value;
    else out[id] = Math.max(out[id], value);
  }
  return out;
}

/** The four dimensions V-Level blends, normalised. */
export function primaryDimensionScores(scores: Record<string, number>): Record<DimensionId, number> {
  const normalized = normalizeDimensionScores(scores);
  return {
    thought: normalized.thought ?? 0,
    emotion: normalized.emotion ?? 0,
    body: normalized.body ?? 0,
    spirit: normalized.spirit ?? 0,
    action: normalized.action ?? 0,
    connection: normalized.connection ?? 0,
  };
}

/** True when the map uses a non-canonical key. Used by tests and diagnostics. */
export function hasAliasKeys(scores: Record<string, unknown>): string[] {
  return Object.keys(scores).filter((key) => canonicalDimensionId(key) !== key);
}