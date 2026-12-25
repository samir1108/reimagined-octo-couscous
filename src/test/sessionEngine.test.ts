import { describe, expect, it } from "vitest";
import { SESSION_FRAMEWORKS } from "@/lib/session-shell/frameworks";
import { decideSession, decisionContract } from "@/lib/session-shell/sessionEngine";

describe("session frameworks", () => {
  it("ships a closed collection of arcs with legal step ranges", () => {
    expect(SESSION_FRAMEWORKS.length).toBeGreaterThanOrEqual(100);
    expect(new Set(SESSION_FRAMEWORKS.map((f) => f.id)).size).toBe(SESSION_FRAMEWORKS.length);
    for (const f of SESSION_FRAMEWORKS) {
      expect(f.steps.min, f.id).toBeGreaterThanOrEqual(1);
      expect(f.steps.max, f.id).toBeLessThanOrEqual(24);
      expect(f.steps.min, f.id).toBeLessThanOrEqual(f.steps.max);
      expect(f.phases.length, f.id).toBeGreaterThan(1);
      expect(f.minutesPerStep, f.id).toBeGreaterThan(0);
    }
  });
});

describe("session engine decisions", () => {
  it("opens one practice when single", () => {
    const d = decideSession({ mode: "single", minutes: 12 });
    expect(d.framework.id).toBe("single_keystone");
    expect(d.steps).toBe(1);
  });

  it("honours safety over every other signal", () => {
    const d = decideSession({ intent: "deep inquiry", minutes: 30, mode: "sequence", safety: "hold" });
    expect(d.framework.id).toBe("crisis_ground");
    expect(d.mode).toBe("single");
    expect(d.framework.groundingOnly).toBe(true);
  });

  it("routes sleep, relational and inquiry intents", () => {
    expect(decideSession({ intent: "I cannot sleep", minutes: 12 }).framework.id).toBe("sleep_release");
    expect(decideSession({ intent: "repair a conflict", minutes: 12 }).framework.id).toBe("relational_repair");
    expect(decideSession({ intent: "who am i really", minutes: 18 }).framework.id).toBe("deep_inquiry");
  });

  it("does not match intent words hiding inside other words", () => {
    // "interested" contains "rest"; "myself" contains "self". Neither phrase
    // is a sleep or inquiry intent, and the intent branches must not fire.
    const interested = decideSession({ intent: "I am interested in journaling", minutes: 12 });
    expect(interested.reasons).not.toContain("intent names sleep/rest");

    const myself = decideSession({ intent: "I want to be kinder to myself", minutes: 12 });
    expect(myself.reasons).not.toContain("intent names inquiry");
  });

  it("still routes whole-word sleep and inquiry intents", () => {
    const rest = decideSession({ intent: "I need rest tonight", minutes: 12 });
    expect(rest.framework.id).toBe("sleep_release");
    expect(rest.reasons).toContain("intent names sleep/rest");

    const inquiry = decideSession({ intent: "help me inquiry into this", minutes: 18 });
    expect(inquiry.reasons).toContain("intent names inquiry");
  });

  it("scores the expanded library by intent tags", () => {
    expect(decideSession({ intent: "I feel panic and my heart is racing", minutes: 8, gate: "midday" }).framework.id).toMatch(/^anxiety_/);
    expect(decideSession({ intent: "stuck on a creative idea", minutes: 15 }).framework.id).toMatch(/^creativity_/);
  });

  it("routes gates and energy", () => {
    expect(decideSession({ gate: "morning", minutes: 12 }).framework.id).toBe("morning_threshold");
    expect(decideSession({ gate: "midday", minutes: 8 }).framework.id).toBe("midday_reset");
    expect(decideSession({ gate: "night", minutes: 12, energy: "low" }).framework.id).toBe("sleep_release");
    expect(decideSession({ gate: "night", minutes: 20, energy: "medium" }).framework.id).toBe("evening_unwind");
  });

  it("keeps step count inside both the framework and the runtime caps", () => {
    const d = decideSession({ mode: "open", minutes: 60 });
    expect(d.steps).toBeGreaterThanOrEqual(1);
    expect(d.steps).toBeLessThanOrEqual(24);
    expect(d.secondsPerStep).toBeGreaterThanOrEqual(15);
    expect(d.budgetSeconds).toBe(3600);
  });

  it("lets the reader prefer a framework", () => {
    expect(decideSession({ preferredFramework: "evening_unwind", minutes: 15 }).framework.id).toBe("evening_unwind");
  });

  it("emits a composer contract with the arc and stop path", () => {
    const contract = decisionContract(decideSession({ gate: "evening", minutes: 15 }));
    expect(contract).toContain("Framework:");
    expect(contract).toMatch(/stop/i);
    expect(contract).not.toMatch(/!/);
  });
});

describe("an explicit mode is respected", () => {
  it("a sequence request never resolves to a single-step sitting", () => {
    const d = decideSession({ mode: "sequence", intent: "I want open space and a longer sit", minutes: 12 });
    expect(d.framework.mode).toBe("sequence");
    expect(d.mode).toBe("sequence");
    expect(d.steps).toBeGreaterThanOrEqual(2);
  });

  it("a sequence request picks a sequence arc for a brain domain match, not the micro arc", () => {
    const brain = {
      action: "practice" as const,
      weakest: "focus",
      weakestDomain: "focus",
      coverage: 0.6,
      contradictions: 0,
      reason: "test",
    };
    const d = decideSession({ mode: "sequence", minutes: 12, brain });
    expect(d.framework.mode).toBe("sequence");
    expect(d.framework.id.endsWith("_micro")).toBe(false);
  });

  it("rotates the brain's weakest-domain arc day-stably", () => {
    const brain = {
      action: "practice" as const,
      weakest: "awareness",
      weakestDomain: "awareness",
      coverage: 0.8,
      contradictions: 0,
      reason: "test",
    };
    const base = decideSession({ minutes: 12, brain, brainRotation: 0 });
    const rotated = decideSession({ minutes: 12, brain, brainRotation: 3 });
    expect(rotated.framework.id).not.toBe(base.framework.id);
    expect(decideSession({ minutes: 12, brain, brainRotation: 3 }).framework.id).toBe(rotated.framework.id);
  });

  it("an explicit open request keeps the open arc even when intent asks for space", () => {
    const d = decideSession({ mode: "open", minutes: 30, intent: "open space unfold" });
    expect(d.framework.mode).toBe("open");
    expect(d.mode).toBe("open");
  });
});

