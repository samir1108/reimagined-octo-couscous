import { describe, expect, it } from "vitest";
import {
  SESSION_STAGES,
  adaptPractice,
  buildSessionBlueprint,
  dueReviewEntries,
  isDueForReview,
  reviewIntervalDays,
  selectPractice,
} from "./adaptive";
import { parsePracticeId } from "./ids";
import { getUniversePracticeById } from "./library";
import type { PracticeEvidenceEntryV3, PracticeEvidenceV3 } from "./types";

const NOW = new Date("2026-12-30T10:00:00.000Z");
const RECENT = "2026-12-30T09:00:00.000Z";

function emptyStore(): PracticeEvidenceV3 {
  return { version: 3, updatedAt: "2026-12-30T00:00:00.000Z", entries: {} };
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
    completedAt: RECENT,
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

describe("spaced review basics", () => {
  it("uses 1/3/7/14/30 day intervals", () => {
    expect(reviewIntervalDays(1)).toBe(1);
    expect(reviewIntervalDays(2)).toBe(3);
    expect(reviewIntervalDays(3)).toBe(7);
    expect(reviewIntervalDays(4)).toBe(14);
    expect(reviewIntervalDays(5)).toBe(30);
    expect(reviewIntervalDays(12)).toBe(30);
  });

  it("decides when a practice is due for review", () => {
    const old = makeEntry("observation:L0:1", { completedAt: "2026-12-20T10:00:00.000Z" });
    expect(isDueForReview(old, NOW)).toBe(true);
    const fresh = makeEntry("observation:L0:1", { completedAt: RECENT });
    expect(isDueForReview(fresh, NOW)).toBe(false);
    const secondAttempt = makeEntry("observation:L0:1", {
      attempts: 2,
      completedAt: "2026-12-28T10:00:00.000Z",
    });
    expect(isDueForReview(secondAttempt, NOW)).toBe(false);
  });

  it("orders due entries by how overdue they are", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", { completedAt: "2026-12-20T10:00:00.000Z" }),
      makeEntry("hatha-yoga:L0:1", { completedAt: "2026-12-25T10:00:00.000Z" }),
    ]);
    const due = dueReviewEntries(evidence, NOW);
    expect(due[0].entry.practiceId).toBe("observation:L0:1");
    expect(due).toHaveLength(2);
  });
});

describe("practice adaptation", () => {
  const practice = getUniversePracticeById("observation:L2:1")!;

  it("starts a first attempt in guided mode for the full duration", () => {
    const adaptation = adaptPractice(practice, undefined);
    expect(adaptation.mode).toBe("guided");
    expect(adaptation.difficultyHint).toBe("start");
    expect(adaptation.minutes).toBe(5);
    expect(adaptation.short).toBe(false);
  });

  it("shortens the session for low energy or low available minutes", () => {
    expect(adaptPractice(practice, undefined, { energy: "low" })).toMatchObject({
      minutes: 2,
      short: true,
      energy: "low",
    });
    expect(adaptPractice(practice, undefined, { availableMinutes: 2 })).toMatchObject({
      minutes: 2,
      short: true,
    });
    expect(adaptPractice(practice, undefined, { availableMinutes: 3 })).toMatchObject({
      minutes: 3,
      short: false,
    });
  });

  it("changes modality with attempts and confidence", () => {
    const firstReturn = makeEntry(practice.id, { attempts: 1, confidence: 7 });
    expect(adaptPractice(practice, firstReturn).mode).toBe("interactive");
    const independent = makeEntry(practice.id, { attempts: 2, confidence: 8 });
    expect(adaptPractice(practice, independent).mode).toBe("independent");
    expect(adaptPractice(practice, independent).difficultyHint).toBe("stretch");
  });

  it("repeats shorter when confidence was low", () => {
    const lowConfidence = makeEntry(practice.id, { attempts: 3, confidence: 3 });
    const adaptation = adaptPractice(practice, lowConfidence);
    expect(adaptation.difficultyHint).toBe("repeat");
    expect(adaptation.mode).toBe("interactive");
    expect(adaptation.minutes).toBe(3);
  });

  it("keeps the planned duration at high energy", () => {
    expect(adaptPractice(practice, undefined, { energy: "high" }).minutes).toBe(5);
  });
});

describe("adaptive selection", () => {
  it("selects an explicit practice first", () => {
    const evidence = storeWith([
      makeEntry("hatha-yoga:L0:1", { completedAt: "2026-12-01T10:00:00.000Z" }),
    ]);
    const session = selectPractice(evidence, {
      now: NOW,
      practiceId: "observation:L2:3",
      continuePracticeId: "hatha-yoga:L1:1",
    });
    expect(session?.reason).toBe("explicit");
    expect(session?.practice.id).toBe("observation:L2:3");
  });

  it("resumes an in-progress practice before reviews", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", { completedAt: "2026-12-01T10:00:00.000Z" }),
    ]);
    const session = selectPractice(evidence, {
      now: NOW,
      continuePracticeId: "hatha-yoga:L1:1",
    });
    expect(session?.reason).toBe("continue");
    expect(session?.practice.id).toBe("hatha-yoga:L1:1");
  });

  it("picks the most overdue review when nothing else is chosen", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", { completedAt: "2026-12-20T10:00:00.000Z" }),
      makeEntry("hatha-yoga:L0:1", { completedAt: "2026-12-25T10:00:00.000Z" }),
    ]);
    const session = selectPractice(evidence, { now: NOW });
    expect(session?.reason).toBe("due-review");
    expect(session?.practice.id).toBe("observation:L0:1");
  });

  it("follows a chosen domain when the user picked one", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", { completedAt: "2026-12-01T10:00:00.000Z" }),
    ]);
    const session = selectPractice(evidence, { now: NOW, domainId: "hatha-yoga" });
    expect(session?.reason).toBe("chosen-domain");
    expect(session?.practice.id).toBe("hatha-yoga:L0:1");
    expect(session?.why).toContain("Hatha Yoga");
  });

  it("falls back to the weakest started domain", () => {
    const observationIds = ["L0:1", "L0:2", "L0:3", "L0:4", "L0:5", "L0:6"].map(
      (suffix) => `observation:${suffix}`,
    );
    const evidence = storeWith([
      ...observationIds.map((id) => makeEntry(id)),
      makeEntry("hatha-yoga:L0:1"),
    ]);
    const session = selectPractice(evidence, { now: NOW });
    expect(session?.reason).toBe("weakest-domain");
    expect(session?.practice.domainId).toBe("hatha-yoga");
    expect(session?.practice.id).toBe("hatha-yoga:L0:2");
  });

  it("starts with a foundation practice when there is no evidence", () => {
    const session = selectPractice(emptyStore(), { now: NOW });
    expect(session?.reason).toBe("foundation");
    expect(session?.practice.id).toBe("observation:L0:1");
    expect(session?.stages).toEqual(SESSION_STAGES);
    expect(session?.instructions).toEqual(session?.practice.instructions);
    expect(session?.inputs.length).toBeGreaterThan(0);
    expect(session?.outputs.length).toBeGreaterThan(0);
  });

  it("returns the same result through the blueprint helper", () => {
    const blueprint = buildSessionBlueprint(emptyStore(), { now: NOW, domainId: "observation" });
    expect(blueprint?.reason).toBe("chosen-domain");
    expect(blueprint?.nextLevelUnlockHint).toContain("L1");
  });
});
