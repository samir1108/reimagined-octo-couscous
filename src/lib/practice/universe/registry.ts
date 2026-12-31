import type {
  PracticeDomainDef,
  PracticeItem,
  PracticeLevel,
} from "./types";
import { BRAIN_COGNITIVE_DOMAINS, BRAIN_COGNITIVE_FAMILY } from "./brainCognitive";
import { BODY_BIOLOGICAL_DOMAINS, BODY_BIOLOGICAL_FAMILY } from "./bodyBiological";
import { ADDITIONAL_FAMILIES, ADDITIONAL_PRACTICE_DOMAINS } from "./additionalBatches";

export const PRACTICE_FAMILIES = [
  ...ADDITIONAL_FAMILIES,
  BRAIN_COGNITIVE_FAMILY,
  BODY_BIOLOGICAL_FAMILY,
].sort(
  (a, b) =>
    parseInt(a.domains.match(/\d+/)?.[0] ?? "0", 10) -
    parseInt(b.domains.match(/\d+/)?.[0] ?? "0", 10),
);

export const PRACTICE_DOMAINS: PracticeDomainDef[] = [
  ...ADDITIONAL_PRACTICE_DOMAINS,
  ...BRAIN_COGNITIVE_DOMAINS,
  ...BODY_BIOLOGICAL_DOMAINS,
].sort((a, b) => a.number - b.number);

const LEVEL_MINUTES: Record<PracticeLevel, number> = {
  L0: 2,
  L1: 3,
  L2: 5,
  L3: 8,
  L4: 12,
  L5: 15,
};

export const PRACTICES: PracticeItem[] = PRACTICE_DOMAINS.flatMap((domain) =>
  domain.stages.flatMap((stage) =>
    stage.practices.map((title, index) => ({
      id: `${domain.id}_${stage.level}_${index + 1}`,
      domainId: domain.id,
      domainName: domain.name,
      domainNumber: domain.number,
      family: domain.family,
      familyId: domain.familyId,
      level: stage.level,
      levelName: stage.name,
      title,
      index: index + 1,
      minutes: LEVEL_MINUTES[stage.level],
      widget: domain.widget,
      metrics: domain.metrics,
    })),
  ),
);

const DOMAIN_BY_ID = new Map(PRACTICE_DOMAINS.map((domain) => [domain.id, domain]));
const PRACTICE_BY_ID = new Map(PRACTICES.map((practice) => [practice.id, practice]));

export const PRACTICE_LEVELS: PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];

export function getPracticeDomain(domainId: string): PracticeDomainDef | undefined {
  return DOMAIN_BY_ID.get(domainId);
}

export function getPracticeItem(practiceId: string): PracticeItem | undefined {
  return PRACTICE_BY_ID.get(practiceId);
}

export function practicesForDomain(domainId: string): PracticeItem[] {
  return PRACTICES.filter((practice) => practice.domainId === domainId);
}

export function domainsForFamily(familyId: string): PracticeDomainDef[] {
  return PRACTICE_DOMAINS.filter((domain) => domain.familyId === familyId);
}

export function practiceLevelIndex(level: PracticeLevel): number {
  return PRACTICE_LEVELS.indexOf(level);
}
