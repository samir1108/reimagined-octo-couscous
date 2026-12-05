// ADAPTIVE SESSION PLAN — turns a chosen modality into a walkable session.
// The sequence is adaptive: optional steps drop first when time or readiness is
// short; the user can pause, continue, or finish at any point.

import { modalityArc } from "./modalities";
import type { ModalitySpec, SessionPlan, SessionStep } from "./types";

const INTERACTION_BY_PHASE: Record<string, SessionStep["interaction"]> = {
  arrive: "conversation",
  surface: "one_question",
  observe: "observation",
  accompany: "guided_inquiry",
  meaning: "reflection",
  witness: "guided_inquiry",
  explore: "guided_inquiry",
  investigate: "guided_inquiry",
  rest: "silence",
  hypothesise: "guided_inquiry",
  experiment: "reflection",
  contemplate: "wisdom",
  integrate: "reflection",
};

/** Phases that may be dropped in a short or fragile session. */
const OPTIONAL_PHASES = new Set(["experiment", "integrate", "rest"]);

export function buildSessionPlan(
  modality: ModalitySpec,
  opts: { minutes?: number; depth?: string } = {},
): SessionPlan {
  const minutes = opts.minutes ?? modality.minutes;
  const arc = modalityArc(modality);

  // Distribute the modality's question framework across arc phases; arcs longer
  // than the question list simply run with the phase goals alone.
  const questionsPerPhase = Math.max(1, Math.round(modality.questions.length / arc.length));
  const steps: SessionStep[] = arc.map((phase, i) => {
    const probes = modality.questions.slice(i * questionsPerPhase, (i + 1) * questionsPerPhase);
    return {
      id: `${modality.id}::${i + 1}::${phase.phase}`,
      phase: phase.phase,
      goal: phase.goal,
      interaction: INTERACTION_BY_PHASE[phase.phase] ?? "conversation",
      optional: OPTIONAL_PHASES.has(phase.phase) || minutes <= 3,
      probes: probes.length > 0 ? probes : [],
    };
  });

  const plan: SessionPlan = {
    modalityId: modality.id,
    title: modality.name,
    minutes,
    steps,
    completion: modality.completion,
  };

  // 1-minute sessions collapse to arrival + surface.
  if (minutes <= 1) {
    plan.steps = steps.filter((s) => s.phase === "arrive" || s.phase === "surface");
  }

  return plan;
}

/** The micro-practice ("something to observe") attached at completion. */
export function planCarryLine(modality: ModalitySpec): string | undefined {
  return modality.insight.carry;
}

/** Advance rule: which step comes next, honouring optionality. */
export function nextStepIndex(plan: SessionPlan, currentIndex: number, opts: { skipOptional?: boolean } = {}): number {
  const { steps } = plan;
  let next = currentIndex + 1;
  if (opts.skipOptional) {
    while (next < steps.length && steps[next].optional) next += 1;
  }
  return Math.min(next, steps.length - 1);
}