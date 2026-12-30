import { describe, expect, it } from "vitest";
import {
  TAXONOMY_DOMAINS,
  TAXONOMY_FAMILIES,
  getTaxonomyDomain,
  getTaxonomyFamily,
  taxonomyDomainsForFamily,
  type PracticeFamilyId,
} from "./index";

const EXPECTED_FAMILY_COUNTS: Record<string, number> = {
  "spiritual-yogic": 20,
  "consciousness-awareness": 15,
  "psychological-emotional": 15,
  "brain-cognitive": 15,
  "body-biological": 15,
  "social-relationship": 12,
  "life-intelligence": 13,
  "energy-nature-sensory": 10,
  "ethical-human": 10,
  "creative-expressive": 10,
  "existential-philosophical": 15,
  "advanced-integration": 10,
};

describe("practice taxonomy", () => {
  it("has the full 12 families and 160 domains", () => {
    expect(TAXONOMY_FAMILIES.length).toBe(12);
    expect(TAXONOMY_DOMAINS.length).toBe(160);
  });

  it("has unique family ids and valid domain ranges", () => {
    const ids = TAXONOMY_FAMILIES.map((family) => family.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const family of TAXONOMY_FAMILIES) {
      expect(family.name.length).toBeGreaterThan(0);
      expect(family.objective.length).toBeGreaterThan(0);
      expect(family.emoji.length).toBeGreaterThan(0);
      expect(taxonomyDomainsForFamily(family.id).length).toBeGreaterThan(0);
    }
  });

  it("has unique domain ids and unique contiguous numbers", () => {
    const ids = TAXONOMY_DOMAINS.map((domain) => domain.id);
    const numbers = TAXONOMY_DOMAINS.map((domain) => domain.number);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(numbers).size).toBe(numbers.length);
    expect([...numbers].sort((a, b) => a - b)).toEqual(
      Array.from({ length: TAXONOMY_DOMAINS.length }, (_, index) => index + 1),
    );
  });

  it("matches the expected domain counts per family", () => {
    const entries = Object.entries(EXPECTED_FAMILY_COUNTS) as [PracticeFamilyId, number][];
    for (const [familyId, count] of entries) {
      expect(taxonomyDomainsForFamily(familyId).length).toBe(count);
    }
  });

  it("gives every domain an objective, capabilities and keywords", () => {
    for (const domain of TAXONOMY_DOMAINS) {
      expect(getTaxonomyFamily(domain.familyId)).toBeDefined();
      expect(domain.objective.length).toBeGreaterThan(10);
      expect(domain.emoji.length).toBeGreaterThan(0);
      expect(domain.capabilities.length).toBeGreaterThanOrEqual(3);
      expect(domain.keywords.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("resolves domains by id", () => {
    expect(getTaxonomyDomain("observation")?.number).toBe(21);
    expect(getTaxonomyDomain("karma-yoga")?.familyId).toBe("spiritual-yogic");
    expect(getTaxonomyDomain("missing-domain")).toBeUndefined();
  });
});
