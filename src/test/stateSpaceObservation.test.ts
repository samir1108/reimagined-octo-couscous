import { describe, expect, it } from "vitest";

import {
  AWARENESS_LEVELS,
  DEFAULT_STATE_READING,
  MEMORY_LAYERS,
  NETI_NETI_LAYERS,
  OBSERVATION_LIKERT_LABELS,
  OBSERVATION_QUESTIONS,
  SELF_INQUIRY_SEQUENCE,
  STATE_AXES,
  assessMetaAwareness,
  awarenessLevelFor,
  classifyMemoryLayer,
  memoryArchitectureSummary,
  memoryRetention,
  netiNetiSequence,
  normalizeStateSpace,
  observationBand,
  scoreObservationAssessment,
  selfInquirySequence,
  stateReadingFromRow,
  stateSpaceSummary,
} from "@/lib/framework";
import {
  listObservationAssessments,
  listStateSpaceReadings,
  saveObservationAssessment,
  saveStateSpaceReading,
} from "@/lib/framework/persistence";

/**
 * P2 — State Space Navigator, Observation assessment, recursive awareness /
 * Neti Neti / self-inquiry, and the four-layer memory architecture.
 */

function fakeClient(opts: { fail?: boolean } = {}) {
  const rows: Record<string, Record<string, unknown>[]> = {};
  const client = {
    from(table: string) {
      rows[table] ??= [];
      return {
        async insert(payload: Record<string, unknown>[]) {
          if (opts.fail) return { error: { message: "boom" } };
          rows[table].push(...payload);
          return { error: null };
        },
        select() {
          const chain = {
            eq: () => chain,
            order: () => chain,
            async limit(n: number) {
              if (opts.fail) return { data: null, error: { message: "boom" } };
              return { data: rows[table].slice(0, n), error: null };
            },
          };
          return chain;
        },
      };
    },
  };
  return { client, rows };
}

describe("State Space Navigator", () => {
  it("defines six axes and normalizes readings with descriptors", () => {
    expect(STATE_AXES).toHaveLength(6);
    expect(STATE_AXES.map((a) => a.id)).toEqual(["alertness", "selfAwareness", "valence", "clarity", "openness", "temporal"]);
    const neutral = normalizeStateSpace({});
    expect(neutral).toHaveLength(6);
    expect(neutral.every((p) => p.value === 5 && p.normalized === 0.5)).toBe(true);
    expect(neutral.find((p) => p.axis === "alertness")?.descriptor).toBe("Alert");

    const extreme = normalizeStateSpace({ alertness: 99, valence: -5, awareness: 4 } as never);
    expect(extreme.find((p) => p.axis === "alertness")?.value).toBe(10);
    expect(extreme.find((p) => p.axis === "valence")?.value).toBe(0);
    expect(extreme.find((p) => p.axis === "alertness")?.descriptor).toBe("Hyperalert");
    expect(extreme.find((p) => p.axis === "valence")?.descriptor).toBe("Distress");
    expect(DEFAULT_STATE_READING.selfAwareness).toBe(5);
  });

  it("summarises the position with dominant axis and centredness", () => {
    const centred = stateSpaceSummary({});
    expect(centred.balance).toBe(10);
    expect(centred.label).toBe("Centred and even");

    const loud = stateSpaceSummary({ clarity: 10, alertness: 5, selfAwareness: 5, valence: 5, openness: 5, temporal: 5 });
    expect(loud.dominant).toBe("clarity");
    expect(loud.dominantDescriptor).toBe("Radiant");
    expect(loud.label).toContain("Cognitive clarity");
    expect(loud.balance).toBeLessThan(10);
  });

  it("maps snake_case rows back to the reading shape", () => {
    const r = stateReadingFromRow({ alertness: 7, self_awareness: 4, valence: 6, clarity: 8, openness: 2, temporal: 5 });
    expect(r).toEqual({ alertness: 7, selfAwareness: 4, valence: 6, clarity: 8, openness: 2, temporal: 5 });
  });
});

describe("Observation assessment", () => {
  it("has eight questions across eight dimensions with a five-point scale", () => {
    expect(OBSERVATION_QUESTIONS).toHaveLength(8);
    expect(new Set(OBSERVATION_QUESTIONS.map((q) => q.dim)).size).toBe(8);
    expect(OBSERVATION_LIKERT_LABELS).toHaveLength(5);
  });

  it("scores answered dimensions only and reports null when unanswered", () => {
    const none = scoreObservationAssessment({});
    expect(none.overall).toBeNull();
    expect(none.band).toBeNull();
    expect(none.answered).toBe(0);
    expect(none.dimensions.every((d) => d.score === null)).toBe(true);

    const partial = scoreObservationAssessment({ obs_sensory: 4, obs_thought: 2 });
    expect(partial.answered).toBe(2);
    expect(partial.overall).toBe(7.5);
    expect(partial.strongest).toBeNull();

    const all = Object.fromEntries(OBSERVATION_QUESTIONS.map((q) => [q.id, 4]));
    const deep = scoreObservationAssessment(all);
    expect(deep.overall).toBe(10);
    expect(deep.band).toBe("deep");
    expect(deep.strongest).not.toBeNull();
    expect(deep.askingForPractice).not.toBeNull();

    const mixed = scoreObservationAssessment({ ...all, obs_honesty: 0 });
    expect(mixed.askingForPractice).toBe("honesty");
    expect(mixed.strongest).not.toBe("honesty");
    expect(mixed.note.toLowerCase()).toContain("self-report");
  });

  it("maps bands at the boundaries", () => {
    expect(observationBand(0).id).toBe("beginning");
    expect(observationBand(3).id).toBe("developing");
    expect(observationBand(5.5).id).toBe("steady");
    expect(observationBand(7.5).id).toBe("deep");
  });
});

describe("Recursive awareness, Neti Neti, self-inquiry", () => {
  it("reads witness language above identification language", () => {
    expect(AWARENESS_LEVELS).toHaveLength(4);
    const witness = assessMetaAwareness(
      "I noticed anger rise and I came back to the breath. I am aware of the tightness in my chest, I see that it passes.",
    );
    expect(witness.witnessHits).toBeGreaterThan(0);
    expect(witness.returnHits).toBeGreaterThan(0);
    expect(witness.metaScore).toBeGreaterThan(2);
    expect(witness.level).not.toBe("identified");

    const identified = assessMetaAwareness("I am angry. I always do this. I can't stop, I hate it and I need it to end.");
    expect(identified.identificationHits).toBeGreaterThanOrEqual(3);
    expect(identified.metaScore).toBe(0);
    expect(identified.level).toBe("identified");

    const empty = assessMetaAwareness("");
    expect(empty.metaScore).toBe(0);
    expect(empty.words).toBe(0);
    expect(empty.note.toLowerCase()).toContain("not a measurement");
  });

  it("maps scores to awareness levels", () => {
    expect(awarenessLevelFor(0).id).toBe("identified");
    expect(awarenessLevelFor(2.5).id).toBe("noticing");
    expect(awarenessLevelFor(5).id).toBe("observing");
    expect(awarenessLevelFor(8).id).toBe("witnessing");
  });

  it("provides the seven Neti Neti layers and the six-stage self-inquiry", () => {
    expect(NETI_NETI_LAYERS).toHaveLength(7);
    expect(new Set(NETI_NETI_LAYERS.map((l) => l.id)).size).toBe(7);
    expect(netiNetiSequence().map((l) => l.id)).toEqual(NETI_NETI_LAYERS.map((l) => l.id));
    for (const layer of NETI_NETI_LAYERS) {
      expect(layer.negation.length).toBeGreaterThan(3);
      expect(layer.prompt.length).toBeGreaterThan(10);
      expect(layer.residue.length).toBeGreaterThan(5);
    }
    expect(NETI_NETI_LAYERS.find((l) => l.id === "knower")?.negation).toBe("Not even this knower");

    expect(SELF_INQUIRY_SEQUENCE).toHaveLength(6);
    expect(selfInquirySequence().map((s) => s.stage)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(SELF_INQUIRY_SEQUENCE[0].question).toBe("Who am I?");
  });
});

describe("Memory architecture", () => {
  it("defines four layers with honest retention curves", () => {
    expect(MEMORY_LAYERS).toHaveLength(4);
    expect(MEMORY_LAYERS.map((l) => l.id)).toEqual(["session", "short_term", "long_term", "pattern"]);
    expect(memoryRetention("session", 0)).toBe(1);
    expect(memoryRetention("session", 0.5)).toBe(0.5);
    expect(memoryRetention("session", 1)).toBe(0.25);
    expect(memoryRetention("short_term", 30)).toBe(0.5);
    expect(memoryRetention("long_term", 9999)).toBe(1);
    expect(memoryRetention("pattern", 500)).toBe(1);
    expect(memoryRetention("nope" as never, 1)).toBe(0);
  });

  it("classifies signals into layers by salience and kind", () => {
    expect(classifyMemoryLayer({ salience: 2 })).toBe("session");
    expect(classifyMemoryLayer({ salience: 5 })).toBe("short_term");
    expect(classifyMemoryLayer({ salience: 8 })).toBe("long_term");
    expect(classifyMemoryLayer({ salience: 1, kind: "pattern" })).toBe("pattern");
    expect(classifyMemoryLayer({ salience: 10, kind: "sensation" })).toBe("session");
    expect(classifyMemoryLayer({ salience: 5, kind: "insight" })).toBe("long_term");
    expect(classifyMemoryLayer({ salience: 3, kind: "insight" })).toBe("short_term");
  });

  it("summarises memory architecture events without throwing on empty input", () => {
    const summary = memoryArchitectureSummary([
      { layer: "session", ageDays: 0.5 },
      { layer: "session", ageDays: 0 },
      { layer: "long_term", ageDays: 1000 },
    ]);
    expect(summary).toHaveLength(4);
    expect(summary.find((s) => s.id === "session")).toMatchObject({ count: 2, meanRetention: 0.75 });
    expect(summary.find((s) => s.id === "long_term")).toMatchObject({ count: 1, meanRetention: 1 });
    expect(summary.find((s) => s.id === "pattern")).toMatchObject({ count: 0, meanRetention: 0 });
    expect(memoryArchitectureSummary([]).every((s) => s.count === 0)).toBe(true);
  });
});

describe("P2 persistence (state-space readings + observation assessments)", () => {
  it("saves and lists state-space readings", async () => {
    const { client, rows } = fakeClient();
    const saved = await saveStateSpaceReading(client, "u1", { alertness: 7, openness: 3 }, "morning");
    expect(saved).not.toBeNull();
    expect(saved?.reading.alertness).toBe(7);
    expect(saved?.reading.selfAwareness).toBe(5);
    expect(saved?.note).toBe("morning");
    expect(rows.state_space_readings[0]).toMatchObject({
      user_id: "u1",
      alertness: 7,
      self_awareness: 5,
      openness: 3,
      note: "morning",
    });
    const list = await listStateSpaceReadings(client, "u1", 10);
    expect(list).toHaveLength(1);
    expect(list[0].reading.alertness).toBe(7);

    expect(await saveStateSpaceReading(client, "", {})).toBeNull();
    expect(await saveStateSpaceReading(fakeClient({ fail: true }).client, "u1", {})).toBeNull();
    expect(await listStateSpaceReadings(client, "")).toEqual([]);
    expect(await listStateSpaceReadings(fakeClient({ fail: true }).client, "u1")).toEqual([]);
  });

  it("saves and lists observation assessment results", async () => {
    const { client, rows } = fakeClient();
    const result = scoreObservationAssessment(Object.fromEntries(OBSERVATION_QUESTIONS.map((q) => [q.id, 3])));
    expect(await saveObservationAssessment(client, "u1", result)).toBe(true);
    expect(rows.observation_assessments[0]).toMatchObject({ user_id: "u1", overall: 7.5, band: "Deep" });
    expect((rows.observation_assessments[0].subscores as Record<string, number>).sensory).toBe(7.5);

    const emptyResult = scoreObservationAssessment({});
    expect(await saveObservationAssessment(client, "u1", emptyResult)).toBe(false);
    expect(await saveObservationAssessment(client, "", result)).toBe(false);
    expect(await saveObservationAssessment(fakeClient({ fail: true }).client, "u1", result)).toBe(false);

    rows.observation_assessments.push({ id: "a2", at: "2026-12-20T06:00:00.000Z", overall: 6.2, band: "Steady" });
    const history = await listObservationAssessments(client, "u1", 5);
    expect(history).toHaveLength(2);
    expect(history[1]).toMatchObject({ id: "a2", overall: 6.2, band: "Steady" });
    expect(await listObservationAssessments(client, "")).toEqual([]);
  });
});
