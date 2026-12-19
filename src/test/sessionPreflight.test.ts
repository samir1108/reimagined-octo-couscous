import { describe, expect, it } from "vitest";
import {
  budgetWindow,
  clampStepsToMode,
  deriveSessionMode,
  fitsBudget,
  planSeconds,
} from "@/lib/session-shell/sessionMode";
import {
  applyPreflightRepair,
  preflightSessionPlan,
} from "@/lib/session-shell/preflight";
import type { SessionPlan, SessionStep } from "@/lib/session-shell/types";

function step(overrides: Partial<SessionStep> = {}): SessionStep {
  return {
    kind: "practice",
    title: "Observe",
    est_minutes: 2,
    durationSeconds: 120,
    params: { family: "stillness", widgetId: "open_observation_attention" },
    ...overrides,
  };
}

function plan(steps: SessionStep[], meta: SessionPlan["_meta"] = {}): SessionPlan {
  return { id: "s1", intent: "settle", intro: "Begin", steps, _meta: meta };
}

describe("session modes", () => {
  it("derives mode from step count", () => {
    expect(deriveSessionMode(1)).toBe("single");
    expect(deriveSessionMode(5)).toBe("sequence");
    expect(deriveSessionMode(9)).toBe("open");
  });

  it("clamps to the mode ceiling without inventing steps", () => {
    const steps = Array.from({ length: 9 }, () => step());
    expect(clampStepsToMode(steps, "single")).toHaveLength(1);
    expect(clampStepsToMode(steps, "sequence")).toHaveLength(7);
    expect(clampStepsToMode(steps, "open")).toHaveLength(9);
  });

  it("keeps the keystone when collapsing to one practice", () => {
    const steps = [step({ title: "Arrival" }), step({ title: "Taste", keystone: true }), step({ title: "Close" })];
    const single = clampStepsToMode(steps, "single");
    expect(single).toHaveLength(1);
    expect(single[0].title).toBe("Taste");
  });

  it("keeps the time contract inside ±10%", () => {
    expect(budgetWindow(600)).toEqual({ min: 540, max: 660 });
    expect(fitsBudget([step({ durationSeconds: 600 })], 600)).toBe(true);
    expect(fitsBudget([step({ durationSeconds: 700 })], 600)).toBe(false);
    expect(planSeconds([step({ durationSeconds: 120 }), step({ durationSeconds: 180 })])).toBe(300);
  });
});

describe("preflight", () => {
  it("passes a single-practice sitting", () => {
    const result = preflightSessionPlan(plan([step()]), { mode: "single", budgetSeconds: 120 });
    expect(result.ok).toBe(true);
    expect(result.mode).toBe("single");
    expect(result.totalSeconds).toBe(120);
  });

  it("passes a real sequence", () => {
    const result = preflightSessionPlan(
      plan([step(), step({ durationSeconds: 180 }), step({ durationSeconds: 240 })]),
      { mode: "sequence", budgetSeconds: 540 },
    );
    expect(result.ok).toBe(true);
  });

  it("flags a sequence that is secretly one practice", () => {
    const result = preflightSessionPlan(plan([step()]), { mode: "sequence", budgetSeconds: 120 });
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === "mode_too_few")).toBe(true);
    expect(result.repairs.some((repair) => repair.id === "single")).toBe(true);
  });

  it("flags a single sitting carrying extra steps", () => {
    const result = preflightSessionPlan(plan([step(), step()]), { mode: "single", budgetSeconds: 240 });
    expect(result.ok).toBe(false);
    expect(result.repairs.some((repair) => repair.id === "trim")).toBe(true);
  });

  it("rejects an empty sitting", () => {
    const result = preflightSessionPlan(plan([]), { mode: "single" });
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === "empty")).toBe(true);
  });

  it("rejects unopenable steps", () => {
    const bad = step({ params: { widgetId: "does_not_exist" } });
    const result = preflightSessionPlan(plan([bad]), { mode: "single", budgetSeconds: 120 });
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === "unresolved_step")).toBe(true);
    expect(result.repairs.some((repair) => repair.id === "drop_invalid")).toBe(true);
  });

  it("rejects a malformed composed spec instead of falling back silently", () => {
    const bad = step({ params: { widgetSpec: { version: 9, blocks: [] } } });
    const result = preflightSessionPlan(plan([bad]), { mode: "single", budgetSeconds: 120 });
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === "invalid_spec")).toBe(true);
  });

  it("honours the time contract", () => {
    const result = preflightSessionPlan(plan([step({ durationSeconds: 900 })]), {
      mode: "single",
      budgetSeconds: 300,
    });
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === "over_budget")).toBe(true);
    expect(result.repairs.some((repair) => repair.id === "shorten")).toBe(true);
  });

  it("lets safety override the shape", () => {
    const result = preflightSessionPlan(plan([step(), step()], { safety: "hold" }), {
      mode: "sequence",
      budgetSeconds: 240,
    });
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === "safety_blocked")).toBe(true);
    expect(result.repairs.some((repair) => repair.id === "single")).toBe(true);
  });

  it("is satisfied by an already rest-shaped sitting under a hold", () => {
    const result = preflightSessionPlan(plan([step()], { safety: "hold" }), {
      mode: "single",
      budgetSeconds: 120,
    });
    expect(result.ok).toBe(true);
    expect(result.issues.some((issue) => issue.code === "safety_rest")).toBe(true);
  });

  it("clears its own safety repair: single after blocked passes on re-check", () => {
    const held = plan([step(), step()], { safety: "rest_only" });
    const shaped = applyPreflightRepair(held, "single", { mode: "sequence" });
    const result = preflightSessionPlan(shaped.plan, { mode: "single", budgetSeconds: 120 });
    expect(result.ok).toBe(true);
    expect(shaped.plan._meta?.safety).toBe("rest_only");
  });

  it("rejects copy that breaks the tone rules", () => {
    const result = preflightSessionPlan(plan([step({ title: "Crush your streak!" })]), {
      mode: "single",
      budgetSeconds: 120,
    });
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === "copy_violation")).toBe(true);
  });
});

describe("preflight repairs", () => {
  it("trims to the mode ceiling and downgrades back to single", () => {
    const shaped = applyPreflightRepair(plan([step(), step(), step()]), "trim", { mode: "single" });
    expect(shaped.plan.steps).toHaveLength(1);
    expect(shaped.mode).toBe("single");
  });

  it("cuts to a single complete practice", () => {
    const shaped = applyPreflightRepair(plan([step(), step(), step()]), "single", { mode: "sequence" });
    expect(shaped.plan.steps).toHaveLength(1);
    expect(shaped.mode).toBe("single");
  });

  it("drops steps that cannot open", () => {
    const good = step();
    const bad = step({ params: { widgetId: "does_not_exist" } });
    const shaped = applyPreflightRepair(plan([good, bad]), "drop_invalid", { mode: "sequence" });
    expect(shaped.plan.steps).toHaveLength(1);
  });

  it("strips a malformed spec so the family practice can open", () => {
    const bad = step({ params: { family: "stillness", widgetSpec: { version: 9 } } });
    const shaped = applyPreflightRepair(plan([bad]), "simplify_spec", { mode: "single" });
    const params = shaped.plan.steps[0].params as Record<string, unknown>;
    expect(params.widgetSpec).toBeUndefined();
  });

  it("shortens the last step to honour the time", () => {
    const shaped = applyPreflightRepair(
      plan([step({ durationSeconds: 600 }), step({ durationSeconds: 600 })]),
      "shorten",
      { mode: "sequence", budgetSeconds: 600 },
    );
    expect(planSeconds(shaped.plan.steps)).toBeLessThanOrEqual(660);
  });
});

describe("session plan mode", () => {
  it("carries mode and budget on the plan meta", () => {
    const withMeta = plan([step()], { mode: "single", budgetSeconds: 120 });
    expect(withMeta._meta?.mode).toBe("single");
    expect(withMeta._meta?.budgetSeconds).toBe(120);
  });

  it("carries the room on the plan meta", () => {
    const withMeta = plan([step()], {
      mode: "single",
      budgetSeconds: 120,
      ambient: { preset: "forest", volume: 0.35, muted: false },
    });
    expect(withMeta._meta?.ambient?.preset).toBe("forest");
    expect(withMeta._meta?.ambient?.muted).toBe(false);
  });

  it("carries the energy the reader reported, so a recomposition asks for the same body", () => {
    const original = plan([step(), step()], {
      mode: "single",
      budgetSeconds: 120,
      energy: "low",
    });
    expect(original._meta?.energy).toBe("low");
  });
});

describe("energy survives a preflight repair", () => {
  it("keeps the reading on the repaired plan", () => {
    const shaped = applyPreflightRepair(
      plan([step(), step()], { mode: "single", budgetSeconds: 120, energy: "high" }),
      "trim",
      { mode: "single" },
    );
    expect(shaped.plan._meta?.energy).toBe("high");
  });

  it("does not invent a reading when the reader gave none", () => {
    const shaped = applyPreflightRepair(plan([step()], { mode: "single" }), "single", {
      mode: "single",
    });
    expect(shaped.plan._meta?.energy ?? null).toBeNull();
  });
});

describe("ambient preflight", () => {
  it("flags a room the engine cannot open, without failing the sitting", () => {
    const result = preflightSessionPlan(
      plan([step()], { mode: "single", budgetSeconds: 120, ambient: { preset: "void", volume: 0.3, muted: false } }),
      { mode: "single", budgetSeconds: 120 },
    );
    expect(result.ok).toBe(true);
    expect(result.issues.some((issue) => issue.code === "ambient_preset")).toBe(true);
    expect(result.repairs.some((repair) => repair.id === "ambient_default")).toBe(true);
  });

  it("repairs an unknown room to a real atmosphere", () => {
    const shaped = applyPreflightRepair(
      plan([step()], { mode: "single", ambient: { preset: "void", volume: 0.3, muted: false } }),
      "ambient_default",
      { mode: "single" },
    );
    expect(shaped.plan._meta?.ambient?.preset).toBe("forest");
    expect(shaped.plan._meta?.ambient?.volume).toBe(0.3);
  });
});

describe("preflight repairs that used to hard-fail", () => {
  it("a copy violation offers and applies a clean_copy repair", () => {
    const banned = plan([step({ title: "You failed again! Level up your streak!" })], {
      mode: "single",
    });
    const result = preflightSessionPlan(banned, { mode: "single", budgetSeconds: 120 });
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.code === "copy_violation")).toBe(true);
    expect(result.repairs.some((r) => r.id === "clean_copy")).toBe(true);

    const repaired = applyPreflightRepair(banned, "clean_copy", { mode: "single" });
    expect(repaired.plan.steps[0].title).not.toMatch(/!|streak|level up|failed/i);
    const recheck = preflightSessionPlan(repaired.plan, { mode: "single", budgetSeconds: 120 });
    expect(recheck.ok).toBe(true);
  });

  it("shorten never drops the closer while more than one step remains", () => {
    // 3 steps x 300s = 900s, budget 600s → over by 300s; shaving spare keeps all 3.
    const steps = [
      step({ title: "Open", durationSeconds: 300 }),
      step({ title: "Middle", durationSeconds: 300 }),
      step({ title: "Close", durationSeconds: 300 }),
    ];
    const shaped = applyPreflightRepair(plan(steps, { mode: "sequence" }), "shorten", {
      mode: "sequence",
      budgetSeconds: 600,
    });
    expect(shaped.plan.steps[shaped.plan.steps.length - 1].title).toBe("Close");
    expect(planSeconds(shaped.plan.steps)).toBeLessThanOrEqual(budgetWindow(600).max);
  });

  it("holds the safety single repair to a grounding kind", () => {
    const steps = [
      step({ kind: "witness", title: "Witness" }),
      step({ kind: "breathwork", title: "Breathe" }),
    ];
    const shaped = applyPreflightRepair(plan(steps, { mode: "sequence", safety: "hold" }), "single", {
      mode: "sequence",
    });
    expect(shaped.plan.steps).toHaveLength(1);
    expect(shaped.plan.steps[0].kind).toBe("breathwork");
  });
});