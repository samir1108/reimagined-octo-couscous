import type { PracticeFamilyId, PracticeTaxonomyDomain } from "./types";

export type DomainTuple = readonly [
  id: string,
  name: string,
  emoji: string,
  objective: string,
  capabilities: string,
  keywords: string,
];

function splitList(value: string): string[] {
  return value
    .split("|")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function buildDomains(
  familyId: PracticeFamilyId,
  startNumber: number,
  seeds: readonly DomainTuple[],
): PracticeTaxonomyDomain[] {
  return seeds.map(([id, name, emoji, objective, capabilities, keywords], index) => ({
    id,
    number: startNumber + index,
    familyId,
    name,
    emoji,
    objective,
    capabilities: splitList(capabilities),
    keywords: splitList(keywords),
  }));
}
