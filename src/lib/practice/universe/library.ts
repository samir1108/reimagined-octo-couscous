import { composeMasterPractices } from "./masters/composer";
import { attachCoMasters } from "./masters/coAttribution";
import { MASTER_DOMAINS } from "./masters/roster";
import { TAXONOMY_DOMAINS, TAXONOMY_FAMILIES } from "./taxonomy";
import type { PracticeLevel, PracticeSpec } from "./types";

export const UNIVERSE_LEVELS: readonly PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];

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

  const composed = MASTER_DOMAINS.flatMap((master) => composeMasterPractices(master));
  const attributed = attachCoMasters(composed, TAXONOMY_DOMAINS);

  for (const spec of attributed) {
    all.push(spec);
    const bucket = byDomain.get(spec.domainId);
    if (bucket) bucket.push(spec);
    else byDomain.set(spec.domainId, [spec]);
    byId.set(spec.id, spec);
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
