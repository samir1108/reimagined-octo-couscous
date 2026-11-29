import { describe, expect, it } from "vitest";
import { emptyConceptEvidenceMap, type NeedSignals } from "@/lib/needEngine";
import {
  deriveEnergy,
  deriveGate,
  fingerprintOf,
  isRepeatOf,
  unifySession,
  UNIFIED_BRAIN_VERSION,
} from "@/lib/session/unifiedBrain";

function signals(patch: Partial<NeedSignals> = {}): NeedSignals {
  return {
    concepts: { ...emptyConceptEvidenceMap(), ...(patch.concepts ?? {}) },
    activeLoops: [],
    stressedDomains: [],
    dimensionBands: {},
    overallBand: 0,
    energy: "medium",
    timeBudgetMin: 10,
    recentConceptIds: [],
    capabilityLevels: {},
    ...patch,
  };
}

describe("unified brain", () => {
  it("derives gate and energy from the hour consistently", () => {
    expect(deriveGate(6)).toBe("morning");
    expect(deriveGate(14)).toBe("midday");
    expect(deriveGate(19)).toBe("evening");
    expect(deriveGate(23)).toBe("night");
    expect(deriveEnergy(4)).toBe("low");
    expect(deriveEnergy(10)).toBe("medium");
    expect(deriveEnergy(14)).toBe("high");
  });

  it("runs the full chain: gate → need → dose → steps", () => {
    const plan = unifySession({ hour: 8, signals: signals() });
    expect(plan.version).toBe(UNIFIED_BRAIN_VERSION);
    expect(plan.gate).toBe("morning");
    expect(plan.need.concept).toBe("observation");
    expect(plan.prescription.dose.minutes).toBeGreaterThan(0);
    expect(plan.steps.steps.length).toBeGreaterThan(0);
    expect(plan.why.length).toBeGreaterThan(0);
  });

  it("is deterministic: same signals produce the same fingerprint", () => {
    const a = unifySession({ hour: 8, signals: signals() });
    const b = unifySession({ hour: 8, signals: signals() });
    expect(a.fingerprint).toBe(b.fingerprint);
    expect(isRepeatOf(a.fingerprint, b)).toBe(true);
  });

  it("moves the fingerprint when the gate changes (non-repeat invariant)", () => {
    const morning = unifySession({ hour: 8, signals: signals() });
    const evening = unifySession({ hour: 19, signals: signals() });
    expect(morning.fingerprint).not.toBe(evening.fingerprint);
    expect(isRepeatOf(morning.fingerprint, evening)).toBe(false);
  });

  it("fingerprintOf is stable and 8 hex chars", () => {
    const h = fingerprintOf("seed");
    expect(h).toBe(fingerprintOf("seed"));
    expect(h).toMatch(/^[0-9a-f]{8}$/);
    expect(fingerprintOf("seed2")).not.toBe(h);
  });

  it("keeps a rest verdict off deep inquiry blueprints", () => {
    const plan = unifySession({
      hour: 14,
      signals: signals({ overallBand: 6, timeBudgetMin: 20 }),
      suitability: { crisis: true },
    });
    expect(plan.prescription.suitability.verdict).not.toBe("clear");
    expect(plan.steps.blueprintId).not.toBe("self_inquiry_deep");
  });

  it("honours an explicit concept request when prerequisites pass", () => {
    const plan = unifySession({
      hour: 10,
      signals: signals({
        concepts: {
          ...emptyConceptEvidenceMap(),
        },
      }),
      requested: ["breath"],
    });
    expect(plan.need.concept).toBe("breath");
  });
});
