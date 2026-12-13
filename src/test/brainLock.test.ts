import { describe, expect, it } from "vitest";

import {
  brainRests,
  describeBrainLock,
  shapeBrainLock,
  trimToCeiling,
  type BrainLockHint,
} from "@/supabase/_shared/brain-lock";

/**
 * The brain's reading is the one thing the composer may not override.
 *
 * Before this, the composer knew gate, energy and intent — never what the Twin
 * had actually concluded. A reader the brain decided to rest still received a
 * printable arc, and the model had no way to know it was contradicting the
 * engine that handed it the skeleton.
 */

const PRACTICE: BrainLockHint = { action: "practice", weakest: "body_awareness", coverage: 0.8 };
const REST: BrainLockHint = { action: "rest", reason: "Energy is low and stress reads high.", coverage: 0.4 };
const SILENCE: BrainLockHint = { action: "silence", reason: "The body reads differently every time.", coverage: 0.5 };
const ASK: BrainLockHint = { action: "ask", reason: "Not enough has been observed yet.", coverage: 0.1 };

describe("what counts as the brain resting the reader", () => {
  it("rests on rest, silence, ask and nothing", () => {
    expect(brainRests(REST)).toBe(true);
    expect(brainRests(SILENCE)).toBe(true);
    expect(brainRests(ASK)).toBe(true);
    expect(brainRests({ action: "nothing" })).toBe(true);
  });

  it("does not rest on practice or reflection", () => {
    expect(brainRests(PRACTICE)).toBe(false);
    expect(brainRests({ action: "reflect" })).toBe(false);
  });

  it("does not rest when there is no reading at all", () => {
    expect(brainRests(null)).toBe(false);
    expect(brainRests(undefined)).toBe(false);
    expect(brainRests({})).toBe(false);
  });
});

describe("a rested reader gets a shorter shape", () => {
  it("caps the step count at two, never above what was asked", () => {
    const lock = shapeBrainLock(REST, 7);
    expect(lock.rests).toBe(true);
    expect(lock.stepCeil).toBe(2);
  });

  it("never raises the count", () => {
    expect(shapeBrainLock(REST, 1).stepCeil).toBe(1);
  });

  it("leaves a practice sitting's shape alone", () => {
    const lock = shapeBrainLock(PRACTICE, 7);
    expect(lock.rests).toBe(false);
    expect(lock.stepCeil).toBe(7);
    expect(lock.lines).toHaveLength(0);
  });
});

describe("the lock text", () => {
  it("names the action and the brain's own reason", () => {
    const lines = shapeBrainLock(REST, 5).lines.join("\n");
    expect(lines).toContain('concluded "rest"');
    expect(lines).toContain("Energy is low and stress reads high.");
  });

  it("requests rest copy, not practice copy", () => {
    const lines = shapeBrainLock(REST, 5).lines.join("\n");
    expect(lines).toContain("REST SHAPE");
    expect(lines).toContain("No progress steps");
  });

  it("gives silence a single unguided noticing step", () => {
    const lines = shapeBrainLock(SILENCE, 5).lines.join("\n");
    expect(lines).toContain("SILENCE SHAPE");
    expect(lines).toContain("No instructions, no goals, no counting.");
  });

  it("asks for no claims about the reader when the brain could not decide", () => {
    const lines = shapeBrainLock(ASK, 5).lines.join("\n");
    expect(lines).toContain("ASK SHAPE");
    expect(lines).toContain("make no claims about this reader's development");
  });

  it("never permits a Confrontation, Shadow Mirror or Stuck-Loop arc", () => {
    for (const hint of [REST, SILENCE, ASK]) {
      const lines = shapeBrainLock(hint, 5).lines.join("\n");
      expect(lines).toContain("Never a Confrontation");
    }
  });
});

describe("the reading is reportable", () => {
  it("names the action and the coverage", () => {
    expect(describeBrainLock(REST)).toContain("rest");
    expect(describeBrainLock(REST)).toContain("0.40");
  });

  it("reports a missing reading rather than a wrong one", () => {
    expect(describeBrainLock(null)).toBe("no reading");
  });
});

describe("trimToCeiling keeps the opener and the closer", () => {
  const slots = ["open", "middle-a", "middle-b", "close"];

  it("leaves a skeleton at or under the ceiling untouched", () => {
    expect(trimToCeiling(slots.slice(0, 2), 2)).toEqual(["open", "middle-a"]);
    expect(trimToCeiling(slots, 4)).toEqual(slots);
  });

  it("keeps first and last when trimming to two", () => {
    expect(trimToCeiling(slots, 2)).toEqual(["open", "close"]);
  });

  it("keeps only the opener at a ceiling of one", () => {
    expect(trimToCeiling(slots, 1)).toEqual(["open"]);
  });

  it("never grows the list", () => {
    expect(trimToCeiling(slots, 9)).toHaveLength(4);
    expect(trimToCeiling([], 2)).toEqual([]);
  });
});