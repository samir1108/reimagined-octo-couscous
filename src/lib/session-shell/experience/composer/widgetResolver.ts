import type { CinematicStepKind, StepTemplate } from "../types";

export type WidgetResolver = (step: StepTemplate, availableWidgetIds: string[]) => string | null;

/** Preferred hero widget ids per cinematic step kind, in order. */
const PREFERRED: Record<CinematicStepKind, string[]> = {
  stillness: ["meditation_timer", "open_awareness", "the_quiet", "attention_108"],
  breath: ["breath_orb", "breath_100", "breath_hold"],
  body: ["body_scan", "body_100", "region_zoom"],
  inquiry: ["self_inquiry", "inquiry_100", "belief_audit"],
  release: ["free_write", "emotion_100", "breath_101"],
  intention: ["if_then_plan", "intention_setter", "next_step"],
  movement: ["asana_flow", "stretch_sequence", "walking_session"],
};

/** Family-prefix fallbacks when none of the preferred widgets are registered. */
const PREFIXES: Record<CinematicStepKind, string[]> = {
  stillness: ["meditation", "open_awareness", "the_quiet", "attention_"],
  breath: ["breath_", "sigh_reset", "cosmic_breath"],
  body: ["body_", "region_zoom", "progressive_relax", "yoga_nidra"],
  inquiry: ["inquiry_", "self_inquiry", "reflection", "belief_audit"],
  release: ["emotion_", "free_write", "release", "unsent_letter", "forgiveness"],
  intention: ["intention_setter", "if_then_plan", "next_step", "commitment_contract"],
  movement: ["asana_flow", "stretch_sequence", "walking_session", "dance_flow", "tai_chi"],
};

/**
 * Ordered list of candidate widgets for a step: explicit id (if available),
 * preferred hero ids, then family prefix matches, de-duplicated.
 */
export function candidateWidgetIdsFor(step: StepTemplate, availableWidgetIds: string[]): string[] {
  const available = new Set(availableWidgetIds);
  const seen = new Set<string>();
  const out: string[] = [];
  const add = (id: string) => {
    if (available.has(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  };

  if (step.widgetId) {
    if (!available.has(step.widgetId)) return [];
    add(step.widgetId);
    return out;
  }
  for (const id of PREFERRED[step.kind] ?? []) add(id);
  for (const prefix of PREFIXES[step.kind] ?? []) {
    for (const id of availableWidgetIds) {
      if (id.startsWith(prefix)) add(id);
    }
  }
  return out;
}

/**
 * Deterministic widget resolver. Explicit widgetId must be available; otherwise
 * the preferred hero list is tried, then the family prefix fallback. Returns
 * null when no available widget can serve the step kind.
 */
export const defaultWidgetResolver: WidgetResolver = (step, availableWidgetIds) =>
  candidateWidgetIdsFor(step, availableWidgetIds)[0] ?? null;

/**
 * Prefer a candidate whose widget has not been used elsewhere in this session
 * so no sitting places the same practice twice.
 */
export function resolveUniqueWidget(
  step: StepTemplate,
  availableWidgetIds: string[],
  used: ReadonlySet<string>,
): string | null {
  for (const id of candidateWidgetIdsFor(step, availableWidgetIds)) {
    if (!used.has(id)) return id;
  }
  return null;
}
