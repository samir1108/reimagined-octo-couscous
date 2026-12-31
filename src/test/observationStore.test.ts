import { describe, expect, it } from "vitest";
import {
  humanSignalToObservation,
  observationKindFrom,
  observationSourceFrom,
  toEvidenceRow,
  writeHumanSignals,
  writeObservations,
} from "@/lib/intelligence/observationStore";
import type { HumanSignal } from "@/lib/intelligence/humanSignal";

const AT = "2026-12-31T10:00:00.000Z";

function signal(overrides: Partial<HumanSignal> = {}): HumanSignal {
  return {
    userId: "u1",
    source: "journal",
    timestamp: AT,
    signalType: "fear",
    dimension: "emotion",
    confidence: 0.6,
    evidenceType: "self_report",
    validity: 1,
    evidence: ["I am afraid of failing"],
    ...overrides,
  };
}

describe("observation store — every ingest writes the same Observation shape", () => {
  it("maps a journal HumanSignal into an Observation", () => {
    const o = humanSignalToObservation(signal());
    expect(o.userId).toBe("u1");
    expect(o.source).toBe("journal");
    expect(o.kind).toBe("reported");
    expect(o.dimensionKey).toBe("emotion");
    expect(o.confidence).toBeCloseTo(0.6, 2);
    expect(o.qualitative).toBe("I am afraid of failing");
    expect(o.ontologyVersion).toBeTruthy();
  });

  it("normalises source labels and evidence kinds", () => {
    expect(observationSourceFrom("energy_tap")).toBe("checkin");
    expect(observationSourceFrom("sensor")).toBe("wearable");
    expect(observationSourceFrom("voice")).toBe("journal");
    expect(observationSourceFrom("unknown_label")).toBe("checkin");
    expect(observationKindFrom("sensor")).toBe("measured");
    expect(observationKindFrom("ai_inference")).toBe("inferred");
    expect(observationKindFrom("self_report")).toBe("reported");
  });

  it("multiplies confidence by validity and writes snake_case rows", () => {
    const o = humanSignalToObservation(signal({ confidence: 0.8, validity: 0.5 }));
    expect(o.confidence).toBeCloseTo(0.4, 2);
    const row = toEvidenceRow(o);
    expect(row).toMatchObject({
      user_id: "u1",
      dimension_key: "emotion",
      source: "journal",
      layer: "state",
      consent_scope: "journal",
    });
    expect(row).toHaveProperty("ontology_version");
    expect(row).toHaveProperty("observed_at");
  });

  it("writes best-effort and never throws on a failing client", async () => {
    const rows: Record<string, unknown>[] = [];
    const okClient = {
      from() {
        return {
          insert(r: Record<string, unknown>[]) {
            rows.push(...r);
            return Promise.resolve({ error: null });
          },
        };
      },
    };
    const count = await writeHumanSignals(okClient, [signal(), signal({ signalType: "calm" })]);
    expect(count).toBe(2);
    expect(rows).toHaveLength(2);

    const failing = {
      from() {
        return { insert: () => Promise.resolve({ error: { message: "rls" } }) };
      },
    };
    expect(await writeObservations(failing, [humanSignalToObservation(signal())])).toBe(0);
    expect(await writeObservations({}, [humanSignalToObservation(signal())])).toBe(0);
  });
});
