import { composeDomainPractices } from "./composer";
import { CURATED_DOMAIN_SEEDS, PRIORITY_SEEDS_1, PRIORITY_SEEDS_2 } from "./content";
import { TAXONOMY_DOMAINS, TAXONOMY_FAMILIES } from "./taxonomy";
import type { PracticeLevel, PracticeSpec } from "./types";

export const UNIVERSE_LEVELS: readonly PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];

export const PRIORITY_DOMAIN_IDS = new Set([
  ...Object.keys(PRIORITY_SEEDS_1),
  ...Object.keys(PRIORITY_SEEDS_2),
]);

export const PRIORITY_PRACTICES_PER_LEVEL = 15;
export const DEFAULT_PRACTICES_PER_LEVEL = 10;

export interface UniverseStats {
  families: number;
  domains: number;
  practices: number;
  perLevel: Record<PracticeLevel, number>;
}

interface UniverseCache {
  all: PracticeSpec[];
  byDomain: Map<string, PracticeSpec[]>;
  byId: Map<string, PracticeSpec>;
}

let cache: UniverseCache | null = null;

function build(): UniverseCache {
  if (cache) return cache;
  const all: PracticeSpec[] = [];
  const byDomain = new Map<string, PracticeSpec[]>();
  const byId = new Map<string, PracticeSpec>();

  for (const domain of TAXONOMY_DOMAINS) {
    const practicesPerLevel = PRIORITY_DOMAIN_IDS.has(domain.id)
      ? PRIORITY_PRACTICES_PER_LEVEL
      : DEFAULT_PRACTICES_PER_LEVEL;
    const specs = composeDomainPractices(domain, {
      practicesPerLevel,
      seeds: CURATED_DOMAIN_SEEDS[domain.id],
    });
    byDomain.set(domain.id, specs);
    all.push(...specs);
    for (const spec of specs) byId.set(spec.id, spec);
  }

  cache = { all, byDomain, byId };
  return cache;
}

export function clearUniverseCache(): void {
  cache = null;
}

export function getUniversePractices(): PracticeSpec[] {
  return build().all;
}

export function getUniversePracticesByDomain(): Map<string, PracticeSpec[]> {
  return build().byDomain;
}

export function getUniversePracticeById(practiceId: string): PracticeSpec | undefined {
  return build().byId.get(practiceId);
}

export function getDomainPractices(domainId: string): PracticeSpec[] {
  return build().byDomain.get(domainId) ?? [];
}

export function getLevelPractices(domainId: string, level: PracticeLevel): PracticeSpec[] {
  return getDomainPractices(domainId).filter((spec) => spec.level === level);
}

export function getUniverseStats(): UniverseStats {
  const { all } = build();
  const perLevel = Object.fromEntries(
    UNIVERSE_LEVELS.map((level) => [level, all.filter((spec) => spec.level === level).length]),
  ) as Record<PracticeLevel, number>;
  return {
    families: TAXONOMY_FAMILIES.length,
    domains: TAXONOMY_DOMAINS.length,
    practices: all.length,
    perLevel,
  };
}
