// ============================================================
// Session plan versioning.
//
// A plan is a snapshot: the composer's steps, copy and widget ids are frozen
// at composition time. When the widget catalog changes underneath it, an old
// snapshot can name a retired widget and render a dead or generic screen.
//
// Every plan is stamped with the catalog version it was composed against. A
// sitting in progress from an older catalog is not resumed — it is closed and
// recomposed — because a silently different practice is worse than a new one.
// ============================================================

import { STEP_WIDGETS } from "./widgets/catalog";

/** The number of curated widgets a plan must have been composed against. */
export const WIDGET_CATALOG_VERSION = STEP_WIDGETS.length;

interface VersionedPlan {
  _meta?: { catalogVersion?: unknown } | null;
}

/** True when this plan was composed against the live catalog. */
export function isCurrentPlan(plan: unknown): boolean {
  if (!plan || typeof plan !== "object") return false;
  const meta = (plan as VersionedPlan)._meta;
  return Number(meta?.catalogVersion) === WIDGET_CATALOG_VERSION;
}

/** Stamp a plan with the live catalog version (returns a new object). */
export function stampPlan<T extends object>(plan: T): T & { _meta: Record<string, unknown> } {
  const meta = { ...(((plan as VersionedPlan)._meta ?? {}) as Record<string, unknown>) };
  meta.catalogVersion = WIDGET_CATALOG_VERSION;
  return { ...plan, _meta: meta };
}