import type { ComposeContext, Mood, RecentSession, TimeSlot } from "../types";

/** Local-time slot boundaries: morning 05–10:59, day 11–16:59, evening 17–20:59, night 21–04:59. */
export function slotForDate(date: Date): TimeSlot {
  const hour = date.getHours();
  if (hour >= 5 && hour <= 10) return "morning";
  if (hour >= 11 && hour <= 16) return "day";
  if (hour >= 17 && hour <= 20) return "evening";
  return "night";
}

export interface ComposeContextInput {
  now?: Date;
  mood?: Mood | null;
  minutesAvailable?: number;
  recent?: RecentSession[];
  excludedFrameworkIds?: string[];
  availableWidgetIds: string[];
  recentTitles?: string[];
}

export const DEFAULT_MINUTES = 7;

/**
 * Builds the composer context from whatever is actually known.
 * Missing signals stay empty — nothing is guessed.
 */
export function buildComposeContext(input: ComposeContextInput): ComposeContext {
  const now = input.now ?? new Date();
  return {
    now,
    slot: slotForDate(now),
    mood: input.mood ?? null,
    minutesAvailable: Math.max(1, Math.floor(input.minutesAvailable ?? DEFAULT_MINUTES)),
    recent: (input.recent ?? []).slice(0, 20),
    excludedFrameworkIds: input.excludedFrameworkIds ?? [],
    availableWidgetIds: input.availableWidgetIds ?? [],
    recentTitles: input.recentTitles ?? (input.recent ?? []).map((r) => r.title).filter((t): t is string => Boolean(t)),
  };
}
