import { describe, expect, it } from "vitest";
import { parsePracticeId } from "./ids";
import {
  buildTodayModel,
  timeOfDayFor,
} from "./today";
import type { PracticeEvidenceEntryV3, PracticeEvidenceV3 } from "./types";

const NOW = new Date(2026, 11, 30, 9, 0, 0);
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

function emptyStore(): PracticeEvidenceV3 {
  return { version: 3, updatedAt: NOW.toISOString(), entries: {} };
}

function makeEntry(
  practiceId: string,
  completedAt: string,
  overrides: Partial<PracticeEvidenceEntryV3> = {},
): PracticeEvidenceEntryV3 {
  const parsed = parsePracticeId(practiceId);
  if (!parsed) throw new Error(`bad id ${practiceId}`);
  return {
    practiceId,
    domainId: parsed.domainId,
    level: parsed.level,
    completedAt,
    selfReport: 8,
    confidence: 7,
    attempts: 1,
    integration: "Reading",
    ...overrides,
  };
}

function storeWith(entries: PracticeEvidenceEntryV3[]): PracticeEvidenceV3 {
  return {
    version: 3,
    updatedAt: NOW.toISOString(),
    entries: Object.fromEntries(entries.map((entry) => [entry.practiceId, entry])),
  };
}

describe("time of day", () => {
  it("maps hours to morning, afternoon, evening and night", () => {
    expect([5, 11].map(timeOfDayFor)).toEqual(["morning", "morning"]);
    expect([12, 16].map(timeOfDayFor)).toEqual(["afternoon", "afternoon"]);
    expect([17, 21].map(timeOfDayFor)).toEqual(["evening", "evening"]);
    expect([22, 0, 4].map(timeOfDayFor)).toEqual(["night", "night", "night"]);
  });
});

describe("today model", () => {
  it("recommends a foundation practice for a fresh user", () => {
    const model = buildTodayModel(emptyStore(), { now: NOW });
    expect(model.timeOfDay).toBe("morning");
    expect(model.headline).toBe("Morning is a good time to begin.");
    expect(model.dueCount).toBe(0);
    expect(model.continuation).toBeNull();
    expect(model.recommended?.reason).toBe("foundation");
    expect(model.primary).toBe(model.recommended);
    expect(model.primary?.practice.id).toBe("observation:L0:1");
    expect(model.rhythm.currentStreak).toBe(0);
    expect(model.availableMinutes).toBeNull();
  });

  it("puts an in-progress practice first", () => {
    const model = buildTodayModel(emptyStore(), {
      now: NOW,
      continuePracticeId: "hatha-yoga:L1:1",
    });
    expect(model.continuation?.reason).toBe("continue");
    expect(model.continuation?.practice.id).toBe("hatha-yoga:L1:1");
    expect(model.primary).toBe(model.continuation);
    expect(model.recommended?.reason).toBe("foundation");
    expect(model.headline).toBe("Continue where you left off.");
  });

  it("surfaces the due review count", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", new Date(NOW.getTime() - 5 * DAY).toISOString()),
      makeEntry("hatha-yoga:L0:1", new Date(NOW.getTime() - 2 * DAY).toISOString()),
    ]);
    const model = buildTodayModel(evidence, { now: NOW });
    expect(model.dueCount).toBe(2);
    expect(model.recommended?.reason).toBe("due-review");
    expect(model.headline).toBe("2 reviews ready.");
    expect(model.primary).toBe(model.recommended);
  });

  it("shows a single review in the singular", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", new Date(NOW.getTime() - 5 * DAY).toISOString()),
    ]);
    const model = buildTodayModel(evidence, { now: NOW });
    expect(model.headline).toBe("1 review ready.");
  });

  it("shows the streak when neither review nor continuation is waiting", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", new Date(NOW.getTime() - 1 * HOUR).toISOString()),
      makeEntry("observation:L0:2", new Date(NOW.getTime() - 23 * HOUR).toISOString()),
    ]);
    const model = buildTodayModel(evidence, { now: NOW });
    expect(model.rhythm.currentStreak).toBe(2);
    expect(model.dueCount).toBe(0);
    expect(model.headline).toBe("2-day rhythm. Keep it gentle today.");
  });

  it("applies energy and available minutes to the session", () => {
    const model = buildTodayModel(emptyStore(), {
      now: NOW,
      energy: "low",
      availableMinutes: 1,
    });
    expect(model.energy).toBe("low");
    expect(model.availableMinutes).toBe(1);
    expect(model.primary?.adaptation.short).toBe(true);
    expect(model.primary?.adaptation.minutes).toBe(1);
  });

  it("uses the time of day in the headline", () => {
    const evening = buildTodayModel(emptyStore(), { now: new Date(2026, 11, 30, 20, 0, 0) });
    expect(evening.timeOfDay).toBe("evening");
    expect(evening.headline).toBe("Evening is a good time to begin.");

    const night = buildTodayModel(emptyStore(), { now: new Date(2026, 11, 30, 23, 0, 0) });
    expect(night.timeOfDay).toBe("night");
    expect(night.headline).toBe("Night is a good time to begin.");
  });
});
