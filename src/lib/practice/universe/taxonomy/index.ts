import { TAXONOMY_DOMAINS_1, TAXONOMY_FAMILIES_1 } from "./part1";
import { TAXONOMY_DOMAINS_2, TAXONOMY_FAMILIES_2 } from "./part2";
import type { PracticeFamilyId, PracticeTaxonomyDomain, PracticeTaxonomyFamily } from "./types";

export type {
  PracticeFamilyId,
  PracticeTaxonomyDomain,
  PracticeTaxonomyFamily,
} from "./types";

export const TAXONOMY_FAMILIES: PracticeTaxonomyFamily[] = [
  ...TAXONOMY_FAMILIES_1,
  ...TAXONOMY_FAMILIES_2,
];

export const TAXONOMY_DOMAINS: PracticeTaxonomyDomain[] = [
  ...TAXONOMY_DOMAINS_1,
  ...TAXONOMY_DOMAINS_2,
];

const FAMILY_BY_ID = new Map(TAXONOMY_FAMILIES.map((family) => [family.id, family]));
const DOMAIN_BY_ID = new Map(TAXONOMY_DOMAINS.map((domain) => [domain.id, domain]));

export function getTaxonomyFamily(familyId: PracticeFamilyId): PracticeTaxonomyFamily | undefined {
  return FAMILY_BY_ID.get(familyId);
}

export function getTaxonomyDomain(domainId: string): PracticeTaxonomyDomain | undefined {
  return DOMAIN_BY_ID.get(domainId);
}

export function taxonomyDomainsForFamily(familyId: PracticeFamilyId): PracticeTaxonomyDomain[] {
  return TAXONOMY_DOMAINS.filter((domain) => domain.familyId === familyId);
}
