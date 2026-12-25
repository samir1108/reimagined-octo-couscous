/**
 * foundationPaths.ts — the 118-day Foundation, mapped onto the session universe.
 *
 * The Foundation is the app's 118-day curriculum (12 chapters, one theme per
 * day). Until now it was a parallel day-based system. This maps every day to a
 * real Conscious Session in the 100,000-session universe: chapter → universe
 * domain, day → a deterministic base design → a runnable variant.
 *
 * So "118 paths" are not a separate content set: each day is a universe
 * session with steps, widgets, tracking, and the same preflight safety.
 */

import { FOUNDATION_TOTAL_DAYS, getFoundationDayMeta } from "@/lib/foundation/curriculum";
import { BASE_SESSIONS, variantIdFor } from "./expand";
import { DOMAINS_PER_UNIVERSE, getSessionDomain } from "./taxonomy";
import type { ContextId, DepthId, ModeId, SessionDomainId } from "./types";

/**
 * Foundation chapter → the universe domain that carries its work. Chapters are
 * ordered as the curriculum teaches them: witness first, then body, mind,
 * emotion, inquiry, conditioning, the yogic paths, action, wisdom, integration.
 */
export const FOUNDATION_CHAPTER_DOMAIN: Record<number, SessionDomainId> = {
  1: "observation",
  2: "observation",
  3: "body",
  4: "thought",
  5: "emotion",
  6: "observation",
  7: "self_inquiry",
  8: "beliefs",
  9: "yogic",
  10: "discipline",
  11: "purpose",
  12: "integration",
};

export interface FoundationUniversePath {
  day: number;
  chapter: number;
  chapterTitle: string;
  theme: string;
  concept: string;
  practice: string;
  outcome: string;
  /** Base design the day runs, e.g. CS-OBS-012. */
  universeBaseId: string;
  universeDomain: SessionDomainId;
  universeTitle: string;
  /** Full variant id, e.g. CS-OBS-012-wk-i-gu. */
  variantId: string;
}

export interface FoundationPathVariant {
  context?: ContextId;
  depth?: DepthId;
  mode?: ModeId;
}

/**
 * Map a Foundation day (1–118) to the universe session that runs it.
 * Deterministic: chapter picks the domain, the day cycles through its 40 base
 * designs, so the whole 118-day arc covers every domain it touches with
 * variety instead of repeating one sitting.
 */
export function foundationDayToUniverse(
  day: number,
  variant: FoundationPathVariant = {},
): FoundationUniversePath | null {
  if (!Number.isInteger(day) || day < 1 || day > FOUNDATION_TOTAL_DAYS) return null;
  let meta;
  try {
    meta = getFoundationDayMeta(day);
  } catch {
    return null;
  }
  const domainId = FOUNDATION_CHAPTER_DOMAIN[meta.chapter] ?? "integration";
  const domain = getSessionDomain(domainId);
  if (!domain) return null;

  const baseNumber = ((day - 1) % DOMAINS_PER_UNIVERSE) + 1;
  const baseId = `CS-${domain.code}-${String(baseNumber).padStart(3, "0")}`;
  const base = BASE_SESSIONS.find((candidate) => candidate.id === baseId);
  if (!base) return null;

  const context = variant.context ?? "work";
  const depth = variant.depth ?? (meta.chapter <= 3 ? "guided" : "intermediate");
  const mode = variant.mode ?? (meta.chapter >= 9 ? "journal" : "guided");

  return {
    day,
    chapter: meta.chapter,
    chapterTitle: meta.chapterTitle,
    theme: meta.theme,
    concept: meta.concept,
    practice: meta.practice,
    outcome: meta.outcome,
    universeBaseId: baseId,
    universeDomain: domainId,
    universeTitle: base.title,
    variantId: variantIdFor(baseId, context, depth, mode),
  };
}

/** All 118 Foundation paths (day → universe session). */
export function foundationUniversePaths(variant: FoundationPathVariant = {}): FoundationUniversePath[] {
  const out: FoundationUniversePath[] = [];
  for (let day = 1; day <= FOUNDATION_TOTAL_DAYS; day += 1) {
    const path = foundationDayToUniverse(day, variant);
    if (path) out.push(path);
  }
  return out;
}

/**
 * The next unfinished Foundation day given the completed variant ids (usually
 * from the outcome ledger or session history). Returns day 1 for a new reader,
 * null once all 118 are done.
 */
export function nextFoundationDay(completedVariantIds: string[]): FoundationUniversePath | null {
  const done = new Set(completedVariantIds);
  for (let day = 1; day <= FOUNDATION_TOTAL_DAYS; day += 1) {
    const path = foundationDayToUniverse(day);
    if (path && !done.has(path.variantId)) return path;
  }
  return null;
}

export const FOUNDATION_DAY_COUNT = FOUNDATION_TOTAL_DAYS;
