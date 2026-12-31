import { describe, expect, it } from "vitest";
import { isPracticeSyncEnabled, mergeEvidenceStores } from "./sync";
import type { PracticeEvidenceEntryV3, PracticeEvidenceV3 } from "./types";

function entry(
  practiceId: string,
  overrides: Partial<PracticeEvidenceEntryV3> = {},
): PracticeEvidenceEntryV3 {
  return {
    practiceId,
    domainId: practiceId.split(":")[0],
    level: "L0",
    completedAt: "2026-01-01T10:00:00.000Z",
    selfReport: 8,
    confidence: 7,
    attempts: 1,
    ...overrides,
  };
}

function store(entries: PracticeEvidenceEntryV3[]): PracticeEvidenceV3 {
  return {
    version: 3,
    updatedAt: "2026-01-01T00:00:00.000Z",
    entries: Object.fromEntries(entries.map((item) => [item.practiceId, item])),
  };
}

describe("offline-first practice evidence merge", () => {
  it("adds remote-only entries", () => {
    const merged = mergeEvidenceStores(
      store([entry("observation:L0:1")]),
      store([entry("hatha-yoga:L0:1")]),
    );
    expect(Object.keys(merged.entries).sort()).toEqual([
      "hatha-yoga:L0:1",
      "observation:L0:1",
    ]);
  });

  it("keeps the newer entry by completedAt", () => {
    const local = store([
      entry("observation:L0:1", { completedAt: "2026-01-02T10:00:00.000Z", selfReport: 9 }),
    ]);
    const remote = store([
      entry("observation:L0:1", { completedAt: "2026-01-01T10:00:00.000Z", selfReport: 4 }),
    ]);
    expect(mergeEvidenceStores(local, remote).entries["observation:L0:1"].selfReport).toBe(9);

    const newerRemote = store([
      entry("observation:L0:1", { completedAt: "2026-02-01T10:00:00.000Z", selfReport: 5 }),
    ]);
    expect(mergeEvidenceStores(local, newerRemote).entries["observation:L0:1"].selfReport).toBe(5);
  });

  it("breaks timestamp ties with the higher attempt count", () => {
    const local = store([entry("observation:L0:1", { attempts: 2 })]);
    const remote = store([entry("observation:L0:1", { attempts: 5 })]);
    expect(mergeEvidenceStores(local, remote).entries["observation:L0:1"].attempts).toBe(5);
  });

  it("does not mutate the local store", () => {
    const local = store([entry("observation:L0:1")]);
    const merged = mergeEvidenceStores(local, store([entry("hatha-yoga:L0:1")]));
    expect(Object.keys(local.entries)).toEqual(["observation:L0:1"]);
    expect(merged).not.toBe(local);
  });

  it("exposes a boolean sync flag (off by default in tests)", () => {
    expect(typeof isPracticeSyncEnabled()).toBe("boolean");
  });
});
