import { describe, expect, it } from "vitest";

import { applySkeleton, parseSkeleton } from "@/supabase/_shared/skeleton-lock";
import { composeSessionDraft } from "@/lib/session/compose/architect";
import { deriveSessionMode, clampStepsToMode, MODE_LIMITS } from "@/lib/session-shell/sessionMode";
import { preflightSessionPlan } from "@/lib/session-shell/preflight";
import type { SessionPlan } from "@/lib/session-shell/types";

/**
 * Regression test for the sitting that failed with:
 *   "A sequence asks for at least 2 steps."
 *
 * Cause: the engine decided a 3-step sequence; the server composer returned a
 * single step; `_meta.mode` was still set from the engine's decision, so the
 * page's preflight read mode `sequence` against a one-step plan.
 */

const draft = composeSessionDraft({
  intent: "settle into the moment and notice what is here",
  gate: "midday",
  energy: "medium",
  minutes: 6,
  budgetSeconds: 360,
  mode: "sequence",
  steps: 3,
  seed: "regression|sequence",
});

function wireDraft(d: typeof draft) {
  return {
    id: d.id,
    title: d.title,
    objective: d.objective,
    intro: d.intro,
    universe: d.universe,
    framework: d.framework,
    groundingOnly: d.groundingOnly,
    mode: d.mode,
    safety: d.safety ?? null,
    totalSeconds: d.totalSeconds,
    steps: d.steps.map((step, index) => ({
      order: index + 1,
      role: step.role,
      engine: step.engine,
      widgetId: step.widgetId,
      kind: step.kind,
      title: step.title,
      script: step.script,
      prompt: step.prompt,
      whyForYou: step.whyForYou,
      seconds: step.seconds,
      intensity: step.intensity,
      keystone: step.keystone ?? null,
      safety: step.safety ?? null,
    })),
  };
}

const skeleton = parseSkeleton(wireDraft(draft))!;

/** A composer plan that collapsed the sitting to one step, with rewritten copy. */
function oneStepComposerPlan() {
  return [
    {
      kind: "witness",
      title: "Observe the present",
      script: [
        "Sit comfortably with feet grounded, eyes gently closed.",
        "Notice sensations, sounds, breath, thoughts or feelings.",
        "Allow everything to appear and disappear.",
      ],
      prompt: "Sit comfortably and notice what is here.",
      durationSeconds: 360,
      est_minutes: 6,
      params: { object: "environment" },
      whyForYou: "Witnessing loosens the active thought signal.",
      signalRef: "dim:thought",
      optional: false,
      keystone: true,
    },
  ];
}

describe("skeleton lock regression", () => {
  it("restores the engine's step count when the composer collapses it", () => {
    const merged = applySkeleton(skeleton, oneStepComposerPlan());
    expect(merged.steps).toHaveLength(draft.steps.length);
    expect(merged.resized).toBe(true);
    for (const [index, step] of merged.steps.entries()) {
      expect((step.params as Record<string, unknown>).widgetId).toBe(draft.steps[index].widgetId);
      expect(step.durationSeconds).toBe(draft.steps[index].seconds);
      expect(step.kind).toBe(draft.steps[index].kind);
    }
  });

  it("keeps the composer's copy while restoring the shape", () => {
    const merged = applySkeleton(skeleton, oneStepComposerPlan());
    expect(merged.steps[0].title).toBe("Observe the present");
    expect(merged.steps[0].script).toHaveLength(3);
  });

  it("derives a mode that can never disagree with the shipped plan", () => {
    // Before the fix: `_meta.mode` came from the engine's decision.
    const modeFromSteps = deriveSessionMode(draft.steps.length);
    expect(modeFromSteps).toBe("sequence");
    for (let n = 1; n <= 24; n += 1) {
      expect(deriveSessionMode(n)).toBe(n <= 1 ? "single" : n <= 7 ? "sequence" : "open");
    }
  });

  it("passes preflight once the shape is restored and the mode derived", () => {
    const merged = applySkeleton(skeleton, oneStepComposerPlan());
    const plan: SessionPlan = {
      id: "test",
      intent: draft.objective,
      intro: draft.intro,
      steps: merged.steps as never,
    };
    const mode = deriveSessionMode(plan.steps.length);
    const result = preflightSessionPlan(plan, { mode, budgetSeconds: 360 });
    expect(
      result.issues.some((issue) => issue.code === "mode_too_few"),
      "the mode must not ask for more steps than the plan holds",
    ).toBe(false);
    expect(MODE_LIMITS[mode].min).toBeLessThanOrEqual(plan.steps.length);
  });

  it("would have failed exactly as reported before the fix", () => {
    // The literal bug: `_meta.mode` was the engine's decision while the plan
    // held one step.
    const plan: SessionPlan = {
      id: "test",
      intent: draft.objective,
      intro: draft.intro,
      steps: oneStepComposerPlan() as never,
    };
    const result = preflightSessionPlan(plan, { mode: "sequence", budgetSeconds: 360 });
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === "mode_too_few")).toBe(true);
    expect(result.issues[0].message).toContain("at least 2 steps");
  });

  it("clamping to the derived mode keeps the sitting whole", () => {
    const merged = applySkeleton(skeleton, oneStepComposerPlan());
    const mode = deriveSessionMode(merged.steps.length);
    const clamped = clampStepsToMode(merged.steps as never, mode);
    expect(clamped).toHaveLength(draft.steps.length);
  });

  it("still restores shape when the composer returns nothing at all", () => {
    const merged = applySkeleton(skeleton, null);
    expect(merged.steps).toHaveLength(draft.steps.length);
    expect(merged.keptEngineCopy).toBe(draft.steps.length);
  });
});