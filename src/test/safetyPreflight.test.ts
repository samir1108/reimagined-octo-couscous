import { describe, expect, it } from "vitest";

import { applyPreflightRepair, preflightSessionPlan } from "@/lib/session-shell/preflight";
import { STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import type { SessionPlan, SessionStep } from "@/lib/session-shell/types";

const DEMANDING = STEP_WIDGETS.find((w) => w.intensity >= 3)!;

/**
 * E5 — semantic safety preflight. A blocked verdict is not satisfied by shape
 * alone: every surviving step must be gentle grounding, never inquiry,
 * journaling, breath-hold or a demanding widget.
 */

function step(over: Partial<SessionStep> = {}): SessionStep {
  return {
    kind: "breathwork",
    title: "Let the breath settle",
    est_minutes: 2,
    durationSeconds: 120,
    params: { widgetId: "breath_long_exhale" },
    ...over,
  };
}

function plan(steps: SessionStep[], safety: string): SessionPlan {
  return { id: "s1", intent: "settle", intro: "Begin", steps, _meta: { safety } as SessionPlan["_meta"] };
}

const codes = (result: ReturnType<typeof preflightSessionPlan>) => result.issues.map((i) => i.code);

describe("E5 semantic safety preflight", () => {
  it("passes a gentle one-step grounding sitting under hold", () => {
    const result = preflightSessionPlan(plan([step()], "hold"), { mode: "single", budgetSeconds: 120 });
    expect(result.ok).toBe(true);
    expect(codes(result)).toContain("safety_rest");
    expect(codes(result)).not.toContain("safety_non_grounding");
  });

  it("flags an inquiry or reflection step under hold even when it is the only step", () => {
    const inquiry = step({ kind: "reflection", title: "Fact or story", params: { widgetId: "mind_fact_story" } });
    const result = preflightSessionPlan(plan([inquiry], "hold"), { mode: "single", budgetSeconds: 120 });
    expect(result.ok).toBe(false);
    expect(codes(result)).toContain("safety_non_grounding");
    expect(result.repairs.some((r) => r.id === "single")).toBe(true);
  });

  it("flags a demanding widget even when the step kind looks gentle", () => {
    const demanding = step({ kind: "breathwork", params: { widgetId: DEMANDING.id } });
    const result = preflightSessionPlan(plan([demanding], "rest_only"), { mode: "single", budgetSeconds: 120 });
    expect(result.ok).toBe(false);
    expect(codes(result)).toContain("safety_non_grounding");
  });

  it("repairs a held sequence by keeping its grounding step, not its journal", () => {
    const journal = step({ kind: "journal", title: "Write", params: { widgetId: "write_one_line" } });
    const safe = step({ kind: "breathwork", title: "Breathe", params: { widgetId: "breath_long_exhale" } });
    const blocked = plan([journal, safe], "hold");
    const first = preflightSessionPlan(blocked, { mode: "sequence", budgetSeconds: 240 });
    expect(first.ok).toBe(false);
    const repaired = applyPreflightRepair(blocked, "single", { mode: "sequence", budgetSeconds: 240 });
    expect(repaired.plan.steps).toHaveLength(1);
    expect(repaired.plan.steps[0].params?.widgetId).toBe("breath_long_exhale");
    expect(repaired.mode).toBe("single");
    const after = preflightSessionPlan(repaired.plan, { mode: repaired.mode, budgetSeconds: 240 });
    expect(codes(after)).not.toContain("safety_non_grounding");
    expect(codes(after)).not.toContain("safety_blocked");
  });

  it("lets a multi-step crisis grounding plan pass while flagging non-grounding content in it", () => {
    const two = [
      step({ kind: "breathwork", title: "Breathe", params: { widgetId: "breath_long_exhale" }, durationSeconds: 120 }),
      step({ kind: "body_scan", title: "Feel the floor", params: { widgetId: "body_scan_sensation" }, durationSeconds: 180 }),
    ];
    const good = preflightSessionPlan(plan(two, "crisis"), { mode: "sequence", budgetSeconds: 300 });
    expect(codes(good)).not.toContain("safety_non_grounding");
    expect(codes(good)).not.toContain("safety_blocked");

    const mixed = [two[0], step({ kind: "reflection", title: "Inquire", params: { widgetId: "mind_fact_story" }, durationSeconds: 180 })];
    const bad = preflightSessionPlan(plan(mixed, "crisis"), { mode: "sequence", budgetSeconds: 300 });
    expect(bad.ok).toBe(false);
    expect(codes(bad)).toContain("safety_non_grounding");
    const repaired = applyPreflightRepair(plan(mixed, "crisis"), "single", { mode: "sequence", budgetSeconds: 300 });
    expect(repaired.plan.steps).toHaveLength(1);
    expect(repaired.plan.steps[0].params?.widgetId).toBe("breath_long_exhale");
    expect(preflightSessionPlan(repaired.plan, { mode: repaired.mode, budgetSeconds: 300 }).ok).toBe(true);
  });

  it("does not impose single-step shape on a crisis grounding plan", () => {
    const two = [
      step({ kind: "breathwork", title: "Breathe", params: { widgetId: "breath_long_exhale" }, durationSeconds: 120 }),
      step({ kind: "body_scan", title: "Feel the floor", params: { widgetId: "body_scan_sensation" }, durationSeconds: 180 }),
    ];
    const result = preflightSessionPlan(plan(two, "crisis"), { mode: "sequence", budgetSeconds: 300 });
    expect(codes(result)).not.toContain("safety_blocked");
  });
});
