import { describe, expect, it } from "vitest";
import {
  DIMENSION_MASTER_LINKS,
  MASTER_DIMENSIONS,
  MIRROR_MASTER_LINKS,
  ONTOLOGY_VERSION,
  UNIVERSES,
  masterForDimensionKey,
  ontologyCoverage,
} from "@/lib/human/schema";
import { HUMAN_DIMENSIONS } from "@/lib/human/dimensions";

describe("ConsciousOS ontology root (30 universes → 12 masters → 100 dims → 93 mirrors)", () => {
  it("defines 30 unique universes and 12 master dimensions", () => {
    expect(UNIVERSES).toHaveLength(30);
    expect(new Set(UNIVERSES.map((u) => u.id)).size).toBe(30);
    expect(MASTER_DIMENSIONS).toHaveLength(12);
    expect(new Set(MASTER_DIMENSIONS.map((m) => m.id)).size).toBe(12);
  });

  it("maps every one of the 100 human dimensions to exactly one master", () => {
    expect(HUMAN_DIMENSIONS).toHaveLength(100);
    expect(DIMENSION_MASTER_LINKS).toHaveLength(100);
    for (const link of DIMENSION_MASTER_LINKS) {
      expect(link.master).toBeTruthy();
    }
    expect(new Set(DIMENSION_MASTER_LINKS.map((l) => l.key)).size).toBe(100);
  });

  it("maps all 93 mirror checkpoints to a master and splits special groups", () => {
    expect(MIRROR_MASTER_LINKS).toHaveLength(93);
    for (const link of MIRROR_MASTER_LINKS) {
      expect(link.master).toBeTruthy();
    }
    expect(masterForDimensionKey("observation")).toBe("awareness");
    expect(masterForDimensionKey("creative_intelligence")).toBe("creative");
    expect(masterForDimensionKey("imagination")).toBe("creative");
    expect(masterForDimensionKey("death_awareness")).toBe("existential");
    expect(masterForDimensionKey("relationships")).toBe("social");
    expect(masterForDimensionKey("discipline")).toBe("behavioural");
    expect(masterForDimensionKey("breath_regulation")).toBe("physical");
    expect(masterForDimensionKey("not_a_real_key")).toBeNull();
  });

  it("reports complete coverage with no uncovered master dimension", () => {
    const cov = ontologyCoverage();
    expect(cov.version).toBe(ONTOLOGY_VERSION);
    expect(cov.universes).toBe(30);
    expect(cov.masterDimensions).toBe(12);
    expect(cov.dimensionsMapped).toBe(100);
    expect(cov.mirrorsMapped).toBe(93);
    expect(cov.uncoveredMasters).toEqual([]);
  });
});
