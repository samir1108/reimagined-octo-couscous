import { getUniversePracticeById } from "./library";
import type { PracticeEvidenceEntryV3, PracticeEvidenceV3 } from "./types";

export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;

export function reviewIntervalDays(attempts: number): number {
  const index = Math.min(REVIEW_INTERVAL_DAYS.length - 1, Math.max(0, attempts - 1));
  return REVIEW_INTERVAL_DAYS[index];
}

export function nextReviewAt(entry: PracticeEvidenceEntryV3): string | null {
  const last = Date.parse(entry.completedAt);
  if (!Number.isFinite(last)) return null;
  const intervalMs = reviewIntervalDays(entry.attempts) * 24 * 60 * 60 * 1000;
  return new Date(last + intervalMs).toISOString();
}

export function isDueForReview(entry: PracticeEvidenceEntryV3, now: Date = new Date()): boolean {
  const last = Date.parse(entry.completedAt);
  if (!Number.isFinite(last)) return false;
  const intervalMs = reviewIntervalDays(entry.attempts) * 24 * 60 * 60 * 1000;
  return now.getTime() - last >= intervalMs;
}

export interface DueReviewItem {
  entry: PracticeEvidenceEntryV3;
  overdueMs: number;
  nextReviewAt: string | null;
}

export function dueReviewEntries(
  evidence: PracticeEvidenceV3,
  now: Date = new Date(),
): DueReviewItem[] {
  const due: DueReviewItem[] = [];
  for (const entry of Object.values(evidence.entries)) {
    if (!getUniversePracticeById(entry.practiceId)) continue;
    if (!isDueForReview(entry, now)) continue;
    const reviewAt = nextReviewAt(entry);
    if (!reviewAt) continue;
    due.push({
      entry,
      overdueMs: now.getTime() - Date.parse(reviewAt),
      nextReviewAt: reviewAt,
    });
  }
  return due.sort(
    (a, b) => b.overdueMs - a.overdueMs || a.entry.practiceId.localeCompare(b.entry.practiceId),
  );
}

const DAY_MS = 24 * 60 * 60 * 1000;

function dayKey(iso: string): string {
  return iso.slice(0, 10);
}

function dayNumber(key: string): number {
  return Math.floor(Date.parse(`${key}T00:00:00.000Z`) / DAY_MS);
}

export interface RhythmStats {
  currentStreak: number;
  longestStreak: number;
  lastPracticeDate: string | null;
  practicedToday: boolean;
  activeDaysLast7: number;
  activeDaysLast30: number;
  weeklyConsistency: number;
  totalEntries: number;
  totalMinutes: number;
  averageSelfReport: number;
  averageConfidence: number;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function rhythmStats(evidence: PracticeEvidenceV3, now: Date = new Date()): RhythmStats {
  const entries = Object.values(evidence.entries);
  if (entries.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastPracticeDate: null,
      practicedToday: false,
      activeDaysLast7: 0,
      activeDaysLast30: 0,
      weeklyConsistency: 0,
      totalEntries: 0,
      totalMinutes: 0,
      averageSelfReport: 0,
      averageConfidence: 0,
    };
  }

  const days = [...new Set(entries.map((entry) => dayKey(entry.completedAt)))].sort();
  const todayNumber = dayNumber(now.toISOString().slice(0, 10));
  const dayNumbers = days.map(dayNumber);
  const daySet = new Set(dayNumbers);

  const practicedToday = daySet.has(todayNumber);
  let currentStreak = 0;
  let cursor = practicedToday ? todayNumber : todayNumber - 1;
  while (daySet.has(cursor)) {
    currentStreak += 1;
    cursor -= 1;
  }

  let longestStreak = 0;
  let run = 0;
  let previous: number | null = null;
  for (const value of dayNumbers) {
    run = previous !== null && value === previous + 1 ? run + 1 : 1;
    if (run > longestStreak) longestStreak = run;
    previous = value;
  }

  const activeDaysLast7 = dayNumbers.filter(
    (value) => value <= todayNumber && todayNumber - value <= 6,
  ).length;
  const activeDaysLast30 = dayNumbers.filter(
    (value) => value <= todayNumber && todayNumber - value <= 29,
  ).length;

  const totalSelfReport = entries.reduce((sum, entry) => sum + entry.selfReport, 0);
  const totalConfidence = entries.reduce((sum, entry) => sum + entry.confidence, 0);
  const totalSeconds = entries.reduce((sum, entry) => sum + (entry.durationSec ?? 0), 0);

  return {
    currentStreak,
    longestStreak,
    lastPracticeDate: days[days.length - 1],
    practicedToday,
    activeDaysLast7,
    activeDaysLast30,
    weeklyConsistency: round2(activeDaysLast7 / 7),
    totalEntries: entries.length,
    totalMinutes: Math.round(totalSeconds / 60),
    averageSelfReport: round2(totalSelfReport / entries.length),
    averageConfidence: round2(totalConfidence / entries.length),
  };
}
