import { getUniversePracticeById } from "./library";
import {
  TAXONOMY_DOMAINS,
  TAXONOMY_FAMILIES,
  type PracticeFamilyId,
} from "./taxonomy";
import type { PracticeEvidenceEntryV3, PracticeEvidenceV3, PracticeLevel } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function dayKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export interface WeeklyFamilyRow {
  familyId: PracticeFamilyId;
  familyName: string;
  count: number;
  minutes: number;
}

export interface WeeklyPracticeReport {
  from: string;
  to: string;
  practices: number;
  minutes: number;
  activeDays: number;
  averageSelfReport: number;
  averageConfidence: number;
  byLevel: Record<PracticeLevel, number>;
  byFamily: WeeklyFamilyRow[];
  topDomainId: string | null;
}

const DOMAIN_BY_ID = new Map(TAXONOMY_DOMAINS.map((domain) => [domain.id, domain]));
const FAMILY_BY_ID = new Map(TAXONOMY_FAMILIES.map((family) => [family.id, family]));

export function buildWeeklyPracticeReport(
  evidence: PracticeEvidenceV3,
  now: Date = new Date(),
): WeeklyPracticeReport {
  const to = dayKey(now.getTime());
  const from = dayKey(now.getTime() - 6 * DAY_MS);
  const entries = Object.values(evidence.entries).filter((entry) => {
    const key = entry.completedAt.slice(0, 10);
    return key >= from && key <= to;
  });

  const byLevel = { L0: 0, L1: 0, L2: 0, L3: 0, L4: 0, L5: 0 } as Record<PracticeLevel, number>;
  const byFamilyMap = new Map<PracticeFamilyId, WeeklyFamilyRow>();
  const domainCounts = new Map<string, number>();

  let minutes = 0;
  for (const entry of entries) {
    byLevel[entry.level] += 1;
    minutes += (entry.durationSec ?? 0) / 60;
    domainCounts.set(entry.domainId, (domainCounts.get(entry.domainId) ?? 0) + 1);

    const domain = DOMAIN_BY_ID.get(entry.domainId);
    if (!domain) continue;
    const family = FAMILY_BY_ID.get(domain.familyId);
    const row = byFamilyMap.get(domain.familyId) ?? {
      familyId: domain.familyId,
      familyName: family?.name ?? domain.familyId,
      count: 0,
      minutes: 0,
    };
    row.count += 1;
    row.minutes = round2(row.minutes + (entry.durationSec ?? 0) / 60);
    byFamilyMap.set(domain.familyId, row);
  }

  let topDomainId: string | null = null;
  let topCount = 0;
  for (const [domainId, count] of domainCounts) {
    if (count > topCount) {
      topCount = count;
      topDomainId = domainId;
    }
  }

  return {
    from,
    to,
    practices: entries.length,
    minutes: Math.round(minutes),
    activeDays: new Set(entries.map((entry) => entry.completedAt.slice(0, 10))).size,
    averageSelfReport: round2(
      entries.length === 0
        ? 0
        : entries.reduce((sum, entry) => sum + entry.selfReport, 0) / entries.length,
    ),
    averageConfidence: round2(
      entries.length === 0
        ? 0
        : entries.reduce((sum, entry) => sum + entry.confidence, 0) / entries.length,
    ),
    byLevel,
    byFamily: [...byFamilyMap.values()].sort((a, b) => b.count - a.count),
    topDomainId,
  };
}

export interface PracticeTimelineEvent {
  id: string;
  practiceId: string;
  practiceName: string;
  domainId: string;
  domainName: string;
  level: PracticeLevel;
  completedAt: string;
  selfReport: number;
  minutes: number;
}

export function buildPracticeTimeline(
  evidence: PracticeEvidenceV3,
  limit = 20,
): PracticeTimelineEvent[] {
  return Object.values(evidence.entries)
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
    .slice(0, limit)
    .map((entry) => {
      const spec = getUniversePracticeById(entry.practiceId);
      const domain = DOMAIN_BY_ID.get(entry.domainId);
      return {
        id: entry.practiceId,
        practiceId: entry.practiceId,
        practiceName: spec?.name ?? entry.practiceId,
        domainId: entry.domainId,
        domainName: domain?.name ?? entry.domainId,
        level: entry.level,
        completedAt: entry.completedAt,
        selfReport: entry.selfReport,
        minutes: Math.round((entry.durationSec ?? 0) / 60),
      };
    });
}

function csvCell(value: unknown): string {
  const text = value === undefined || value === null ? "" : String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function evidenceToCsv(evidence: PracticeEvidenceV3): string {
  const header = [
    "practice_id",
    "domain_id",
    "level",
    "completed_at",
    "self_report",
    "confidence",
    "attempts",
    "observations",
    "note",
    "integration",
    "duration_sec",
    "source",
  ];
  const rows: string[] = [header.join(",")];
  const entries = Object.values(evidence.entries).sort(
    (a, b) => Date.parse(a.completedAt) - Date.parse(b.completedAt),
  );
  for (const entry of entries) {
    rows.push(
      [
        entry.practiceId,
        entry.domainId,
        entry.level,
        entry.completedAt,
        entry.selfReport,
        entry.confidence,
        entry.attempts,
        entry.observations,
        entry.note,
        entry.integration,
        entry.durationSec,
        entry.source,
      ]
        .map(csvCell)
        .join(","),
    );
  }
  return rows.join("\n");
}

export function evidenceToJson(evidence: PracticeEvidenceV3): string {
  return JSON.stringify(evidence, null, 2);
}

export function downloadPracticeEvidence(
  evidence: PracticeEvidenceV3,
  format: "json" | "csv",
): void {
  if (typeof window === "undefined") return;
  const content = format === "json" ? evidenceToJson(evidence) : evidenceToCsv(evidence);
  const blob = new Blob([content], {
    type: format === "json" ? "application/json" : "text/csv",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `practice-evidence-${dayKey(Date.now())}.${format}`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
