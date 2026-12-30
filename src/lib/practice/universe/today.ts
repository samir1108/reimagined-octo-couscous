import {
  selectPractice,
  type AdaptiveSession,
  type EnergyState,
} from "./adaptive";
import { dueReviewEntries, rhythmStats, type RhythmStats } from "./rhythm";
import type { PracticeEvidenceV3 } from "./types";

export type TimeOfDay = "morning" | "afternoon" | "evening" | "night";

export function timeOfDayFor(hour: number): TimeOfDay {
  const normalized = ((hour % 24) + 24) % 24;
  if (normalized >= 5 && normalized < 12) return "morning";
  if (normalized >= 12 && normalized < 17) return "afternoon";
  if (normalized >= 17 && normalized < 22) return "evening";
  return "night";
}

export interface TodayOptions {
  energy?: EnergyState;
  availableMinutes?: number;
  now?: Date;
  continuePracticeId?: string | null;
}

export interface TodayModel {
  date: string;
  timeOfDay: TimeOfDay;
  energy: EnergyState;
  availableMinutes: number | null;
  recommended: AdaptiveSession | null;
  continuation: AdaptiveSession | null;
  primary: AdaptiveSession | null;
  dueCount: number;
  rhythm: RhythmStats;
  headline: string;
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function buildHeadline(input: {
  continuation: AdaptiveSession | null;
  dueCount: number;
  rhythm: RhythmStats;
  timeOfDay: TimeOfDay;
}): string {
  if (input.continuation) return "Continue where you left off.";
  if (input.dueCount > 0) {
    return `${input.dueCount} review${input.dueCount === 1 ? "" : "s"} ready.`;
  }
  if (input.rhythm.currentStreak > 0) {
    return `${input.rhythm.currentStreak}-day rhythm. Keep it gentle today.`;
  }
  return `${capitalize(input.timeOfDay)} is a good time to begin.`;
}

export function buildTodayModel(
  evidence: PracticeEvidenceV3,
  options: TodayOptions = {},
): TodayModel {
  const now = options.now ?? new Date();
  const energy = options.energy ?? "medium";
  const timeOfDay = timeOfDayFor(now.getHours());
  const rhythm = rhythmStats(evidence, now);
  const dueCount = dueReviewEntries(evidence, now).length;

  const continuation = options.continuePracticeId
    ? selectPractice(evidence, {
        continuePracticeId: options.continuePracticeId,
        energy,
        availableMinutes: options.availableMinutes,
        now,
      })
    : null;

  const recommended = selectPractice(evidence, {
    energy,
    availableMinutes: options.availableMinutes,
    now,
  });

  const primary = continuation ?? recommended;

  return {
    date: now.toISOString().slice(0, 10),
    timeOfDay,
    energy,
    availableMinutes: options.availableMinutes ?? null,
    recommended,
    continuation,
    primary,
    dueCount,
    rhythm,
    headline: buildHeadline({ continuation, dueCount, rhythm, timeOfDay }),
  };
}
