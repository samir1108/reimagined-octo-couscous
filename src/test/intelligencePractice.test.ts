import { describe, expect, it } from "vitest";

import {
  EMPTY_PRACTICE,
  MAX_LEVEL,
  MIN_LEVEL,
  establishedPractices,
  masteryOf,
  observePractice,
  readinessFor,
  regressedPractices,
  strongestPractice,
  type PracticeState,
} from "@/lib/intelligence/practice";

const obs = (practiceId: string, quality: number, at = "2026-12-01T09:00:00Z") => ({ practiceId, quality, at });

function feed(quality: number, n: number, practiceId = "body_scan"): PracticeState {
  let state = EMPTY_PRACTICE;
  for (let i = 0; i < n; i += 1) state = observePractice(state, obs(practiceId, quality));
  return state;
}

describe("capability rises slowly", () => {
  it("starts at the floor and does not jump a whole level in one sitting", () => {
    const one = observePractice(EMPTY_PRACTICE, obs("body_scan", 1));
    expect(one.practices.body_scan.level).toBeGreaterThan(MIN_LEVEL);
    expect(one.practices.body_scan.level).toBeLessThan(MIN_LEVEL + 1);
  });

  it("climbs with repeated good sittings but never past the ceiling", () => {
    const state = feed(1, 60);
    expect(state.practices.body_scan.level).toBe(MAX_LEVEL);
  });

  it("never falls on a single poor sitting", () => {
    const established = feed(0.9, 10);
    const before = established.practices.body_scan.level;
    const after = observePractice(established, obs("body_scan", 0.1)).practices.body_scan.level;
    expect(after).toBeGreaterThanOrEqual(MIN_LEVEL);
    expect(before - after).toBeLessThanOrEqual(0.06);
  });

  it("tracks sittings and mean quality", () => {
    const state = feed(0.8, 4);
    expect(state.practices.body_scan.sittings).toBe(4);
    expect(masteryOf(state, "body_scan").meanQuality).toBeCloseTo(0.8, 2);
  });
});

describe("mastery", () => {
  it("is not established until it is backed by repetition", () => {
    expect(masteryOf(feed(0.9, 2), "body_scan").established).toBe(false);
    expect(masteryOf(feed(0.9, 3), "body_scan").established).toBe(true);
  });

  it("reports the floor for a practice never done", () => {
    expect(masteryOf(EMPTY_PRACTICE, "unknown")).toMatchObject({ level: MIN_LEVEL, sittings: 0, established: false });
  });

  it("marks a practice as regressed once its level fell after rising", () => {
    let state = feed(0.9, 6);
    for (let i = 0; i < 5; i += 1) state = observePractice(state, obs("body_scan", 0.1));
    expect(regressedPractices(state)).toContain("body_scan");
  });
});

describe("readiness is about now, not capability", () => {
  it("is higher at higher energy, all else equal", () => {
    const state = feed(0.8, 3);
    expect(readinessFor(state, "body_scan", { energy: "high", minutes: 20 }))
      .toBeGreaterThan(readinessFor(state, "body_scan", { energy: "low", minutes: 20 }));
  });

  it("is higher with more time, all else equal", () => {
    const state = feed(0.8, 3);
    expect(readinessFor(state, "body_scan", { energy: "medium", minutes: 20 }))
      .toBeGreaterThan(readinessFor(state, "body_scan", { energy: "medium", minutes: 2 }));
  });

  it("uses the weaker constraint, not the average", () => {
    // Plenty of energy but almost no time is not suitable.
    const state = feed(0.8, 3);
    expect(readinessFor(state, "body_scan", { energy: "high", minutes: 1 })).toBeLessThan(0.3);
  });

  it("keeps readiness inside 0–1", () => {
    const state = feed(1, 40);
    for (const energy of ["low", "medium", "high"] as const) {
      for (const minutes of [0, 5, 60]) {
        const value = readinessFor(state, "body_scan", { energy, minutes });
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe("the strongest practice", () => {
  it("names the most developed established practice", () => {
    let state = feed(0.9, 6, "breath");
    for (let i = 0; i < 3; i += 1) state = observePractice(state, obs("body_scan", 0.8));
    expect(establishedPractices(state)).toEqual(expect.arrayContaining(["breath", "body_scan"]));
    expect(strongestPractice(state)).toBe("breath");
  });

  it("names nothing when no practice is established", () => {
    expect(strongestPractice(feed(0.9, 1))).toBeNull();
  });
});