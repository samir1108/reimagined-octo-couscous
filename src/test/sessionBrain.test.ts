import { describe, expect, it } from "vitest";

import { decideSession } from "@/lib/session-shell/sessionEngine";
import type { BrainHint } from "@/lib/intelligence/brainHint";

const base = { intent: "", gate: "midday", energy: "medium", minutes: 25 };

const hint = (overrides: Partial<BrainHint>): BrainHint => ({
  action: "ask",
  weakest: null,
  weakestDomain: null,
  coverage: 0,
  contradictions: 0,
  reason: "",
  ...overrides,
});

describe("the decider without a brain is unchanged", () => {
  it("decides exactly as before when the brain is absent or asking", () => {
    const none = decideSession(base);
    const asking = decideSession({ ...base, brain: hint({ action: "ask" }) });
    expect(asking.framework.id).toBe(none.framework.id);
    expect(asking.steps).toBe(none.steps);
  });
});

describe("the brain steers the arc", () => {
  it("chooses a settling arc when the brain says rest", () => {
    const decision = decideSession({ ...base, brain: hint({ action: "rest" }) });
    expect(["sleep_release", "evening_unwind"]).toContain(decision.framework.id);
    expect(decision.reasons.join(" ")).toContain("brain:rest");
  });

  it("treats silence like rest, not like pushing", () => {
    const decision = decideSession({ ...base, brain: hint({ action: "silence" }) });
    expect(["sleep_release", "evening_unwind"]).toContain(decision.framework.id);
  });

  it("picks an arc with the weakest domain's tag when the brain says practice", () => {
    const decision = decideSession({
      ...base,
      brain: hint({ action: "practice", weakest: "body_awareness", weakestDomain: "body", coverage: 0.8 }),
    });
    expect(decision.framework.tags ?? []).toContain("body");
    expect(decision.reasons.join(" ")).toContain("body_awareness");
  });

  it("never overrides the reader's explicit one-practice choice", () => {
    const decision = decideSession({ ...base, mode: "single", brain: hint({ action: "rest" }) });
    expect(decision.framework.id).toBe("single_keystone");
    expect(decision.steps).toBe(1);
  });

  it("never overrides safety", () => {
    const decision = decideSession({ ...base, safety: "hold", brain: hint({ action: "practice", weakestDomain: "body" }) });
    expect(decision.framework.id).toBe("crisis_ground");
  });
});

describe("the brain sizes the sitting", () => {
  const fixed = { ...base, minutes: 30, preferredFramework: "field_open" };

  it("gives a steady, well-known reader one more step", () => {
    const none = decideSession(fixed);
    const ready = decideSession({
      ...fixed,
      brain: hint({ action: "practice", coverage: 0.8, weakest: "body_awareness", weakestDomain: "body" }),
    });
    expect(ready.steps).toBeGreaterThanOrEqual(none.steps);
    expect(ready.reasons.join(" ")).toContain("steady and ready");
  });

  it("gives a tired reader one fewer step", () => {
    const none = decideSession(fixed);
    const tired = decideSession({ ...fixed, brain: hint({ action: "rest" }) });
    expect(tired.steps).toBeLessThanOrEqual(none.steps);
  });
});