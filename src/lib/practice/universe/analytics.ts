import { levelIndex } from "./levels";
import { buildHumanMirror, type MirrorSignal } from "./mirror";
import { allDomainProgressions, type DomainMasteryStatus } from "./progression";
import { TAXONOMY_DOMAINS, TAXONOMY_FAMILIES, type PracticeFamilyId } from "./taxonomy";
import type { PracticeEvidenceV3, PracticeLevel } from "./types";

export interface DomainMasteryRow {
  domainId: string;
  domainName: string;
  familyId: PracticeFamilyId;
  emoji: string;
  currentLevel: PracticeLevel;
  percent: number;
  completed: number;
  total: number;
  status: DomainMasteryStatus;
  nextPracticeId: string | null;
  sampleSize: number;
  averageSelfReport: number;
  averageConfidence: number;
  capabilityScore: number;
  signal: MirrorSignal;
}

export interface FamilyMasteryRow {
  familyId: PracticeFamilyId;
  familyName: string;
  shortName: string;
  emoji: string;
  domains: number;
  startedDomains: number;
  completedPractices: number;
  totalPractices: number;
  percent: number;
  averageLevelIndex: number;
  masteredLevels: number;
  sampleSize: number;
  capabilityScore: number;
  confidenceLevel: "none" | "low" | "medium" | "high";
  signal: MirrorSignal;
  strongestDomainId: string | null;
  weakestDomainId: string | null;
}

export interface PracticeAnalytics {
  generatedAt: string;
  domains: DomainMasteryRow[];
  families: FamilyMasteryRow[];
  totals: {
    families: number;
    domains: number;
    startedDomains: number;
    completedPractices: number;
    totalPractices: number;
    percent: number;
    sampleSize: number;
    masteredLevels: number;
  };
  levelDistribution: Record<PracticeLevel, number>;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function build(evidence: PracticeEvidenceV3): PracticeAnalytics {
  const progressions = allDomainProgressions(evidence);
  const mirror = buildHumanMirror(evidence);
  const progressionByDomain = new Map(progressions.map((item) => [item.domainId, item]));
  const mirrorDomainById = new Map(mirror.domains.map((item) => [item.domainId, item]));
  const mirrorFamilyById = new Map(mirror.families.map((item) => [item.familyId, item]));

  const domains: DomainMasteryRow[] = TAXONOMY_DOMAINS.map((domain) => {
    const progression = progressionByDomain.get(domain.id);
    const mirrorDomain = mirrorDomainById.get(domain.id);
    return {
      domainId: domain.id,
      domainName: domain.name,
      familyId: domain.familyId,
      emoji: domain.emoji,
      currentLevel: progression?.currentLevel ?? "L0",
      percent: progression?.percent ?? 0,
      completed: progression?.completed ?? 0,
      total: progression?.total ?? 0,
      status: progression?.status ?? "not_started",
      nextPracticeId: progression?.nextPractice?.id ?? null,
      sampleSize: mirrorDomain?.sampleSize ?? 0,
      averageSelfReport: mirrorDomain?.averageSelfReport ?? 0,
      averageConfidence: mirrorDomain?.averageConfidence ?? 0,
      capabilityScore: mirrorDomain?.capabilityScore ?? 0,
      signal: mirrorDomain?.signal ?? "untouched",
    };
  });

  const families: FamilyMasteryRow[] = TAXONOMY_FAMILIES.map((family) => {
    const familyDomains = domains.filter((domain) => domain.familyId === family.id);
    const started = familyDomains.filter((domain) => domain.completed > 0);
    const mirrorFamily = mirrorFamilyById.get(family.id);
    const familyProgressions = progressions.filter((item) => item.familyId === family.id);
    const completedPractices = familyDomains.reduce((sum, domain) => sum + domain.completed, 0);
    const totalPractices = familyDomains.reduce((sum, domain) => sum + domain.total, 0);
    const sampleSize = familyDomains.reduce((sum, domain) => sum + domain.sampleSize, 0);
    const averageLevelIndex =
      started.length === 0
        ? 0
        : round2(
            started.reduce((sum, domain) => sum + levelIndex(domain.currentLevel), 0) /
              started.length,
          );
    const capabilityScore =
      started.length === 0
        ? 0
        : round2(
            started.reduce((sum, domain) => sum + domain.capabilityScore, 0) / started.length,
          );
    const ranked = [...started].sort((a, b) => b.capabilityScore - a.capabilityScore);

    return {
      familyId: family.id,
      familyName: family.name,
      shortName: family.shortName,
      emoji: family.emoji,
      domains: familyDomains.length,
      startedDomains: started.length,
      completedPractices,
      totalPractices,
      percent: totalPractices > 0 ? Math.round((completedPractices / totalPractices) * 100) : 0,
      averageLevelIndex,
      masteredLevels: familyProgressions.reduce(
        (sum, item) => sum + item.masteredLevels.length,
        0,
      ),
      sampleSize,
      capabilityScore,
      confidenceLevel: mirrorFamily?.confidenceLevel ?? "none",
      signal: mirrorFamily?.signal ?? "untouched",
      strongestDomainId: ranked[0]?.domainId ?? null,
      weakestDomainId: ranked.length > 0 ? ranked[ranked.length - 1].domainId : null,
    };
  });

  const levelDistribution = {
    L0: 0,
    L1: 0,
    L2: 0,
    L3: 0,
    L4: 0,
    L5: 0,
  } as Record<PracticeLevel, number>;
  for (const domain of domains) levelDistribution[domain.currentLevel] += 1;

  const completedPractices = domains.reduce((sum, domain) => sum + domain.completed, 0);
  const totalPractices = domains.reduce((sum, domain) => sum + domain.total, 0);

  return {
    generatedAt: new Date().toISOString(),
    domains,
    families,
    totals: {
      families: families.length,
      domains: domains.length,
      startedDomains: domains.filter((domain) => domain.completed > 0).length,
      completedPractices,
      totalPractices,
      percent: totalPractices > 0 ? Math.round((completedPractices / totalPractices) * 100) : 0,
      sampleSize: domains.reduce((sum, domain) => sum + domain.sampleSize, 0),
      masteredLevels: progressions.reduce((sum, item) => sum + item.masteredLevels.length, 0),
    },
    levelDistribution,
  };
}

export function practiceAnalytics(evidence: PracticeEvidenceV3): PracticeAnalytics {
  return build(evidence);
}

export function domainMastery(evidence: PracticeEvidenceV3): DomainMasteryRow[] {
  return build(evidence).domains;
}

export function familyMastery(evidence: PracticeEvidenceV3): FamilyMasteryRow[] {
  return build(evidence).families;
}
