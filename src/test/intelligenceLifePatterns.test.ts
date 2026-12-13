import { describe, expect, it } from "vitest";

import {
  detectAvoidance,
  detectTriggers,
  purposeAlignment,
} from "@/lib/intelligence/lifePatterns";

describe("avoidance", () => {
  it("reports a domain named often but never practised", () => {
    const readings = detectAvoidance(["health", "health", "health"], { health: 0 });
    const health = readings.find((r) => r.domain === "health")!;
    expect(health.avoided).toBe(true);
    expect(health.note).toContain("not once");
  });

  it("does not call a single mention avoidance", () => {
    const readings = detectAvoidance(["money"], { money: 0 });
    expect(readings.find((r) => r.domain === "money")!.avoided).toBe(false);
  });

  it("does not call a domain practised twice avoidance", () => {
    const readings = detectAvoidance(["health", "health"], { health: 2 });
    expect(readings.find((r) => r.domain === "health")!.avoided).toBe(false);
  });

  it("sorts the avoided domains first", () => {
    const readings = detectAvoidance(["money", "money", "health", "health"], { money: 0, health: 5 });
    expect(readings[0].domain).toBe("money");
    expect(readings[0].avoided).toBe(true);
  });

  it("reads no accusation, only the gap", () => {
    const [reading] = detectAvoidance(["rest", "rest"], { rest: 0 });
    expect(reading.note).not.toMatch(/should|must|fail|guilt/i);
  });
});

describe("triggers", () => {
  const events = (context: string, response: string, n: number) =>
    Array.from({ length: n }, () => ({ context, response }));

  it("reports a context that precedes a response", () => {
    const found = detectTriggers([...events("work", "tension", 3), ...events("home", "calm", 2)]);
    expect(found.find((r) => r.context === "work" && r.response === "tension")).toBeDefined();
  });

  it("needs more than one sighting", () => {
    expect(detectTriggers([{ context: "work", response: "tension" }])).toEqual([]);
  });

  it("computes confidence as the share of that context's events", () => {
    const found = detectTriggers([...events("work", "tension", 3), ...events("work", "calm", 1)]);
    const tension = found.find((r) => r.response === "tension")!;
    expect(tension.confidence).toBeCloseTo(0.75, 2);
  });

  it("never claims cause", () => {
    const [reading] = detectTriggers(events("work", "tension", 3));
    expect(reading.note).toContain("not a cause");
  });

  it("ignores events with an empty context or response", () => {
    expect(detectTriggers([{ context: "", response: "x" }, { context: "y", response: "" }])).toEqual([]);
  });
});

describe("purpose alignment", () => {
  it("measures how much practice is in the stated areas", () => {
    const result = purposeAlignment(["health", "relationships"], [
      { domains: ["health"] },
      { domains: ["health"] },
      { domains: ["work"] },
      { domains: ["relationships"] },
    ]);
    expect(result.aligned).toBe(3);
    expect(result.ratio).toBeCloseTo(0.75, 2);
    expect(result.note).toContain("Most of your practice");
  });

  it("says so when practice drifts from what was named", () => {
    const result = purposeAlignment(["health"], [
      { domains: ["work"] }, { domains: ["work"] }, { domains: ["health"] },
    ]);
    expect(result.ratio).toBeCloseTo(0.33, 2);
    expect(result.note).toContain("Only");
  });

  it("says there is nothing to compare yet", () => {
    const result = purposeAlignment(["health"], []);
    expect(result.total).toBe(0);
    expect(result.note).toContain("No sittings yet");
  });

  it("is case-insensitive and trims", () => {
    const result = purposeAlignment([" Health "], [{ domains: ["health"] }]);
    expect(result.aligned).toBe(1);
  });
});