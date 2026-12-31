import { describe, expect, it } from "vitest";
import {
  MIRROR_COUNT,
  MIRROR_DEFINITIONS,
  MIRROR_LAYERS,
  MIRROR_TAXONOMY_NOTE,
  mirrorDefinitionById,
  mirrorTaxonomyStats,
  mirrorsByMaster,
  validateMirrorTaxonomy,
} from "@/data/human/mirrorDefinitions";

describe("118 adaptive mirrors taxonomy (F10)", () => {
  it("defines exactly 118 unique mirrors across 12 masters", () => {
    expect(MIRROR_COUNT).toBe(118);
    expect(MIRROR_DEFINITIONS).toHaveLength(118);
    expect(validateMirrorTaxonomy()).toEqual([]);
    const masters = new Set(MIRROR_DEFINITIONS.map((m) => m.master));
    expect(masters.size).toBe(12);
  });

  it("each mirror carries the same 7 observation perspectives (118 × 7 = 826)", () => {
    expect(MIRROR_LAYERS).toHaveLength(7);
    expect(MIRROR_LAYERS.map((l) => l.id)).toEqual([
      "identity", "state", "pattern", "mechanism", "development", "integration", "transformation",
    ]);
    const stats = mirrorTaxonomyStats();
    expect(stats.perspectives).toBe(826);
    expect(stats.layers).toBe(7);
  });

  it("matches the per-master counts (10/8/12/10/10/10/10/10/10/8/10/10)", () => {
    const stats = mirrorTaxonomyStats();
    expect(stats.byMaster.physical).toBe(10);
    expect(stats.byMaster.biological).toBe(8);
    expect(stats.byMaster.cognitive).toBe(12);
    expect(stats.byMaster.emotional).toBe(10);
    expect(stats.byMaster.psychological).toBe(10);
    expect(stats.byMaster.behavioural).toBe(10);
    expect(stats.byMaster.awareness).toBe(10);
    expect(stats.byMaster.spiritual).toBe(10);
    expect(stats.byMaster.social).toBe(10);
    expect(stats.byMaster.creative).toBe(8);
    expect(stats.byMaster.life).toBe(10);
    expect(stats.byMaster.existential).toBe(10);
  });

  it("carries the honest taxonomy disclaimer and lookup helpers", () => {
    expect(MIRROR_TAXONOMY_NOTE.toLowerCase()).toContain("not a validated clinical");
    expect(mirrorDefinitionById("emotional.emotional_regulation")?.label).toBe("Emotional Regulation");
    expect(mirrorDefinitionById("nope.nope")).toBeNull();
    expect(mirrorsByMaster("creative").every((m) => m.master === "creative")).toBe(true);
  });
});
