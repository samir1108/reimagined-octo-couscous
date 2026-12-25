import { describe, expect, it } from "vitest";

import type { OutcomeRecord } from "@/lib/intelligence/outcomeLedger";
import {
  CORE_LOOPS,
  CORE_LOOP_LABELS,
  DATA_PRACTICES,
  SENSOR_CHANNELS,
  buildConsciousnessMap,
  buildVAssessmentFromOutcomes,
  capacityEvidenceFromOutcomes,
  coreLoopsForText,
  coreLoopsFromLoopIds,
  coreLoopsFromOutcomes,
  coreLoopForCategory,
  estimateVoicePace,
  integrateCapacitiesFromOutcomes,
  outcomeEvidenceByDomain,
  readCapacities,
  sensorNoteFromSamples,
  sensorSignalsFromSamples,
  sensorSummary,
  subdimensionEvidenceFromOutcomes,
  universeDomainOf,
  vSubdimensionsFromOutcomes,
} from "@/lib/framework";

/**
 * P3 — outcome → model loop, seven-core-loop mapping, and the sensor/privacy
 * lane. No new screens; every inference stays honest.
 */

const o = (
  practiceId: string,
  helped: OutcomeRecord["helped"] = null,
  loopId: string | null = null,
): OutcomeRecord => ({
  practiceId,
  loopId,
  at: "2026-12-20T00:00:00.000Z",
  completed: true,
  helped,
});

describe("seven core loops mapping", () => {
  it("defines seven core loops with core fears and labels", () => {
    expect(CORE_LOOPS).toHaveLength(7);
    expect(CORE_LOOPS.map((l) => l.id)).toEqual(["origin", "worth", "safety", "power", "connection", "identity", "compulsion"]);
    expect(CORE_LOOP_LABELS.worth).toBe("Worth");
    expect(CORE_LOOPS.find((l) => l.id === "worth")?.coreFear).toContain("enough");
  });

  it("maps legacy loop categories onto core loops", () => {
    expect(coreLoopForCategory("validation")).toBe("worth");
    expect(coreLoopForCategory("control")).toBe("power");
    expect(coreLoopForCategory("avoidance")).toBe("safety");
    expect(coreLoopForCategory("attachment")).toBe("connection");
    expect(coreLoopForCategory("comparison")).toBe("worth");
    expect(coreLoopForCategory("narrative")).toBe("identity");
    expect(coreLoopForCategory("survival")).toBe("origin");
    expect(coreLoopForCategory("habit")).toBe("compulsion");
    expect(coreLoopForCategory("relationship")).toBe("connection");
    expect(coreLoopForCategory("scarcity")).toBe("safety");
    expect(coreLoopForCategory("unknown-cat")).toBeNull();
    expect(coreLoopForCategory(null)).toBeNull();
  });

  it("reads core loops from free text and from loop-library ids", () => {
    expect(coreLoopsForText("people pleasing and the need for control")).toEqual(
      expect.arrayContaining(["power", "connection"]),
    );
    expect(coreLoopsForText("")).toEqual([]);

    const fromIds = coreLoopsFromLoopIds(["VAL001", "NOPE999"]);
    expect(fromIds).toContain("worth");
    expect(fromIds[0]).toBe("worth");
    expect(fromIds).not.toContain("power");
    expect(coreLoopsFromLoopIds([])).toEqual([]);
  });
});

describe("outcome → H-12 capacities and V sub-dimensions", () => {
  it("parses universe:<domain> outcomes only", () => {
    expect(universeDomainOf("universe:body")).toBe("body");
    expect(universeDomainOf("universe:discipline")).toBe("discipline");
    expect(universeDomainOf("observe_gap")).toBeNull();
    expect(universeDomainOf("universe:not_a_domain")).toBeNull();
  });

  it("aggregates helped rates by universe domain", () => {
    const outcomes = [
      o("universe:discipline", "yes"),
      o("universe:discipline", "somewhat"),
      o("universe:discipline", null),
      o("universe:body", "yes"),
      o("observe_gap", "yes"),
    ];
    const evidence = outcomeEvidenceByDomain(outcomes);
    expect(evidence).toEqual([
      { domain: "discipline", sessions: 3, answered: 2, helpedRate: 0.75 },
      { domain: "body", sessions: 1, answered: 1, helpedRate: 1 },
    ]);
    expect(outcomeEvidenceByDomain([])).toEqual([]);
  });

  it("folds helped outcomes into unmeasured capacities as inferred, never measured", () => {
    const outcomes = [
      o("universe:discipline", "yes"),
      o("universe:discipline", "somewhat"),
      o("universe:discipline", null),
      o("universe:body", "yes"),
    ];
    const capEv = capacityEvidenceFromOutcomes(outcomes);
    expect(capEv.dedication.helpedRate).toBe(0.75);
    expect(capEv.dedication.sessions).toBe(3);
    expect(capEv.presence.helpedRate).toBe(1);
    expect(capEv.awareness.sessions).toBe(0);
    expect(capEv.awareness.helpedRate).toBeNull();

    const base = readCapacities(null);
    const merged = integrateCapacitiesFromOutcomes(base, outcomes);
    const dedication = merged.find((c) => c.id === "dedication")!;
    expect(dedication.score).toBe(7.5);
    expect(dedication.evidence).toBe("inferred");
    expect(dedication.stage).toBe("mastery");
    expect(dedication.confidence).toBe(0.3);

    const awareness = merged.find((c) => c.id === "awareness")!;
    expect(awareness.score).toBeNull();
    expect(awareness.evidence).toBe("unmeasured");

    // Measured readings stay untouched even when outcomes exist.
    const measuredBase = base.map((c) => (c.id === "dedication" ? { ...c, score: 4, evidence: "measured" as const } : c));
    const merged2 = integrateCapacitiesFromOutcomes(measuredBase, outcomes);
    expect(merged2.find((c) => c.id === "dedication")?.score).toBe(4);
    expect(merged2.find((c) => c.id === "dedication")?.evidence).toBe("measured");

    // No outcomes → nothing changes.
    expect(integrateCapacitiesFromOutcomes(base, [])).toEqual(base);
  });

  it("derives V sub-dimensions and a V assessment from outcomes", () => {
    const outcomes = [
      o("universe:discipline", "yes"),
      o("universe:discipline", "somewhat"),
      o("universe:body", "yes"),
    ];
    const subEv = subdimensionEvidenceFromOutcomes(outcomes);
    expect(subEv.situationalResponse.helpedRate).toBe(0.75);
    expect(subEv.bodyAwareness.helpedRate).toBe(1);

    const dims = vSubdimensionsFromOutcomes(outcomes);
    expect(dims.situationalResponse).toBe(7.5);
    expect(dims.bodyAwareness).toBe(10);
    expect(dims.thoughtAwareness).toBeUndefined();

    const assessment = buildVAssessmentFromOutcomes(outcomes);
    expect(assessment.overall).toBeCloseTo((7.5 + 10) / 2, 5);
    expect(assessment.confidence).toBe(0.06);

    const empty = buildVAssessmentFromOutcomes([]);
    expect(empty.overall).toBe(0);
    expect(empty.confidence).toBe(0);
  });

  it("maps loop tags on outcomes to core loops", () => {
    const outcomes = [o("universe:body", "yes", "VAL001")];
    expect(coreLoopsFromOutcomes(outcomes)).toContain("worth");
    expect(coreLoopsFromOutcomes([])).toEqual([]);
  });

  it("shows inferred loops and sensor notes on the existing Consciousness Map", () => {
    const map = buildConsciousnessMap({
      loops: { active: 2, core: "Worth, Power" },
      hOverall: 0.5,
      capacities: readCapacities(null),
      sensorNote: "Device lane: HRV (RMSSD) 60ms",
    });
    const byId = new Map(map.map((d) => [d.id, d]));
    expect(byId.get("loops")?.status).toBe("inferred");
    expect(byId.get("loops")?.value).toBe("2 active · Worth, Power");
    expect(byId.get("horizontal")?.note).toContain("Device lane: HRV (RMSSD) 60ms");
  });
});

describe("sensor lane & privacy posture", () => {
  it("lists supported, derived and not-yet sensor channels", () => {
    expect(SENSOR_CHANNELS.find((c) => c.id === "hrv_rmssd")?.status).toBe("supported");
    expect(SENSOR_CHANNELS.find((c) => c.id === "breath_rate")?.status).toBe("not_yet");
    expect(SENSOR_CHANNELS.find((c) => c.id === "voice_pace")?.status).toBe("derived");
  });

  it("normalises health-bridge samples and drops unknown metrics", () => {
    const signals = sensorSignalsFromSamples([
      { metric: "hrv_rmssd", value: 60 },
      { metric: "rhr", value: 50 },
      { metric: "sleep_score", value: 80 },
      { metric: "spo2", value: 97 },
      { metric: "unknown" as never, value: 1 },
    ]);
    expect(signals).toHaveLength(4);
    expect(signals.find((s) => s.metric === "hrv_rmssd")).toMatchObject({ value: 60, unit: "ms", normalized: 0.8 });
    expect(signals.find((s) => s.metric === "rhr")?.normalized).toBe(0.76);
    expect(signals.find((s) => s.metric === "sleep_score")?.normalized).toBe(0.8);
    expect(signals.find((s) => s.metric === "spo2")?.normalized).toBeNull();

    const summary = sensorSummary([{ metric: "hrv_rmssd", value: 60 }]);
    expect(summary.count).toBe(1);
    expect(summary.note).toContain("never a diagnosis");
    expect(sensorNoteFromSamples([{ metric: "hrv_rmssd", value: 60 }])).toContain("Device lane: HRV (RMSSD) 60ms");
    expect(sensorNoteFromSamples([])).toBeNull();
  });

  it("estimates voice pace on-device and never claims audio retention", () => {
    expect(estimateVoicePace(150, 60)).toMatchObject({ wordsPerMinute: 150, bucket: "brisk" });
    expect(estimateVoicePace(60, 60)?.bucket).toBe("slow");
    expect(estimateVoicePace(100, 60)?.bucket).toBe("steady");
    expect(estimateVoicePace(200, 60)?.bucket).toBe("fast");
    expect(estimateVoicePace(0, 10)).toBeNull();
    expect(estimateVoicePace(10, 0)).toBeNull();
    expect(estimateVoicePace(150, 60)?.note).toContain("no audio");
  });

  it("states the privacy posture honestly", () => {
    const byId = new Map(DATA_PRACTICES.map((p) => [p.id, p]));
    expect(byId.get("consent_center")?.status).toBe("implemented");
    expect(byId.get("health_bridge")?.status).toBe("implemented");
    expect(byId.get("raw_audio_policy")?.status).toBe("partial");
    expect(byId.get("differential_privacy")?.status).toBe("not_yet");
    expect(byId.get("federated_learning")?.status).toBe("not_yet");
    expect(byId.get("continuous_audio")?.status).toBe("not_yet");
  });
});
