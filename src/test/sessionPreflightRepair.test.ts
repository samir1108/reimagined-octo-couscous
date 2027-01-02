import { describe, expect, it } from "vitest";
import { preflightSessionPlan, repairSessionPlan } from "@/lib/session-shell/preflight";
import type { SessionPlan, SessionStep } from "@/lib/session-shell/types";

function step(overrides: Partial<SessionStep> = {}): SessionStep {
  return {
    kind: "practice",
    title: "Observe",
    prompt: "Let it be seen.",
    est_minutes: 2,
    durationSeconds: 120,
    params: { family: "stillness", widgetId: "open_observation_attention" },
    ...overrides,
  };
}

function plan(steps: SessionStep[], meta: SessionPlan["_meta"] = {}): SessionPlan {
  return { id: "s1", intent: "settle", intro: "Begin", steps, _meta: meta };
}

describe("repairSessionPlan", () => {
  it("rescues a plan with several simultaneous failures", () => {
    const broken = plan(
      [
        step({ title: "Done!", prompt: "You failed — beat your streak!", durationSeconds: 900 }),
        step({
          title: "Broken",
          durationSeconds: 900,
          params: { widgetId: "not_a_real_widget" },
        }),
        step({ durationSeconds: 900 }),
      ],
      { mode: "sequence" },
    );

    // The raw preflight fails.
    expect(preflightSessionPlan(broken, { mode: "sequence", budgetSeconds: 300 }).ok).toBe(false);

    const repaired = repairSessionPlan(broken, { mode: "sequence", budgetSeconds: 300 });
    expect(repaired.preflight.ok).toBe(true);
    expect(repaired.plan.steps.length).toBeGreaterThan(0);
    expect(repaired.plan.steps.every((s) => s.durationSeconds > 0)).toBe(true);
  });

  it("turns a safety-held plan into a single grounding practice", () => {
    const held = plan(
      [step({ kind: "journal", title: "Write" }), step({ kind: "journal", title: "Write more" })],
      { safety: "hold" },
    );

    const repaired = repairSessionPlan(held, { mode: "sequence", budgetSeconds: 300 });
    expect(repaired.preflight.ok).toBe(true);
    expect(repaired.plan.steps).toHaveLength(1);
  });

  it("never ships nothing: an unrepairable plan gets a safe fallback", () => {
    const hopeless = plan([], { mode: "single" });
    const repaired = repairSessionPlan(hopeless, { mode: "single", budgetSeconds: 300 });
    expect(repaired.plan.steps.length).toBeGreaterThanOrEqual(1);
    expect(repaired.preflight.ok).toBe(true);
  });

  it("leaves a healthy plan untouched", () => {
    const good = plan([step({ durationSeconds: 120 })], { mode: "single" });
    const repaired = repairSessionPlan(good, { mode: "single", budgetSeconds: 120 });
    expect(repaired.preflight.ok).toBe(true);
    expect(repaired.repaired).toBe(false);
    expect(repaired.plan.steps).toHaveLength(1);
  });
});
