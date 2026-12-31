import { describe, expect, it } from "vitest";
import { parsePracticeId } from "./ids";
import {
  buildPracticeTimeline,
  buildWeeklyPracticeReport,
  evidenceToCsv,
  evidenceToJson,
} from "./report";
import type { PracticeEvidenceEntryV3, PracticeEvidenceV3 } from "./types";

const NOW = new Date("2026-12-30T15:00:00.000Z");
const DAY_MS = 24 * 60 * 60 * 1000;

function makeEntry(
  practiceId: string,
  daysAgo: number,
  overrides: Partial<PracticeEvidenceEntryV3> = {},
): PracticeEvidenceEntryV3 {
  const parsed = parsePracticeId(practiceId);
  if (!parsed) throw new Error(`bad id ${practiceId}`);
  return {
    practiceId,
    domainId: parsed.domainId,
    level: parsed.level,
    completedAt: new Date(NOW.getTime() - daysAgo * DAY_MS).toISOString(),
    selfReport: 8,
    confidence: 7,
    attempts: 1,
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

describe("weekly practice report", () => {
  it("summarises the last seven days only", () => {
    const evidence = storeWith([
      makeEntry("observation:L0:1", 0, { durationSec: 600, selfReport: 8, confidence: 7 }),
      makeEntry("hatha-yoga:L0:1", 2, { durationSec: 300, selfReport: 6, confidence: 5 }),
      makeEntry("observation:L0:2", 3, { selfReport: 7, confidence: 7 }),
      makeEntry("bhakti-yoga:L0:1", 10, { durationSec: 600 }),
    ]);
    const report = buildWeeklyPracticeReport(evidence, NOW);

    expect(report.from).toBe("2026-12-24");
    expect(report.to).toBe("2026-12-30");
    expect(report.practices).toBe(3);
    expect(report.minutes).toBe(15);
    expect(report.activeDays).toBe(3);
    expect(report.averageSelfReport).toBe(7);
    expect(report.averageConfidence).toBe(6.33);
    expect(report.byLevel).toEqual({ L0: 3, L1: 0, L2: 0, L3: 0, L4: 0, L5: 0 });
    expect(report.byFamily[0]).toMatchObject({
      familyId: "consciousness-awareness",
      count: 2,
      minutes: 10,
    });
    expect(report.byFamily[1]).toMatchObject({ familyId: "spiritual-yogic", count: 1 });
    expect(report.topDomainId).toBe("observation");
  });

  it("handles empty evidence", () => {
    const report = buildWeeklyPracticeReport(
      { version: 3, updatedAt: NOW.toISOString(), entries: {} },
      NOW,
    );
    expect(report.practices).toBe(0);
    expect(report.minutes).toBe(0);
    expect(report.activeDays).toBe(0);
    expect(report.byFamily).toEqual([]);
    expect(report.topDomainId).toBeNull();
  });
});

describe("practice timeline", () => {
  it("lists events newest first with names and respects the limit", () => {
    const evidence = storeWith([
      makeEntry("bhakti-yoga:L0:1", 10),
      makeEntry("observation:L0:1", 0, { durationSec: 600 }),
      makeEntry("hatha-yoga:L0:1", 2, { durationSec: 300 }),
    ]);
    const timeline = buildPracticeTimeline(evidence);
    expect(timeline).toHaveLength(3);
    expect(timeline[0].practiceId).toBe("observation:L0:1");
    expect(timeline[0].practiceName).toBe("30-second surroundings observation");
    expect(timeline[0].domainName).toBe("Observation");
    expect(timeline[0].minutes).toBe(10);
    expect(timeline[1].practiceId).toBe("hatha-yoga:L0:1");
    expect(buildPracticeTimeline(evidence, 2)).toHaveLength(2);
  });
});

describe("practice evidence export", () => {
  const evidence = storeWith([
    makeEntry("observation:L0:1", 0, {
      note: 'He said "wow", then left',
      integration: "Morning routine",
      durationSec: 600,
      observations: 3,
    }),
    makeEntry("hatha-yoga:L0:1", 2),
  ]);

  it("exports valid JSON round-trip", () => {
    expect(JSON.parse(evidenceToJson(evidence))).toEqual(evidence);
  });

  it("exports CSV with headers, escaping and one row per practice", () => {
    const csv = evidenceToCsv(evidence);
    const lines = csv.split("\n");
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe(
      "practice_id,domain_id,level,completed_at,self_report,confidence,attempts,observations,note,integration,duration_sec,source",
    );
    expect(csv).toContain('"He said ""wow"", then left"');
    expect(csv).toContain("observation:L0:1,observation,L0");
  });
});
