import { describe, expect, it } from "vitest";
import { TAXONOMY_DOMAINS } from "./taxonomy";
import {
  LEGACY_DOMAIN_TO_TAXONOMY,
  isMappedTaxonomyDomain,
  mapLegacyPracticeId,
  parseLegacyPracticeId,
  taxonomyToLegacyDomains,
} from "./legacy";

describe("legacy domain mapping", () => {
  it("maps every legacy domain to an existing master", () => {
    const masterIds = new Set(TAXONOMY_DOMAINS.map((domain) => domain.id));
    for (const [legacyId, masterId] of Object.entries(LEGACY_DOMAIN_TO_TAXONOMY)) {
      expect(masterIds.has(masterId), `${legacyId} -> ${masterId}`).toBe(true);
    }
  });

  it("covers all 100 legacy domains", () => {
    expect(Object.keys(LEGACY_DOMAIN_TO_TAXONOMY).length).toBe(100);
    for (const legacyId of Object.keys(LEGACY_DOMAIN_TO_TAXONOMY)) {
      expect(isMappedTaxonomyDomain(legacyId), legacyId).toBe(true);
    }
  });

  it("resolves every legacy practice id to a master", () => {
    const masterIds = new Set(TAXONOMY_DOMAINS.map((domain) => domain.id));
    for (const legacyId of Object.keys(LEGACY_DOMAIN_TO_TAXONOMY)) {
      const mapped = mapLegacyPracticeId(`${legacyId}_L2_3`);
      expect(mapped, legacyId).not.toBeNull();
      expect(mapped?.taxonomyDomainId && masterIds.has(mapped.taxonomyDomainId), legacyId).toBe(true);
      expect(mapped?.level).toBe("L2");
    }
  });

  it("parses legacy practice ids", () => {
    expect(parseLegacyPracticeId("cognitive_051_L2_3")).toEqual({
      legacyPracticeId: "cognitive_051_L2_3",
      legacyDomainId: "cognitive_051",
      level: "L2",
      index: 3,
    });
    expect(parseLegacyPracticeId("not-a-legacy-id")).toBeNull();
  });

  it("finds legacy domains for a master", () => {
    expect(taxonomyToLegacyDomains("carl-jung")).toEqual(
      expect.arrayContaining(["cognitive_051", "cognitive_054"]),
    );
    expect(taxonomyToLegacyDomains("ramana")).toEqual([]);
  });
});
