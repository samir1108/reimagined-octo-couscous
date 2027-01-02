import { describe, expect, it } from "vitest";
import { parsePracticeId } from "./ids";
import { buildHumanMirror } from "./mirror";
import type { PracticeEvidenceEntryV3, PracticeEvidenceV3 } from "./types";

function emptyStore(): PracticeEvidenceV3 {
  return { version: 3, updatedAt: "2026-01-01T00:00:00.000Z", entries: {} };
}

function makeEntry(
  practiceId: string,
  overrides: Partial<PracticeEvidenceEntryV3> = {},
): PracticeEvidenceEntryV3 {
  const parsed = parsePracticeId(practiceId);
  if (!parsed) throw new Error(`bad id ${practiceId}`);
  return {
    practiceId,
    domainId: parsed.domainId,
    level: parsed.level,
    completedAt: "2026-01-01T10:00:00.000Z",
    selfReport: 8,
    confidence: 7,
    attempts: 1,
    integration: "Reading",
    ...overrides,
  };
}

function storeWith(entries: PracticeEvidenceEntryV3[]): PracticeEvidenceV3 {
  const store = emptyStore();
  for (const entry of entries) store.entries[entry.practiceId] = entry;
  return store;
}

describe("human mirror (master universe)", () => {
  it("starts untouched with no evidence", () => {
    const mirror = buildHumanMirror(emptyStore());
    expect(mirror.families).toHaveLength(18);
    expect(mirror.domains).toHaveLength(300);
    expect(mirror.strengths).toHaveLength(0);
    expect(mirror.gaps).toHaveLength(0);
    expect(mirror.uncertainties).toHaveLength(0);
    expect(mirror.totals).toEqual({
      completed: 0,
      startedDomains: 0,
      sampleSize: 0,
      averageSelfReport: 0,
      averageConfidence: 0,
    });
    for (const family of mirror.families) {
      expect(family.signal).toBe("untouched");
      expect(family.confidenceLevel).toBe("none");
      expect(family.capabilityScore).toBe(0);
    }
  });

  it("marks a well-evidenced master and family as a strength", () => {
    const evidence = storeWith([
      ...["ramana:L0:1", "ramana:L0:2", "ramana:L0:3"].map((id) =>
        makeEntry(id, { selfReport: 9, confidence: 8 }),
      ),
      makeEntry("poonja:L0:1", { selfReport: 9, confidence: 8 }),
      makeEntry("poonja:L0:2", { selfReport: 9, confidence: 8 }),
    ]);
    const mirror = buildHumanMirror(evidence);
    const ramana = mirror.domains.find((domain) => domain.domainId === "ramana");
    expect(ramana?.signal).toBe("strength");
    expect(ramana?.averageSelfReport).toBe(9);
    expect(ramana?.averageConfidence).toBe(8);
    expect(ramana?.capabilityScore).toBe(0.85);
    expect(ramana?.capabilities.every((capability) => capability.score === 0.85)).toBe(true);
    expect(ramana?.completed).toBe(3);
    expect(mirror.strengths.map((item) => item.domainId)).toContain("ramana");

    const family = mirror.families.find((item) => item.familyId === "self-inquiry-vedanta");
    expect(family?.signal).toBe("strength");
    expect(family?.sampleSize).toBe(5);
    expect(family?.confidenceLevel).toBe("medium");
    expect(family?.strengths).toContain("ramana");
  });

  it("marks low-quality evidence as a gap", () => {
    const evidence = storeWith([
      makeEntry("swatmarama:L0:1", { selfReport: 3, confidence: 3 }),
      makeEntry("swatmarama:L0:2", { selfReport: 3, confidence: 3 }),
      makeEntry("swatmarama:L1:1", { selfReport: 3, confidence: 3 }),
    ]);
    const mirror = buildHumanMirror(evidence);
    const domain = mirror.domains.find((item) => item.domainId === "swatmarama");
    expect(domain?.signal).toBe("gap");
    expect(mirror.gaps[0].domainId).toBe("swatmarama");

    const family = mirror.families.find((item) => item.familyId === "classical-yoga");
    expect(family?.signal).toBe("uncertainty");
  });

  it("marks thin evidence as uncertainty", () => {
    const evidence = storeWith([makeEntry("mother-teresa:L0:1")]);
    const mirror = buildHumanMirror(evidence);
    const domain = mirror.domains.find((item) => item.domainId === "mother-teresa");
    expect(domain?.signal).toBe("uncertainty");
    expect(mirror.uncertainties.map((item) => item.domainId)).toContain("mother-teresa");
    expect(mirror.strengths).toHaveLength(0);
    expect(mirror.gaps).toHaveLength(0);
  });

  it("raises family confidence with more evidence", () => {
    const ramanaIds = [
      "ramana:L0:1",
      "ramana:L0:2",
      "ramana:L0:3",
      "ramana:L1:1",
      "ramana:L1:2",
      "ramana:L1:3",
      "ramana:L2:1",
      "ramana:L2:2",
      "ramana:L3:1",
      "ramana:L3:2",
      "ramana:L4:1",
      "ramana:L4:2",
      "ramana:L5:1",
      "ramana:L5:2",
    ];
    const evidence = storeWith(
      [...ramanaIds, "poonja:L0:1"].map((id) => makeEntry(id, { selfReport: 8, confidence: 7 })),
    );
    const mirror = buildHumanMirror(evidence);
    const family = mirror.families.find((item) => item.familyId === "self-inquiry-vedanta");
    expect(family?.confidenceLevel).toBe("high");
    expect(family?.signal).toBe("strength");
  });

  it("recomputes signals whenever evidence changes", () => {
    const before = buildHumanMirror(emptyStore());
    expect(before.domains.find((d) => d.domainId === "mother-teresa")?.signal).toBe("untouched");

    const after = buildHumanMirror(storeWith([makeEntry("mother-teresa:L0:1")]));
    expect(after.domains.find((d) => d.domainId === "mother-teresa")?.signal).toBe("uncertainty");
  });

  it("does not merge the broader V-Level into practice signals", () => {
    const mirror = buildHumanMirror(storeWith([makeEntry("ramana:L0:1")]));
    expect(Object.keys(mirror).sort()).toEqual([
      "domains",
      "families",
      "gaps",
      "strengths",
      "totals",
      "uncertainties",
    ]);
    expect(JSON.stringify(mirror).toLowerCase()).not.toContain("vlevel");
  });
});
