import { describe, expect, it } from "vitest";
import { PRACTICE_DOMAINS, PRACTICES } from "./registry";
import { TAXONOMY_DOMAINS } from "./taxonomy";
import {
  LEGACY_DOMAIN_TO_TAXONOMY,
  isMappedTaxonomyDomain,
  mapLegacyPracticeId,
  parseLegacyPracticeId,
  taxonomyToLegacyDomains,
} from "./legacy";

describe("legacy domain mapping", () => {
  it("maps every legacy domain to an existing taxonomy domain", () => {
    const taxonomyIds = new Set(TAXONOMY_DOMAINS.map((domain) => domain.id));
    for (const [legacyId, taxonomyId] of Object.entries(LEGACY_DOMAIN_TO_TAXONOMY)) {
      expect(taxonomyIds.has(taxonomyId), `${legacyId} -> ${taxonomyId}`).toBe(true);
    }
  });

  it("covers all 100 legacy domains", () => {
    expect(Object.keys(LEGACY_DOMAIN_TO_TAXONOMY).length).toBe(100);
    expect(PRACTICE_DOMAINS.length).toBe(100);
    for (const domain of PRACTICE_DOMAINS) {
      expect(isMappedTaxonomyDomain(domain.id), domain.id).toBe(true);
    }
  });

  it("resolves every legacy practice id to a taxonomy domain", () => {
    const taxonomyIds = new Set(TAXONOMY_DOMAINS.map((domain) => domain.id));
    expect(PRACTICES.length).toBe(3000);
    for (const practice of PRACTICES) {
      const mapped = mapLegacyPracticeId(practice.id);
      expect(mapped, practice.id).not.toBeNull();
      expect(mapped?.taxonomyDomainId && taxonomyIds.has(mapped.taxonomyDomainId), practice.id).toBe(true);
      expect(mapped?.level).toBe(practice.level);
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

  it("finds legacy domains for a taxonomy domain", () => {
    expect(taxonomyToLegacyDomains("focus")).toEqual(
      expect.arrayContaining(["mind-thought_012", "cognitive_054"]),
    );
  });
});
