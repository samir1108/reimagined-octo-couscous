/**
 * plan.ts — turn a Conscious Session (from the 100k universe) into a runnable
 * SessionPlan for the existing session shell.
 *
 * Every step carries the real widget id from the shared catalog (`params.widgetId`)
 * and a duration, so preflight can verify faithfulness and the shell can render
 * the exact practice the session definition names.
 */

import { stampPlan, WIDGET_CATALOG_VERSION } from "@/lib/session-shell/planVersion";
import type { SessionPlan, SessionStep, StepKind } from "@/lib/session-shell/types";
import type { ConsciousSession, SessionGate, StepRole } from "./types";

const ROLE_KIND: Record<StepRole, StepKind> = {
  arrive: "noticing",
  settle: "breathwork",
  explore: "witness",
  interact: "practice",
  observe: "witness",
  reflect: "reflection",
  silence: "silent_sit",
  close: "reflection",
};

function modeFor(steps: number): "single" | "sequence" | "open" {
  return steps <= 1 ? "single" : steps <= 7 ? "sequence" : "open";
}

export interface ConsciousPlanOptions {
  gate?: SessionGate | string | null;
  energy?: "low" | "medium" | "high" | null;
  /** Session id for the plan; defaults to the universe id-stamped id. */
  planId?: string;
}

export function consciousSessionToPlan(session: ConsciousSession, opts: ConsciousPlanOptions = {}): SessionPlan {
  const steps: SessionStep[] = session.experience.steps.map((step, index) => {
    const seconds = Math.max(60, Math.round(step.durationMinutes * 60));
    const keystone = index === Math.floor(session.experience.steps.length / 2);
    return {
      kind: ROLE_KIND[step.role],
      title: step.title,
      script: [step.instruction],
      prompt: step.instruction,
      whyForYou: index === 0 ? session.objective.primary : undefined,
      signalRef: `universe:${session.classification.domain}`,
      params: {
        widgetId: step.widgetId,
        durationSeconds: seconds,
        role: step.role,
        consciousSessionId: session.id,
      },
      durationSeconds: seconds,
      est_minutes: step.durationMinutes,
      ...(keystone ? { keystone: true } : {}),
    };
  });

  const totalSeconds = steps.reduce((sum, step) => sum + (step.durationSeconds ?? 0), 0);
  const mode = modeFor(steps.length);

  const plan: SessionPlan = {
    id: opts.planId ?? `conscious_${session.id}`,
    intent: session.objective.primary,
    intro: session.experience.introduction,
    steps,
    _meta: {
      mode,
      budgetSeconds: totalSeconds,
      composedBy: "conscious-session-universe",
      catalogVersion: WIDGET_CATALOG_VERSION,
      safety: null,
      energy: opts.energy ?? null,
      genomeId: null,
      genomeTheme: null,
      consciousSessionId: session.id,
      framework: session.classification.domain,
      arc: session.experience.steps.map((step) => step.role),
    },
  };
  return stampPlan(plan);
}
