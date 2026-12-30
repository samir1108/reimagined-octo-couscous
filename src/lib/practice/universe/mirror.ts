import { allDomainProgressions } from "./progression";
import {
  TAXONOMY_DOMAINS,
  TAXONOMY_FAMILIES,
  type PracticeFamilyId,
} from "./taxonomy";
import type {
  PracticeEvidenceEntryV3,
  PracticeEvidenceV3,
  PracticeLevel,
} from "./types";

export type MirrorSignal = "strength" | "emerging" | "gap" | "uncertainty" | "untouched";

export interface MirrorCapability {
  name: string;
  score: number;
}

export interface DomainMirror {
  domainId: string;
  domainName: string;
  familyId: PracticeFamilyId;
  emoji: string;
  completed: number;
  total: number;
  percent: number;
  currentLevel: PracticeLevel;
  sampleSize: number;
  averageSelfReport: number;
  averageConfidence: number;
  capabilityScore: number;
  capabilities: MirrorCapability[];
  signal: MirrorSignal;
}

export interface FamilyMirror {
  familyId: PracticeFamilyId;
  familyName: string;
  shortName: string;
  emoji: string;
  domains: number;
  startedDomains: number;
  completed: number;
  total: number;
  percent: number;
  sampleSize: number;
  averageSelfReport: number;
  averageConfidence: number;
  capabilityScore: number;
  confidenceLevel: "none" | "low" | "medium" | "high";
  signal: MirrorSignal;
  strengths: string[];
  gaps: string[];
  uncertainties: string[];
}

export interface HumanMirror {
  families: FamilyMirror[];
  domains: DomainMirror[];
  strengths: DomainMirror[];
  gaps: DomainMirror[];
  uncertainties: DomainMirror[];
  totals: {
    completed: number;
    startedDomains: number;
    sampleSize: number;
    averageSelfReport: number;
    averageConfidence: number;
  };
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function signalForEntries(entries: PracticeEvidenceEntryV3[]): MirrorSignal {
  if (entries.length === 0) return "untouched";
  if (entries.length < 3) return "uncertainty";
  const selfReport = mean(entries.map((entry) => entry.selfReport));
  const confidence = mean(entries.map((entry) => entry.confidence));
  if (selfReport >= 7 && confidence >= 6) return "strength";
  if (selfReport < 6 || confidence < 5) return "gap";
  return "emerging";
}

export function buildHumanMirror(evidence: PracticeEvidenceV3): HumanMirror {
  const allEntries = Object.values(evidence.entries);
  const entriesByDomain = new Map<string, PracticeEvidenceEntryV3[]>();
  for (const entry of allEntries) {
    const bucket = entriesByDomain.get(entry.domainId);
    if (bucket) bucket.push(entry);
    else entriesByDomain.set(entry.domainId, [entry]);
  }

  const progressions = allDomainProgressions(evidence);
  const progressionByDomain = new Map(
    progressions.map((progression) => [progression.domainId, progression]),
  );

  const domains: DomainMirror[] = TAXONOMY_DOMAINS.map((domain) => {
    const progression = progressionByDomain.get(domain.id);
    const domainEntries = entriesByDomain.get(domain.id) ?? [];
    const sampleSize = domainEntries.length;
    const averageSelfReport = round2(mean(domainEntries.map((entry) => entry.selfReport)));
    const averageConfidence = round2(mean(domainEntries.map((entry) => entry.confidence)));
    const capabilityScore =
      sampleSize === 0 ? 0 : round2(((averageSelfReport + averageConfidence) / 2) / 10);

    return {
      domainId: domain.id,
      domainName: domain.name,
      familyId: domain.familyId,
      emoji: domain.emoji,
      completed: progression?.completed ?? 0,
      total: progression?.total ?? 0,
      percent: progression?.percent ?? 0,
      currentLevel: progression?.currentLevel ?? "L0",
      sampleSize,
      averageSelfReport,
      averageConfidence,
      capabilityScore,
      capabilities: domain.capabilities.map((name) => ({
        name,
        score: capabilityScore,
      })),
      signal: signalForEntries(domainEntries),
    };
  });

  const families: FamilyMirror[] = TAXONOMY_FAMILIES.map((family) => {
    const familyDomains = domains.filter((domain) => domain.familyId === family.id);
    const familyEntries = allEntries.filter((entry) => {
      const domain = familyDomains.find((item) => item.domainId === entry.domainId);
      return Boolean(domain);
    });
    const sampleSize = familyEntries.length;
    const averageSelfReport = round2(mean(familyEntries.map((entry) => entry.selfReport)));
    const averageConfidence = round2(mean(familyEntries.map((entry) => entry.confidence)));
    const started = familyDomains.filter((domain) => domain.sampleSize > 0);
    const capabilityScore =
      started.length === 0 ? 0 : round2(mean(started.map((domain) => domain.capabilityScore)));
    const completed = familyDomains.reduce((sum, domain) => sum + domain.completed, 0);
    const total = familyDomains.reduce((sum, domain) => sum + domain.total, 0);

    let signal: MirrorSignal;
    if (sampleSize === 0) signal = "untouched";
    else if (sampleSize < 5) signal = "uncertainty";
    else if (averageSelfReport >= 7 && averageConfidence >= 6) signal = "strength";
    else if (averageSelfReport < 6 || averageConfidence < 5) signal = "gap";
    else signal = "emerging";

    const confidenceLevel: FamilyMirror["confidenceLevel"] =
      sampleSize === 0
        ? "none"
        : sampleSize >= 15
          ? "high"
          : sampleSize >= 5
            ? "medium"
            : "low";

    const strengths = familyDomains
      .filter((domain) => domain.signal === "strength")
      .sort((a, b) => b.capabilityScore - a.capabilityScore)
      .map((domain) => domain.domainId);
    const gaps = familyDomains
      .filter((domain) => domain.signal === "gap")
      .sort((a, b) => a.averageSelfReport - b.averageSelfReport)
      .map((domain) => domain.domainId);
    const uncertainties = familyDomains
      .filter((domain) => domain.signal === "uncertainty")
      .sort((a, b) => a.sampleSize - b.sampleSize)
      .map((domain) => domain.domainId);

    return {
      familyId: family.id,
      familyName: family.name,
      shortName: family.shortName,
      emoji: family.emoji,
      domains: familyDomains.length,
      startedDomains: started.length,
      completed,
      total,
      percent: total > 0 ? Math.round((completed / total) * 100) : 0,
      sampleSize,
      averageSelfReport,
      averageConfidence,
      capabilityScore,
      confidenceLevel,
      signal,
      strengths,
      gaps,
      uncertainties,
    };
  });

  const strengths = domains
    .filter((domain) => domain.signal === "strength")
    .sort((a, b) => b.capabilityScore - a.capabilityScore);
  const gaps = domains
    .filter((domain) => domain.signal === "gap")
    .sort((a, b) => a.averageSelfReport - b.averageSelfReport);
  const uncertainties = domains
    .filter((domain) => domain.signal === "uncertainty")
    .sort((a, b) => a.sampleSize - b.sampleSize);

  return {
    families,
    domains,
    strengths,
    gaps,
    uncertainties,
    totals: {
      completed: domains.reduce((sum, domain) => sum + domain.completed, 0),
      startedDomains: domains.filter((domain) => domain.sampleSize > 0).length,
      sampleSize: allEntries.length,
      averageSelfReport: round2(mean(allEntries.map((entry) => entry.selfReport))),
      averageConfidence: round2(mean(allEntries.map((entry) => entry.confidence))),
    },
  };
}
