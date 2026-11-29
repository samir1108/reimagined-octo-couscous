import { describe, expect, it } from "vitest";
import {
  buildSoulModel,
  deriveCadence,
  deriveSoulFingerprint,
  deriveSoulPhase,
  evolveSoul,
  findWeakestSoulDimension,
  type RawSoul,
} from "@/lib/session/soulEngine";

function raw(patch: Partial<RawSoul> = {}): RawSoul {
  return {
    userId: "u1",
    journeyDay: 40,
    vLevel: 4.4,
    overallBand: 4,
    dimensionBands: { body: 6, emotion: 3, thought: 7, awareness: 5 },
    practiceLevels: { observe: 5, witness: 3 },
    activeLoops: ["AVD001"],
    loopsResolvedCount: 2,
    streakCurrent: 9,
    streakLongest: 21,
    totalSessions: 60,
    gapDays: 0,
    hour: 8,
    energy: "medium",
    ...patch,
  };
}

describe("soul engine", () => {
  it("marks a brand-new user as curiosity", () => {
    expect(
      deriveSoulPhase({
        journeyDay: 1,
        vLevel: 0,
        overallBand: 0,
        totalSessions: 0,
        gapDays: 999,
        streakCurrent: 0,
      }),
    ).toBe("curiosity");
  });

  it("puts a returning user with history into the dip, not awakening", () => {
    expect(
      deriveSoulPhase({
        journeyDay: 10,
        vLevel: 3,
        overallBand: 3,
        totalSessions: 30,
        gapDays: 20,
        streakCurrent: 0,
      }),
    ).toBe("dip");
  });

  it("classifies stabilised awareness as surrender", () => {
    expect(
      deriveSoulPhase({
        journeyDay: 900,
        vLevel: 8.2,
        overallBand: 8,
        totalSessions: 500,
        gapDays: 1,
        streakCurrent: 30,
      }),
    ).toBe("surrender");
  });

  it("flags a long-time user with a cold streak as plateau", () => {
    expect(
      deriveSoulPhase({
        journeyDay: 400,
        vLevel: 4,
        overallBand: 4,
        totalSessions: 150,
        gapDays: 3,
        streakCurrent: 0,
      }),
    ).toBe("plateau");
  });

  it("keeps the first three weeks as awakening", () => {
    expect(
      deriveSoulPhase({
        journeyDay: 14,
        vLevel: 2,
        overallBand: 2,
        totalSessions: 12,
        gapDays: 0,
        streakCurrent: 6,
      }),
    ).toBe("awakening");
  });

  it("falls back to practice in the long middle", () => {
    expect(
      deriveSoulPhase({
        journeyDay: 120,
        vLevel: 4.4,
        overallBand: 4,
        totalSessions: 80,
        gapDays: 0,
        streakCurrent: 8,
      }),
    ).toBe("practice");
  });

  it("derives cadence from streak and gap", () => {
    expect(deriveCadence({ totalSessions: 0, streakCurrent: 0, gapDays: 0 })).toBe("dormant");
    expect(deriveCadence({ totalSessions: 30, streakCurrent: 0, gapDays: 20 })).toBe("dormant");
    expect(deriveCadence({ totalSessions: 30, streakCurrent: 9, gapDays: 0 })).toBe("daily");
    expect(deriveCadence({ totalSessions: 30, streakCurrent: 4, gapDays: 0 })).toBe("steady");
    expect(deriveCadence({ totalSessions: 30, streakCurrent: 1, gapDays: 1 })).toBe("sparse");
  });

  it("builds a stable behavioural fingerprint", () => {
    expect(
      deriveSoulFingerprint({ streakCurrent: 9, totalSessions: 60, hour: 8, energy: "high" }),
    ).toBe("grinder|morning|high");
    expect(
      deriveSoulFingerprint({ streakCurrent: 1, totalSessions: 60, hour: 22, energy: "low" }),
    ).toBe("wanderer|night|low");
    expect(
      deriveSoulFingerprint({ streakCurrent: 0, totalSessions: 0, hour: 8, energy: "medium" }),
    ).toBe("newcomer|morning|medium");
  });

  it("finds the weakest measured dimension", () => {
    expect(findWeakestSoulDimension({ body: 6, emotion: 3, thought: 7 })).toBe("emotion");
    expect(findWeakestSoulDimension({})).toBe("awareness");
  });

  it("builds a full soul model with phase, fingerprint and cadence", () => {
    const soul = buildSoulModel(raw());
    expect(soul.phase).toBe("practice");
    expect(soul.weakestDimension).toBe("emotion");
    expect(soul.fingerprint).toBe("grinder|morning|medium");
    expect(soul.cadence).toBe("daily");
    expect(soul.totalSessions).toBe(60);
  });

  it("evolves: session count up, gap reset, loops resolved on high quality", () => {
    const soul = buildSoulModel(raw({ gapDays: 5, totalSessions: 60, loopsResolvedCount: 2 }));
    const next = evolveSoul(soul, {
      completedStepCount: 4,
      qualityScore: 0.8,
      loopsTouched: ["AVD001", "CTL001"],
    });
    expect(next.totalSessions).toBe(61);
    expect(next.gapDays).toBe(0);
    expect(next.loopsResolvedCount).toBe(4);
  });

  it("evolve does not count loops as resolved on low quality", () => {
    const soul = buildSoulModel(raw({ loopsResolvedCount: 2 }));
    const next = evolveSoul(soul, {
      completedStepCount: 1,
      qualityScore: 0.2,
      loopsTouched: ["AVD001"],
    });
    expect(next.loopsResolvedCount).toBe(2);
    expect(next.totalSessions).toBe(61);
  });
});
