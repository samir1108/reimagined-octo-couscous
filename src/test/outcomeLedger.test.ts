import { describe, expect, it } from "vitest";

import {
  bestPracticeFor,
  describeOutcomes,
  outcomeScore,
  practiceEffectiveness,
  prefersPractice,
  type OutcomeRecord,
} from "@/lib/intelligence/outcomeLedger";

function rec(overrides: Partial<OutcomeRecord> = {}): OutcomeRecord {
  return {
    practiceId: "box_breathing",
    loopId: "VAL001",
    at: "2026-12-19T08:00:00Z",
    completed: true,
    helped: "yes",
    ...overrides,
  };
}

describe("outcomeScore", () => {
  it("scores completion and self-report honestly", () => {
    expect(outcomeScore(rec({ helped: "yes" }))).toBe(1);
    expect(outcomeScore(rec({ helped: "somewhat" }))).toBe(0.5);
    expect(outcomeScore(rec({ helped: "no" }))).toBe(0);
    expect(outcomeScore(rec({ helped: null }))).toBe(0.35);
  });

  it("an unfinished sitting is zero however well intended", () => {
    expect(outcomeScore(rec({ completed: false, helped: "yes" }))).toBe(0);
  });
});

describe("practiceEffectiveness", () => {
  it("groups by practice and ranks by mean score", () => {
    const records: OutcomeRecord[] = [
      rec({ practiceId: "a", helped: "yes" }),
      rec({ practiceId: "a", helped: "yes" }),
      rec({ practiceId: "b", helped: "somewhat" }),
      rec({ practiceId: "b", helped: "no" }),
    ];
    const ranked = practiceEffectiveness(records);
    expect(ranked.map((r) => r.practiceId)).toEqual(["a", "b"]);
    expect(ranked[0].score).toBeCloseTo(1, 10);
    expect(ranked[1].score).toBeCloseTo(0.25, 10);
    expect(ranked[0].helpedRate).toBeCloseTo(1, 10);
  });

  it("reports helpedRate null when nobody answered the helped question", () => {
    const ranked = practiceEffectiveness([rec({ helped: null }), rec({ helped: null })]);
    expect(ranked[0].helpedRate).toBeNull();
    expect(ranked[0].score).toBeCloseTo(0.35, 10);
  });

  it("honours minSessions", () => {
    expect(practiceEffectiveness([rec({ practiceId: "one" })], 2)).toHaveLength(0);
  });
});

describe("the ledger answers 'what works for this loop?'", () => {
  const records: OutcomeRecord[] = [
    rec({ practiceId: "breath", loopId: "VAL001", helped: "yes" }),
    rec({ practiceId: "breath", loopId: "VAL001", helped: "yes" }),
    rec({ practiceId: "writing", loopId: "VAL001", helped: "somewhat" }),
    rec({ practiceId: "writing", loopId: "VAL001", helped: "no" }),
    rec({ practiceId: "writing", loopId: "VAL002", helped: "yes" }),
    rec({ practiceId: "writing", loopId: "VAL002", helped: "yes" }),
  ];

  it("filters by loop before ranking", () => {
    const best = bestPracticeFor(records, "VAL001");
    expect(best?.practiceId).toBe("breath");
  });

  it("returns null when no practice has enough history for the loop", () => {
    expect(bestPracticeFor([rec({ practiceId: "once", loopId: "VAL001" })], "VAL001", 2)).toBeNull();
  });

  it("prefers a clearly better practice and stays neutral on a tie", () => {
    expect(prefersPractice(records, "breath", "writing")).toBe("breath");
    // Two identical practices → no preference.
    const tie: OutcomeRecord[] = [rec({ practiceId: "x" }), rec({ practiceId: "y" })];
    expect(prefersPractice(tie, "x", "y")).toBeNull();
  });

  it("describes outcomes in one line", () => {
    expect(describeOutcomes([])).toContain("No outcomes");
    expect(describeOutcomes(records)).toContain("breath");
  });
});
