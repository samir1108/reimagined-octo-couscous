import { describe, expect, it } from "vitest";

import {
  ALL_WAYS,
  FOUNDATION_WAYS,
  SHIVA_WAYS,
  WAY_FAMILY_LABELS,
  applyWayToPlan,
  getWay,
  observationBaselineSeconds,
  pickWay,
  waysByFamily,
} from "@/lib/session/universe/ways";
import { consciousSessionToPlan } from "@/lib/session/universe/plan";
import { getUniverseSession } from "@/lib/session/universe/expand";
import { preflightSessionPlan } from "@/lib/session-shell/preflight";

describe("118 Ways stream", () => {
  it("contains Shiva's 112 + Foundation 6 = 118 ways, all unique", () => {
    expect(SHIVA_WAYS).toHaveLength(112);
    expect(FOUNDATION_WAYS).toHaveLength(6);
    expect(ALL_WAYS).toHaveLength(118);
    expect(new Set(ALL_WAYS.map((w) => w.id)).size).toBe(118);
    expect(SHIVA_WAYS.every((w) => w.stream === "shiva")).toBe(true);
    expect(FOUNDATION_WAYS.every((w) => w.stream === "foundation")).toBe(true);
  });

  it("groups Shiva's 112 into 10 families", () => {
    const families = new Set(SHIVA_WAYS.map((w) => w.family));
    expect(families.size).toBe(10);
    expect(families.has("foundation")).toBe(false);
    for (const family of families) {
      expect(waysByFamily(family).length).toBeGreaterThanOrEqual(10);
      expect(WAY_FAMILY_LABELS[family]).toBeTruthy();
    }
  });

  it("every way carries a practice, a mirror prompt and a carry line", () => {
    for (const way of ALL_WAYS) {
      expect(way.title.length, way.id).toBeGreaterThan(3);
      expect(way.practice.length, way.id).toBeGreaterThan(20);
      expect(way.mirrorPrompt.length, way.id).toBeGreaterThan(8);
      expect(way.carryLine.length, way.id).toBeGreaterThan(10);
      expect(way.practice, way.id).not.toMatch(/!|streak|diagnos/i);
      expect(getWay(way.id)?.title).toBe(way.title);
    }
  });

  it("picks deterministically and respects the domain", () => {
    const a = pickWay({ domain: "breath", yogaPath: "raja", seed: "seed-1" });
    const b = pickWay({ domain: "breath", yogaPath: "raja", seed: "seed-1" });
    expect(a.id).toBe(b.id);
    expect(a.domain).toBe("breath");
    expect(pickWay({ domain: "no_such_domain" as never, seed: "x" })).toBeTruthy();
  });

  it("computes the 10% observation baseline inside safe bounds", () => {
    expect(observationBaselineSeconds(0)).toBe(30);
    expect(observationBaselineSeconds(120)).toBe(30);
    expect(observationBaselineSeconds(600)).toBe(60);
    expect(observationBaselineSeconds(1200)).toBe(120);
    expect(observationBaselineSeconds(3600)).toBe(180);
  });

  it("applies one way to a universe plan without changing widgets, step count or total seconds", () => {
    const session = getUniverseSession("CS-OBS-001-wk-i-gu");
    expect(session).toBeTruthy();
    const base = consciousSessionToPlan(session!);
    const way = pickWay({ domain: session!.classification.domain, seed: session!.id });
    const plan = applyWayToPlan(base, way, session);

    expect(plan.steps).toHaveLength(base.steps.length);
    expect(plan.steps.map((s) => (s.params as { widgetId?: string })?.widgetId)).toEqual(
      base.steps.map((s) => (s.params as { widgetId?: string })?.widgetId),
    );
    const sum = (steps: typeof base.steps) => steps.reduce((n, s) => n + (s.durationSeconds ?? 0), 0);
    expect(sum(plan.steps)).toBe(sum(base.steps));
    expect(plan._meta?.wayId).toBe(way.id);
    expect(plan._meta?.wayTitle).toBe(way.title);
    expect(plan._meta?.wayStream).toBe(way.stream);
    expect(plan._meta?.mirrorPrompt).toBe(way.mirrorPrompt);
    expect(plan._meta?.carryLine).toBe(way.carryLine);
    expect(plan._meta?.observationBaselineSeconds).toBe(
      observationBaselineSeconds(sum(base.steps)),
    );
    expect(plan.steps[0].title).toContain("10% observation");
    expect(plan.steps.some((s) => s.title.startsWith("Way: "))).toBe(true);
    expect(plan.steps.some((s) => s.script?.includes(way.mirrorPrompt))).toBe(true);
    expect(plan.steps[plan.steps.length - 1].script?.includes(way.carryLine)).toBe(true);

    const check = preflightSessionPlan(plan);
    expect(check.ok, check.issues.map((i) => i.code).join(",")).toBe(true);
  });
});
