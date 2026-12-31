import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  adaptRemainingSteps,
  clearResumeCursor,
  loadResumeCursor,
  saveResumeCursor,
  type KeyValueStorage,
} from "@/lib/session-shell/sessionContinuity";
import type { SessionPlan } from "@/lib/session-shell/types";

function memoryStorage(): KeyValueStorage {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
}

const PLAN = {
  id: "plan-1",
  intent: "settle",
  intro: "intro",
  steps: [
    { kind: "breath", title: "Arrive", est_minutes: 2, params: { intensity: 3 } },
    { kind: "reflection", title: "Explore", est_minutes: 3, params: { intensity: 3 } },
    { kind: "integration", title: "Close", est_minutes: 2, params: { intensity: 2 }, keystone: true },
  ],
} as unknown as SessionPlan;

describe("session resumability (F21)", () => {
  it("saves, loads and clears a resume cursor per user + session", () => {
    const store = memoryStorage();
    expect(saveResumeCursor("u1", "s1", { planId: "plan-1", stepIndex: 1, elapsedSeconds: 62 }, store)).toBe(true);
    const cursor = loadResumeCursor("u1", "s1", store);
    expect(cursor).toMatchObject({ sessionId: "s1", planId: "plan-1", stepIndex: 1, elapsedSeconds: 62 });
    expect(loadResumeCursor("u1", "other", store)).toBeNull();
    clearResumeCursor("u1", "s1", store);
    expect(loadResumeCursor("u1", "s1", store)).toBeNull();
  });

  it("never throws on bad storage or corrupt data", () => {
    const bad: KeyValueStorage = {
      getItem: () => "not-json",
      setItem: () => { throw new Error("quota"); },
      removeItem: () => { throw new Error("x"); },
    };
    expect(loadResumeCursor("u1", "s1", bad)).toBeNull();
    expect(saveResumeCursor("u1", "s1", { planId: "p", stepIndex: 0, elapsedSeconds: 0 }, bad)).toBe(false);
    expect(loadResumeCursor("u1", "s1", null)).toBeNull();
  });
});

describe("mid-session adaptation (F21)", () => {
  it("low energy softens only remaining steps and never touches completed ones", () => {
    const { plan, changed, reasons } = adaptRemainingSteps(PLAN, { stepIndex: 1, energy: "low" });
    expect(changed).toBe(true);
    expect((plan.steps[0].params as Record<string, unknown>).intensity).toBe(3);
    expect((plan.steps[1].params as Record<string, unknown>).intensity).toBe(1);
    expect((plan.steps[2].params as Record<string, unknown>).intensity).toBe(1);
    expect(reasons.some((r) => r.includes("low energy"))).toBe(true);
    expect(plan.steps).toHaveLength(3);
  });

  it("strong reflection slows the closing step; repeated skips mark later optional", () => {
    const reflected = adaptRemainingSteps(PLAN, { stepIndex: 1, strongReflection: true });
    expect(reflected.plan.steps[2].whyForYou).toContain("Take your time");
    const skipped = adaptRemainingSteps(PLAN, { stepIndex: 1, skippedCount: 2 });
    expect(skipped.plan.steps[1].optional).toBe(true);
    expect(skipped.plan.steps[2].optional).toBeUndefined();
    expect(skipped.plan.steps[0].optional).toBeUndefined();
  });

  it("is a no-op without signals", () => {
    const res = adaptRemainingSteps(PLAN, { stepIndex: 1 });
    expect(res.changed).toBe(false);
    expect(res.plan).toBe(PLAN);
  });

  it("resume cursor is wired into the live session shell", () => {
    const shell = readFileSync(
      resolve(process.cwd(), "src/components/session-shell/GuidedFlowShell.tsx"),
      "utf8",
    );
    expect(shell).toContain("saveResumeCursor");
    expect(shell).toContain("clearResumeCursor");
  });
});
