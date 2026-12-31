import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  loadPulse,
  pulseDelta,
  pulseLabels,
  savePulse,
  type KeyValueStorage,
} from "@/lib/session-shell/sessionPulse";
import { computeOutcomeLift, helpedRateOf } from "@/lib/governance/outcomeLift";
import type { OutcomeRecord } from "@/lib/intelligence/outcomeLedger";

function memoryStorage(): KeyValueStorage {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
}

const rec = (helped: OutcomeRecord["helped"], at: string): OutcomeRecord => ({
  practiceId: "p1",
  at,
  completed: true,
  helped,
});

describe("before/after pulse (F24)", () => {
  it("saves and loads a pulse, computes delta and labels", () => {
    const store = memoryStorage();
    expect(savePulse("u1", "s1", "before", { mood: 3, energy: 2 }, store)).toBe(true);
    expect(savePulse("u1", "s1", "after", { mood: 7, energy: 8 }, store)).toBe(true);
    const before = loadPulse("u1", "s1", "before", store)!;
    const after = loadPulse("u1", "s1", "after", store)!;
    expect(before.mood).toBe(3);
    const delta = pulseDelta(before, after);
    expect(delta.mood).toBe(4);
    expect(delta.energy).toBe(6);
    expect(delta.direction).toBe("up");
    expect(pulseLabels(before).mood).toBe("low");
    expect(pulseLabels(after).energy).toBe("high");
    expect(pulseDelta(before, null).direction).toBe("unknown");
  });

  it("is safe with missing storage and feeds correlate-session-outcome", () => {
    expect(savePulse("u1", "s1", "before", { mood: 5, energy: 5 }, null)).toBe(false);
    expect(loadPulse("u1", "s1", "before", null)).toBeNull();
    const completion = readFileSync(
      resolve(process.cwd(), "src/lib/unifiedSessionCompletion.ts"),
      "utf8",
    );
    expect(completion).toContain("loadPulse(userId, sessionId, \"before\")");
    expect(completion).toContain("pulseLabels(");
  });
});

describe("outcome lift metric (F24)", () => {
  it("computes early vs late average and direction", () => {
    const records = [
      rec("no", "2026-12-01T10:00:00Z"),
      rec("no", "2026-12-02T10:00:00Z"),
      rec("no", "2026-12-03T10:00:00Z"),
      rec("no", "2026-12-04T10:00:00Z"),
      rec("yes", "2026-12-10T10:00:00Z"),
      rec("yes", "2026-12-11T10:00:00Z"),
      rec("yes", "2026-12-12T10:00:00Z"),
      rec("somewhat", "2026-12-13T10:00:00Z"),
    ];
    const lift = computeOutcomeLift(records);
    expect(lift.sessions).toBe(8);
    expect(lift.earlyAvg).toBe(0);
    expect(lift.lateAvg).toBeGreaterThan(0.8);
    expect(lift.lift).toBeGreaterThan(0.5);
    expect(lift.direction).toBe("up");
    expect(lift.helpedRate).toBeCloseTo(0.5, 1);
  });

  it("reports unknown without enough sessions and handles helped rates", () => {
    const small = computeOutcomeLift([rec("yes", "2026-12-01T10:00:00Z")]);
    expect(small.lift).toBeNull();
    expect(small.direction).toBe("unknown");
    expect(helpedRateOf(["yes", "no", null, "somewhat"])).toBeCloseTo(0.667, 2);
    expect(helpedRateOf([null])).toBeNull();
  });
});
