import { describe, expect, it } from "vitest";
import { getUniversePracticeById } from "./library";
import { buildHumanMirror } from "./mirror";
import { recordPracticeCompletion } from "./record";
import { rhythmStats } from "./rhythm";
import type { PracticeEvidenceV3 } from "./types";

const NOW = new Date("2026-12-30T10:00:00.000Z");

function emptyStore(): PracticeEvidenceV3 {
  return { version: 3, updatedAt: NOW.toISOString(), entries: {} };
}

function practice(id: string) {
  const spec = getUniversePracticeById(id);
  if (!spec) throw new Error(`missing practice ${id}`);
  return spec;
}

describe("practice completion recording", () => {
  it("writes a complete v3 entry and increments attempts", () => {
    const spec = practice("observation:L0:1");
    const first = recordPracticeCompletion({
      evidence: emptyStore(),
      practice: spec,
      selfReport: 8,
      confidence: 7,
      integration: "Morning routine",
      note: "Felt settled",
      observations: 3,
      durationSec: 120,
      now: NOW,
    });

    expect(first.attempts).toBe(1);
    expect(first.entry).toMatchObject({
      practiceId: "observation:L0:1",
      domainId: "observation",
      level: "L0",
      completedAt: NOW.toISOString(),
      selfReport: 8,
      confidence: 7,
      attempts: 1,
      integration: "Morning routine",
      note: "Felt settled",
      observations: 3,
      durationSec: 120,
      source: "practice",
    });
    expect(first.evidence.entries["observation:L0:1"]).toEqual(first.entry);

    const second = recordPracticeCompletion({
      evidence: first.evidence,
      practice: spec,
      selfReport: 9,
      confidence: 8,
      now: NOW,
    });
    expect(second.attempts).toBe(2);
    expect(second.evidence.entries["observation:L0:1"].attempts).toBe(2);
    expect(second.evidence.entries["observation:L0:1"].selfReport).toBe(9);
  });

  it("unlocks the next level once the gate criteria are met", () => {
    let evidence = emptyStore();
    let unlocked: string | null = null;
    for (let index = 1; index <= 6; index += 1) {
      const result = recordPracticeCompletion({
        evidence,
        practice: practice(`observation:L0:${index}`),
        selfReport: 8,
        confidence: 7,
        integration: "Reading",
        now: NOW,
      });
      evidence = result.evidence;
      if (index < 6) expect(result.unlockedLevel).toBeNull();
      else unlocked = result.unlockedLevel;
    }
    expect(unlocked).toBe("L1");

    const finalProgression = recordPracticeCompletion({
      evidence,
      practice: practice("observation:L1:1"),
      selfReport: 8,
      confidence: 7,
      integration: "Reading",
      now: NOW,
    }).progression;
    expect(finalProgression?.currentLevel).toBe("L1");
    expect(finalProgression?.levels[0].criteriaMet).toBe(true);
  });

  it("updates the human mirror and streak", () => {
    const result = recordPracticeCompletion({
      evidence: emptyStore(),
      practice: practice("observation:L0:1"),
      selfReport: 9,
      confidence: 8,
      now: NOW,
    });

    const mirror = buildHumanMirror(result.evidence);
    const domain = mirror.domains.find((item) => item.domainId === "observation");
    expect(domain?.completed).toBe(1);
    expect(domain?.signal).toBe("uncertainty");
    expect(mirror.totals.completed).toBe(1);

    const rhythm = rhythmStats(result.evidence, NOW);
    expect(rhythm.totalEntries).toBe(1);
    expect(rhythm.currentStreak).toBe(1);
    expect(rhythm.practicedToday).toBe(true);
  });

  it("returns the next recommendation for the domain", () => {
    const result = recordPracticeCompletion({
      evidence: emptyStore(),
      practice: practice("observation:L0:1"),
      selfReport: 8,
      confidence: 7,
      integration: "Reading",
      now: NOW,
    });
    expect(result.nextPractice?.id).toBe("observation:L0:2");
    expect(result.nextSession).not.toBeNull();
    expect(result.nextSession?.practice.domainId).toBe("observation");
  });

  it("trims empty notes and drops zero observations", () => {
    const result = recordPracticeCompletion({
      evidence: emptyStore(),
      practice: practice("observation:L0:1"),
      selfReport: 8,
      confidence: 7,
      note: "   ",
      observations: 0,
      now: NOW,
    });
    expect(result.entry.note).toBeUndefined();
    expect(result.entry.observations).toBeUndefined();
  });
});
