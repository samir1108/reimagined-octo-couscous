import { describe, expect, it } from "vitest";
import { parsePracticeId } from "./ids";
import { getDomainPractices } from "./library";
import {
  LEVEL_GATE_CRITERIA,
  allDomainProgressions,
  domainProgression,
  nextPracticeForDomain,
} from "./progression";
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

function withEntries(ids: string[], overrides: Partial<PracticeEvidenceEntryV3> = {}): PracticeEvidenceV3 {
  const store = emptyStore();
  for (const id of ids) store.entries[id] = makeEntry(id, overrides);
  return store;
}

describe("progression engine", () => {
  it("starts a fresh domain at L0 with the first practice next", () => {
    const progression = domainProgression("observation", emptyStore());
    expect(progression).not.toBeNull();
    expect(progression?.currentLevel).toBe("L0");
    expect(progression?.highestCompletedLevel).toBeNull();
    expect(progression?.status).toBe("not_started");
    expect(progression?.completed).toBe(0);
    expect(progression?.levels[0].unlocked).toBe(true);
    expect(progression?.levels[1].unlocked).toBe(false);
    expect(progression?.levels[0].criteria[0].detail).toBe("0/6");
    expect(progression?.nextPractice?.id).toBe("observation:L0:1");
    expect(progression?.nextLevelUnlockHint).toContain("Complete 6 L0 practices");
  });

  it("keeps L1 locked until the L0 criteria are met", () => {
    const three = withEntries(["observation:L0:1", "observation:L0:2", "observation:L0:3"]);
    const partial = domainProgression("observation", three);
    expect(partial?.levels[0].criteria[0].met).toBe(false);
    expect(partial?.levels[0].criteria[0].detail).toBe("3/6");
    expect(partial?.levels[1].unlocked).toBe(false);
    expect(partial?.currentLevel).toBe("L0");

    const six = withEntries(["observation:L0:1", "observation:L0:2", "observation:L0:3", "observation:L0:4", "observation:L0:5", "observation:L0:6"]);
    const ready = domainProgression("observation", six);
    expect(ready?.levels[0].criteriaMet).toBe(true);
    expect(ready?.levels[1].unlocked).toBe(true);
    expect(ready?.currentLevel).toBe("L1");
    expect(ready?.levels[2].unlocked).toBe(false);
    expect(ready?.nextPractice?.id).toBe("observation:L1:1");
    expect(ready?.nextLevelUnlockHint).toBe(
      "Complete 6 L1 practices with self-report 6+ and one integration to unlock L2.",
    );
  });

  it("requires an average self-report of 6 or higher", () => {
    const low = withEntries(
      ["observation:L0:1", "observation:L0:2", "observation:L0:3", "observation:L0:4", "observation:L0:5", "observation:L0:6"],
      { selfReport: 4 },
    );
    const progression = domainProgression("observation", low);
    const criteria = progression?.levels[0].criteria ?? [];
    expect(criteria.find((c) => c.id === "completion")?.met).toBe(true);
    expect(criteria.find((c) => c.id === "self_report")?.met).toBe(false);
    expect(criteria.find((c) => c.id === "self_report")?.detail).toBe("4.0/10");
    expect(progression?.levels[1].unlocked).toBe(false);
    expect(progression?.currentLevel).toBe("L0");
  });

  it("requires at least one integration", () => {
    const ids = ["L0:1", "L0:2", "L0:3", "L0:4", "L0:5", "L0:6"].map((suffix) => `observation:${suffix}`);
    const progression = domainProgression(
      "observation",
      withEntries(ids, { integration: undefined }),
    );
    const integration = progression?.levels[0].criteria.find((c) => c.id === "integration");
    expect(integration?.met).toBe(false);
    expect(integration?.detail).toBe(`0/${LEVEL_GATE_CRITERIA.minIntegrations}`);
    expect(progression?.levels[1].unlocked).toBe(false);
  });

  it("suggests the lowest self-report practice when the level is complete but criteria are unmet", () => {
    const l0Specs = getDomainPractices("observation").filter((spec) => spec.level === "L0");
    const store = emptyStore();
    l0Specs.forEach((spec, index) => {
      store.entries[spec.id] = makeEntry(spec.id, {
        selfReport: index === 3 ? 2 : 4,
        integration: "Reading",
      });
    });
    const progression = domainProgression("observation", store);
    expect(progression?.currentLevel).toBe("L0");
    expect(progression?.levels[0].completed).toBe(l0Specs.length);
    expect(progression?.levels[0].criteriaMet).toBe(false);
    expect(progression?.nextPractice?.id).toBe(l0Specs[3].id);
  });

  it("treats migrated higher-level evidence as unlocked", () => {
    const store = withEntries(["observation:L3:1"]);
    const progression = domainProgression("observation", store);
    expect(progression?.highestCompletedLevel).toBe("L3");
    expect(progression?.currentLevel).toBe("L3");
    expect(progression?.levels[2].unlocked).toBe(true);
    expect(progression?.levels[3].unlocked).toBe(true);
    expect(progression?.levels[4].unlocked).toBe(false);
    expect(progression?.nextPractice?.id).toBe("observation:L3:2");
  });

  it("reaches mastery when every practice in a domain is complete", () => {
    const specs = getDomainPractices("hatha-yoga");
    const store = emptyStore();
    for (const spec of specs) {
      store.entries[spec.id] = makeEntry(spec.id, { selfReport: 9, integration: "Morning" });
    }
    const progression = domainProgression("hatha-yoga", store);
    expect(progression?.completed).toBe(specs.length);
    expect(progression?.percent).toBe(100);
    expect(progression?.status).toBe("mastered");
    expect(progression?.currentLevel).toBe("L5");
    expect(progression?.nextPractice).toBeNull();
    expect(progression?.masteredLevels).toEqual(["L0", "L1", "L2", "L3", "L4", "L5"]);
  });

  it("summarises all 160 domains and resolves next practice", () => {
    const all = allDomainProgressions(emptyStore());
    expect(all).toHaveLength(160);
    expect(new Set(all.map((p) => p.domainId)).size).toBe(160);
    const observation = all.find((p) => p.domainId === "observation");
    expect(observation?.domainName).toBe("Observation");
    expect(nextPracticeForDomain("observation", emptyStore())?.id).toBe("observation:L0:1");
    expect(nextPracticeForDomain("unknown-domain", emptyStore())).toBeNull();
  });
});
