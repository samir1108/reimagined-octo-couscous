import { levelIndex } from "./levels";
import { buildHumanMirror, type MirrorSignal } from "./mirror";
import { allDomainProgressions, type DomainMasteryStatus } from "./progression";
import { dueReviewEntries, rhythmStats } from "./rhythm";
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

export interface DailyPracticePoint {
  date: string;
  count: number;
  minutes: number;
}

export interface PracticeMomentum {
  currentStreak: number;
  longestStreak: number;
  practicedToday: boolean;
  lastPracticeDate: string | null;
  activeDaysLast7: number;
  activeDaysLast30: number;
  weeklyConsistency: number;
  totalEntries: number;
  totalMinutes: number;
  averageSelfReport: number;
  averageConfidence: number;
  dueCount: number;
  dueNextAt: string | null;
  trend: DailyPracticePoint[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function practiceMomentum(
  evidence: PracticeEvidenceV3,
  now: Date = new Date(),
): PracticeMomentum {
  const rhythm = rhythmStats(evidence, now);
  const due = dueReviewEntries(evidence, now);
  const byDay = new Map<string, { count: number; minutes: number }>();

  for (const entry of Object.values(evidence.entries)) {
    const key = entry.completedAt.slice(0, 10);
    const existing = byDay.get(key) ?? { count: 0, minutes: 0 };
    existing.count += 1;
    existing.minutes += (entry.durationSec ?? 0) / 60;
    byDay.set(key, existing);
  }

  const trend: DailyPracticePoint[] = [];
  for (let offset = 29; offset >= 0; offset -= 1) {
    const key = new Date(now.getTime() - offset * DAY_MS).toISOString().slice(0, 10);
    const point = byDay.get(key);
    trend.push({
      date: key,
      count: point?.count ?? 0,
      minutes: point ? Math.round(point.minutes * 10) / 10 : 0,
    });
  }

  return {
    currentStreak: rhythm.currentStreak,
    longestStreak: rhythm.longestStreak,
    practicedToday: rhythm.practicedToday,
    lastPracticeDate: rhythm.lastPracticeDate,
    activeDaysLast7: rhythm.activeDaysLast7,
    activeDaysLast30: rhythm.activeDaysLast30,
    weeklyConsistency: rhythm.weeklyConsistency,
    totalEntries: rhythm.totalEntries,
    totalMinutes: rhythm.totalMinutes,
    averageSelfReport: rhythm.averageSelfReport,
    averageConfidence: rhythm.averageConfidence,
    dueCount: due.length,
    dueNextAt: due[0]?.nextReviewAt ?? null,
    trend,
  };
}

export interface FamilyDistributionRow {
  familyId: PracticeFamilyId;
  familyName: string;
  shortName: string;
  emoji: string;
  completed: number;
  total: number;
  percent: number;
}

export interface PracticeDistribution {
  byLevel: Record<PracticeLevel, number>;
  byFamily: FamilyDistributionRow[];
}

export function practiceDistribution(evidence: PracticeEvidenceV3): PracticeDistribution {
  const byLevel = { L0: 0, L1: 0, L2: 0, L3: 0, L4: 0, L5: 0 } as Record<PracticeLevel, number>;
  for (const entry of Object.values(evidence.entries)) {
    byLevel[entry.level] += 1;
  }

  const analytics = build(evidence);
  return {
    byLevel,
    byFamily: analytics.families.map((family) => ({
      familyId: family.familyId,
      familyName: family.familyName,
      shortName: family.shortName,
      emoji: family.emoji,
      completed: family.completedPractices,
      total: family.totalPractices,
      percent: family.percent,
    })),
  };
}
