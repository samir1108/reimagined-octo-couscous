import { MASTER_CATEGORY_FAMILIES } from "../masters/categories";
import { MASTER_DOMAINS } from "../masters/roster";
import type { PracticeFamilyId, PracticeTaxonomyDomain, PracticeTaxonomyFamily } from "./types";

export type {
  PracticeFamilyId,
  PracticeTaxonomyDomain,
  PracticeTaxonomyFamily,
} from "./types";

export const TAXONOMY_FAMILIES: PracticeTaxonomyFamily[] = [...MASTER_CATEGORY_FAMILIES];

export const TAXONOMY_DOMAINS: PracticeTaxonomyDomain[] = [...MASTER_DOMAINS];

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
