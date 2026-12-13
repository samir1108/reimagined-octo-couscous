import { describe, expect, it } from "vitest";

import {
  buildWitnessRow,
  deriveWitnessReadings,
  isInformativeReflection,
  summarizeWitnessHistory,
  type WitnessSessionData,
} from "@/lib/intelligence/witnessSessions";

const reflection: WitnessSessionData = {
  sessionId: "sess-1",
  date: "2026-12-08T06:00:00Z",
  durationMinutes: 12,
  thoughtsObserved: "Planning, Work stress, Self-criticism",
  emotionsFelt: "Restless, Anxious, Calm",
  bodySensations: "Chest tightness, Jaw clenching",
  headNotes: "Kept planning tomorrow.",
  heartNotes: "Tight, then softer.",
  gutNotes: "",
  overallRating: 4,
  anythingStandOut: "The gap between two thoughts.",
};

describe("building the row the table has always wanted", () => {
  it("maps every form field onto its column", () => {
    const row = buildWitnessRow(reflection, "u1");
    expect(row.user_id).toBe("u1");
    expect(row.session_id).toBe("sess-1");
    expect(row.session_date).toBe("2026-12-08T06:00:00Z");
    expect(row.duration_minutes).toBe(12);
    expect(row.thoughts_observed).toBe("Planning, Work stress, Self-criticism");
    expect(row.emotions_felt).toBe("Restless, Anxious, Calm");
    expect(row.body_sensations).toBe("Chest tightness, Jaw clenching");
    expect(row.head_notes).toBe("Kept planning tomorrow.");
    expect(row.heart_notes).toBe("Tight, then softer.");
    expect(row.overall_rating).toBe(4);
    expect(row.standout_moment).toBe("The gap between two thoughts.");
  });

  it("writes null, never an empty string, for a field the reader left blank", () => {
    const row = buildWitnessRow({ ...reflection, gutNotes: "", anythingStandOut: "" }, "u1");
    expect(row.gut_notes).toBeNull();
    expect(row.standout_moment).toBeNull();
  });

  it("clamps a rating outside 1–5 rather than trusting the click", () => {
    expect(buildWitnessRow({ ...reflection, overallRating: 9 }, "u1").overall_rating).toBe(5);
    expect(buildWitnessRow({ ...reflection, overallRating: 0 }, "u1").overall_rating).toBe(1);
    expect(buildWitnessRow({ ...reflection, overallRating: Number.NaN }, "u1").overall_rating).toBeNull();
  });

  it("treats a missing session id as null", () => {
    expect(buildWitnessRow({ ...reflection, sessionId: "" }, "u1").session_id).toBeNull();
  });

  it("rounds a fractional duration instead of rejecting it", () => {
    expect(buildWitnessRow({ ...reflection, durationMinutes: 12.6 }, "u1").duration_minutes).toBe(13);
  });

  it("never invents a value the reader did not give", () => {
    const bare: WitnessSessionData = {
      sessionId: "", date: "2026-12-08T06:00:00Z", durationMinutes: 5,
      thoughtsObserved: "", emotionsFelt: "", bodySensations: "",
      headNotes: "", heartNotes: "", gutNotes: "", overallRating: 3, anythingStandOut: "",
    };
    const row = buildWitnessRow(bare, "u1");
    // Every field the reader left blank is null — not "", not "none", not a
    // derived placeholder. The only values present are the ones they gave.
    const blanks = Object.values(row).filter((v) => v === null);
    expect(blanks).toHaveLength(11);
    expect(Object.values(row).some((v) => v === "")).toBe(false);
    // What they DID give survives untouched.
    expect(row.duration_minutes).toBe(5);
    expect(row.overall_rating).toBe(3);
    expect(row.session_date).toBe("2026-12-08T06:00:00Z");
  });
});

describe("reading what the reader reported", () => {
  it("counts the tags they marked", () => {
    const readings = deriveWitnessReadings(reflection);
    const emotion = readings.find((r) => r.capability === "emotion_recognition")!;
    expect(emotion.reported).toBe(3);
    const body = readings.find((r) => r.capability === "body_recognition")!;
    expect(body.reported).toBe(2);
    const thought = readings.find((r) => r.capability === "thought_recognition")!;
    expect(thought.reported).toBe(3);
  });

  it("labels every reading as self-report, not measurement", () => {
    for (const reading of deriveWitnessReadings(reflection)) {
      expect(reading.note).toContain("not from measured attention");
    }
  });

  it("does not count 'Nothing specific' as an ability", () => {
    const readings = deriveWitnessReadings({
      ...reflection, emotionsFelt: "Nothing specific", thoughtsObserved: "Nothing specific",
    });
    expect(readings.find((r) => r.capability === "emotion_recognition")!.reported).toBe(0);
    expect(readings.find((r) => r.capability === "thought_recognition")!.reported).toBe(0);
  });

  it("credits written notes above a tap, because writing is deeper", () => {
    const tapsOnly = deriveWitnessReadings({ ...reflection, headNotes: "", heartNotes: "", gutNotes: "", anythingStandOut: "" });
    const withNotes = deriveWitnessReadings(reflection);
    expect(withNotes[0].score).toBeGreaterThan(tapsOnly[0].score);
  });

  it("keeps every score inside 0–1", () => {
    const many = deriveWitnessReadings({
      ...reflection,
      emotionsFelt: "Calm, Restless, Anxious, Peaceful, Focused, Scattered, Heavy, Light, Tense",
      thoughtsObserved: "Work stress, Relationship worry, Money anxiety, Future fear, Past regret, Self-criticism, Planning",
    });
    for (const reading of many) {
      expect(reading.score).toBeGreaterThanOrEqual(0);
      expect(reading.score).toBeLessThanOrEqual(1);
    }
  });
});

describe("summarising a history", () => {
  it("counts tag frequencies the way MindMap does", () => {
    const rows = [
      buildWitnessRow(reflection, "u"),
      buildWitnessRow({
        ...reflection,
        emotionsFelt: "Anxious, Calm", bodySensations: "Chest tightness", thoughtsObserved: "Planning",
        overallRating: 2,
      }, "u"),
    ];
    const summary = summarizeWitnessHistory(rows);
    expect(summary.sessions).toBe(2);
    expect(summary.informative).toBe(2);
    expect(summary.topEmotions[0]).toEqual(["Anxious", 2]);
    expect(summary.topBody[0]).toEqual(["Chest tightness", 2]);
    expect(summary.averageRating).toBe(3);
  });

  it("returns nothing usable for an empty history", () => {
    expect(summarizeWitnessHistory([]).sessions).toBe(0);
    expect(summarizeWitnessHistory([]).averageRating).toBeNull();
  });

  it("separates sittings that carried reflection from those that did not", () => {
    const rows = [
      buildWitnessRow(reflection, "u"),
      buildWitnessRow({ ...reflection, emotionsFelt: "", bodySensations: "", thoughtsObserved: "" }, "u"),
    ];
    expect(summarizeWitnessHistory(rows).sessions).toBe(2);
    expect(summarizeWitnessHistory(rows).informative).toBe(1);
  });
});

describe("a reflection worth keeping", () => {
  it("requires something the reader actually said", () => {
    expect(isInformativeReflection(reflection)).toBe(true);
    expect(isInformativeReflection({
      ...reflection, emotionsFelt: "", bodySensations: "", thoughtsObserved: "", anythingStandOut: "",
    })).toBe(false);
  });
});