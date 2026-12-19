import { describe, expect, it } from "vitest";

import { developmentProfile, describeDevelopmentProfile } from "@/lib/intelligence/developmentProfile";
import { emptyTwin, type Twin } from "@/lib/intelligence/twin";

function twinWith(partial: Record<string, { mean: number; observations?: number }>): Twin {
  const twin = emptyTwin("u1");
  for (const [concept, spec] of Object.entries(partial)) {
    twin.beliefs[concept] = {
      concept,
      modelVersion: "blend.v1",
      estimate: {
        mean: spec.mean,
        sd: 0.1,
        spread: 0.1,
        observations: spec.observations ?? 4,
        lastUpdated: "2026-12-19T08:00:00Z",
        evidenceIds: [],
      },
    };
  }
  return twin;
}

describe("development profile", () => {
  it("is empty and honest when there is no Twin", () => {
    const profile = developmentProfile(null);
    expect(profile.band).toBeNull();
    expect(profile.observationLevel).toBeNull();
    expect(profile.selfInquiryLevel).toBeNull();
    expect(profile.confidence).toBe(0);
    expect(profile.note).toContain("not a clinical measure");
  });

  it("is silent below the evidence floor", () => {
    const twin = twinWith({ awareness: { mean: 0.9, observations: 2 }, attention: { mean: 0.8, observations: 1 } });
    const profile = developmentProfile(twin);
    expect(profile.observationLevel).toBeNull();
    expect(profile.selfInquiryLevel).toBeNull();
    expect(profile.band).toBeNull();
  });

  it("derives observation and self-inquiry from informed concepts", () => {
    const twin = twinWith({ awareness: { mean: 0.8 }, attention: { mean: 0.8 }, witness: { mean: 0.6 } });
    const profile = developmentProfile(twin);
    expect(profile.observationLevel).not.toBeNull();
    expect(profile.observationLevel!.level).toBeGreaterThanOrEqual(1);
    expect(profile.observationLevel!.level).toBeLessThanOrEqual(7);
    expect(profile.observationLevel!.basis).toContain("awareness");
    expect(profile.observationLevel!.title.length).toBeGreaterThan(0);
    expect(profile.selfInquiryLevel).not.toBeNull();
  });

  it("a single concept is not enough for a band reading", () => {
    const profile = developmentProfile(twinWith({ awareness: { mean: 0.8 } }));
    expect(profile.selfInquiryLevel).not.toBeNull();
    expect(profile.band).toBeNull();
  });

  it("derives a band only with enough informed basis", () => {
    const twin = twinWith({
      awareness: { mean: 0.8 },
      attention: { mean: 0.7 },
      witness: { mean: 0.6 },
      purpose: { mean: 0.7 },
      relationship: { mean: 0.6 },
      stress: { mean: 0.2 },
    });
    const profile = developmentProfile(twin);
    expect(profile.band).not.toBeNull();
    expect(profile.band!.band).toBeGreaterThanOrEqual(0);
    expect(profile.band!.band).toBeLessThanOrEqual(10);
    expect(profile.band!.basis.length).toBeGreaterThanOrEqual(2);
    expect(profile.confidence).toBeGreaterThan(0);
    expect(describeDevelopmentProfile(profile)).toContain("band");
  });
});
