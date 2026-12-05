import { describe, expect, it } from "vitest";

import { preflightSessionPlan } from "@/lib/session-shell/preflight";
import type { SessionPlan } from "@/lib/session-shell/types";
import { applySkeleton, parseSkeleton } from "@/supabase/_shared/skeleton-lock";
import { composeSessionDraft } from "@/lib/session/compose/architect";
import type { SessionDraft, SessionInput } from "@/lib/session/compose/types";

/**
 * Regression tests for the composition defects found in audit.
 *
 * These are not feature tests. Each one pins a bug that produced a broken
 * sitting for a real reader, so a refactor cannot quietly restore it.
 */

const draftInput: SessionInput = {
  intent: "my mind has been loud all week",
  gate: "evening",
  energy: "medium",
  minutes: 10,
  mode: "sequence",
  steps: 4,
  seed: "audit-fix",
};

function wireDraft(d: SessionDraft) {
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

const skeleton = parseSkeleton(wireDraft(composeSessionDraft(draftInput)))!;

describe("skeleton lock binds copy by practice, not position", () => {
  it("sends a step's copy to the slot that owns its widget", () => {
    // The model returned the steps in reverse order, each naming its own widget.
    // Positional binding pasted the last step's copy onto the first slot, so
    // the widget ran one practice while its copy described another.
    const reversed = [...skeleton.steps].reverse().map((slot) => ({
      kind: slot.kind,
      title: `${slot.widgetId} copy`,
      script: ["Do this practice.", "Do not force it.", "Stop when it is enough."],
      prompt: "A prompt specific to this practice.",
      whyForYou: "Because this practice was chosen for a reason.",
      durationSeconds: 9_999,
      params: { widgetId: slot.widgetId },
    }));

    const merged = applySkeleton(skeleton, reversed);

    merged.steps.forEach((step, index) => {
      expect((step.params as Record<string, unknown>).widgetId).toBe(
        skeleton.steps[index].widgetId,
      );
      expect(step.title).toBe(`${skeleton.steps[index].widgetId} copy`);
      expect(step.durationSeconds).toBe(skeleton.steps[index].seconds);
    });
  });

  it("never lets two slots share one model step", () => {
    const single = [{
      kind: "witness",
      title: "One step only",
      script: ["a", "b"],
      params: {},
    }];
    const merged = applySkeleton(skeleton, single);
    expect(merged.steps).toHaveLength(skeleton.steps.length);
    const rewritten = merged.steps.filter((step) => step.title === "One step only");
    expect(rewritten.length).toBeLessThanOrEqual(1);
  });
});

describe("lock survives a constraint pass that drops steps", () => {
  it("re-imposition restores a slot removed by the tail-drop rule", () => {
    // `fitPlanToBudget` drops the LAST steps first while over budget, and
    // `dedupePlanSteps` drops any repeat. Both run after the lock, so the lock
    // has to be applied again on the result — this simulates that pass.
    const once = applySkeleton(skeleton, [
      { kind: "witness", title: "A", script: ["a", "b"], params: { widgetId: skeleton.steps[0].widgetId } },
      { kind: "witness", title: "A", script: ["a", "b"], params: { widgetId: skeleton.steps[1].widgetId } },
    ]);
    expect(once.steps).toHaveLength(skeleton.steps.length);

    const trimmed = once.steps.slice(0, 1);
    const relocked = applySkeleton(skeleton, trimmed);
    expect(relocked.steps).toHaveLength(skeleton.steps.length);
    relocked.steps.forEach((step, index) => {
      expect((step.params as Record<string, unknown>).widgetId).toBe(
        skeleton.steps[index].widgetId,
      );
      expect(step.durationSeconds).toBe(skeleton.steps[index].seconds);
    });
  });

  it("keeps the engine's keystone against a pass that overwrites it", () => {
    const withKeystone = skeleton.steps.map((slot, i) => ({ ...slot, keystone: i === 2 }));
    const parsed = parseSkeleton({ ...skeleton, steps: withKeystone });
    expect(parsed).not.toBeNull();
    const merged = applySkeleton(parsed!, [
      { kind: "witness", title: "x", script: ["a", "b"], keystone: true, params: { widgetId: withKeystone[0].widgetId } },
    ]);
    expect(merged.steps[2].keystone).toBe(true);
    expect(merged.steps[0].keystone).not.toBe(true);
  });
});

describe("preflight safety and budget rules", () => {
  const basePlan = (overrides: Partial<SessionPlan> = {}): SessionPlan =>
    ({
      id: "p",
      intent: "settle",
      intro: "Begin.",
      steps: [
        {
          kind: "witness",
          title: "Notice",
          script: ["a", "b", "c"],
          prompt: "Notice.",
          whyForYou: "For a real signal.",
          durationSeconds: 120,
          est_minutes: 2,
          params: {},
        },
        {
          kind: "journal",
          title: "Write",
          script: ["a", "b", "c"],
          prompt: "Write.",
          whyForYou: "For a real signal.",
          durationSeconds: 120,
          est_minutes: 2,
          params: {},
        },
      ],
      _meta: {},
      ...overrides,
    }) as SessionPlan;

  it("blocks rest_only as a safety verdict", () => {
    const plan = basePlan();
    plan._meta = { safety: "rest_only" };
    const result = preflightSessionPlan(plan, { mode: "sequence", budgetSeconds: 300 });
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === "safety_blocked")).toBe(true);
    // Exactly one repair, not one per duplicated rule.
    expect(result.repairs.filter((repair) => repair.id === "single")).toHaveLength(1);
  });

  it("emits one ambient repair, not two", () => {
    const plan = basePlan();
    plan._meta = { ambient: { preset: "not-a-real-preset", volume: 0.4, muted: false } };
    const result = preflightSessionPlan(plan, { mode: "sequence", budgetSeconds: 300 });
    expect(result.issues.filter((issue) => issue.code === "ambient_preset")).toHaveLength(1);
    expect(result.repairs.filter((repair) => repair.id === "ambient_default")).toHaveLength(1);
  });

  it("never reports the unreachable budget_drift rule", () => {
    for (const minutes of [4, 8, 12, 20]) {
      for (const mode of ["single", "sequence", "open"] as const) {
        const plan = basePlan();
        const result = preflightSessionPlan(plan, { mode, budgetSeconds: minutes * 60 });
        expect(result.issues.some((issue) => issue.code === "budget_drift")).toBe(false);
      }
    }
  });

  it("reports a bad preset exactly once across every budget", () => {
    for (const budgetSeconds of [180, 400, 900]) {
      const plan = basePlan();
      plan._meta = { ambient: { preset: "ghost-room", volume: 0.4, muted: false } };
      const result = preflightSessionPlan(plan, { mode: "sequence", budgetSeconds });
      expect(result.issues.filter((i) => i.code === "ambient_preset")).toHaveLength(1);
    }
  });
});