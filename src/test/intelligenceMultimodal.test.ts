import { describe, expect, it } from "vitest";

import {
  EXPECTED_MODALITIES,
  fuse,
  fuseSummary,
  modalityCanSpeak,
  permitted,
  type ModalObservation,
} from "@/lib/intelligence/multimodal";

const at = "2026-12-01T09:00:00Z";
const obs = (modality: "text" | "voice" | "sensor", value: number, weight = 1, concept = "energy"): ModalObservation => ({
  modality, concept, value, at, weight,
});

describe("fusion", () => {
  it("weights sources by their trust", () => {
    const fused = fuse([obs("text", 0.2, 3), obs("voice", 0.8, 1)]);
    // Closer to the text reading because it is trusted three times as much.
    expect(fused!.value).toBeCloseTo(0.35, 2);
  });

  it("reports the spread between sources", () => {
    const agreeing = fuse([obs("text", 0.5), obs("voice", 0.5)]);
    const disagreeing = fuse([obs("text", 0.1), obs("voice", 0.9)]);
    expect(agreeing!.spread).toBeLessThan(disagreeing!.spread);
  });

  it("adds uncertainty for every missing modality", () => {
    const all = fuse([obs("text", 0.5), obs("voice", 0.5), obs("sensor", 0.5)]);
    const partial = fuse([obs("text", 0.5)]);
    expect(all!.missing).toEqual([]);
    expect(partial!.missing.length).toBeGreaterThan(0);
    expect(partial!.uncertainty).toBeGreaterThan(all!.uncertainty);
  });

  it("names which modalities are missing", () => {
    const fused = fuse([obs("text", 0.5)]);
    expect(fused!.present).toEqual(["text"]);
    expect(fused!.missing).toEqual(expect.arrayContaining(["voice", "sensor"]));
  });

  it("returns nothing when no signal arrived", () => {
    expect(fuse([])).toBeNull();
    expect(fuse([obs("text", Number.NaN)])).toBeNull();
  });

  it("keeps uncertainty inside 0–1", () => {
    const wild = fuse([obs("text", 0), obs("voice", 1), obs("sensor", 0)]);
    expect(wild!.uncertainty).toBeGreaterThanOrEqual(0);
    expect(wild!.uncertainty).toBeLessThanOrEqual(1);
  });
});

describe("sensors are context, not consciousness", () => {
  it("lets a sensor speak about energy", () => {
    expect(modalityCanSpeak("sensor", "energy")).toBe(true);
    expect(modalityCanSpeak("sensor", "stress")).toBe(true);
  });

  it("refuses to let a sensor define awareness or a spiritual band", () => {
    for (const concept of ["awareness", "witness", "spirit", "band", "v_level", "h_level"]) {
      expect(modalityCanSpeak("sensor", concept), concept).toBe(false);
    }
  });

  it("leaves text and voice free to speak about anything", () => {
    expect(modalityCanSpeak("text", "awareness")).toBe(true);
    expect(modalityCanSpeak("voice", "witness")).toBe(true);
  });

  it("filters a sensor reading of a spiritual concept out of the set", () => {
    const filtered = permitted([obs("sensor", 0.9, 1, "awareness"), obs("text", 0.4, 1, "awareness")]);
    expect(filtered).toHaveLength(1);
    expect(filtered[0].modality).toBe("text");
  });
});

describe("the summary names what is missing", () => {
  it("says so when nothing arrived", () => {
    expect(fuseSummary(null)).toContain("Nothing has arrived");
  });

  it("calls a single-modality estimate partial", () => {
    const summary = fuseSummary(fuse([obs("text", 0.5)]));
    expect(summary).toContain("partial picture");
    expect(summary).toContain("without");
  });

  it("does not hedge when every modality is present", () => {
    const summary = fuseSummary(fuse([obs("text", 0.5), obs("voice", 0.5), obs("sensor", 0.5)]));
    expect(summary).not.toContain("partial");
    expect(summary).toContain("text and voice and sensor");
  });
});

describe("the expected modalities", () => {
  it("are exactly the three inputs the app can take", () => {
    expect(EXPECTED_MODALITIES).toEqual(["text", "voice", "sensor"]);
  });
});