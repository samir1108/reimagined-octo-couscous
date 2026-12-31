import { describe, expect, it } from "vitest";
import {
  EMPTY_PRACTICE,
  doseForPractice,
  masteryOf,
  observePractice,
  readinessFor,
} from "@/lib/intelligence/practice";

const AT = "2026-12-31T10:00:00.000Z";

function feed(quality: number, n: number, id = "body_scan") {
  let state = EMPTY_PRACTICE;
  for (let i = 0; i < n; i += 1) {
    state = observePractice(state, { practiceId: id, quality, at: AT });
  }
  return state;
}

describe("BKT-lite mastery wired into practice (F14)", () => {
  it("a good sitting raises mastery probability, a poor one lowers it", () => {
    const afterGood = observePractice(EMPTY_PRACTICE, { practiceId: "body_scan", quality: 0.9, at: AT });
    const afterBad = observePractice(EMPTY_PRACTICE, { practiceId: "body_scan", quality: 0.1, at: AT });
    expect(masteryOf(afterGood, "body_scan").mastery).toBeGreaterThan(
      masteryOf(afterBad, "body_scan").mastery,
    );
    expect(masteryOf(afterGood, "body_scan").mastery).toBeGreaterThan(
      masteryOf(EMPTY_PRACTICE, "body_scan").mastery,
    );
  });

  it("repeated successes push mastery high; unknown practice stays at prior", () => {
    expect(masteryOf(feed(0.9, 8), "body_scan").mastery).toBeGreaterThan(0.8);
    expect(masteryOf(feed(0.1, 8), "body_scan").mastery).toBeLessThan(0.3);
    expect(masteryOf(EMPTY_PRACTICE, "unknown").mastery).toBeLessThan(0.2);
  });

  it("mastery nudges readiness (beginner easier fit than master)", () => {
    const beginner = feed(0.9, 1);
    const master = feed(0.9, 12);
    const ctx = { energy: "medium" as const, minutes: 20 };
    expect(readinessFor(master, "body_scan", ctx)).toBeGreaterThan(
      readinessFor(beginner, "body_scan", ctx),
    );
  });

  it("doseForPractice shortens a new practice and deepens a mastered one", () => {
    const fresh = doseForPractice(EMPTY_PRACTICE, "body_scan", { minutes: 20 });
    expect(fresh.factor).toBe(0.7);
    expect(fresh.minutes).toBeLessThan(20);
    expect(fresh.reason).toContain("new practice");

    const master = doseForPractice(feed(0.9, 12), "body_scan", { minutes: 20 });
    expect(master.factor).toBe(1.15);
    expect(master.minutes).toBeGreaterThan(20);
    expect(master.reason).toContain("mastered");

    // never exceeds the caller's window when shortening
    expect(doseForPractice(EMPTY_PRACTICE, "body_scan", { minutes: 3 }).minutes).toBeGreaterThanOrEqual(2);
  });
});
