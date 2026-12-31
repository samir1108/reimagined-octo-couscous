// ============================================================
// LIFE V1 — My Diary insights
// Pure helpers behind the diary screen: filtering, day grouping,
// streaks, activity heatmap and match highlighting. Everything
// here is derived from the user's own entries — nothing inferred.
// ============================================================

import { differenceInCalendarDays, format, startOfDay, subDays } from "date-fns";
import type { LifeEntryRow } from "@/lib/life/captureService";
import { normalizeLabel, type LifeCaptureKind } from "@/lib/life/types";

export type DiaryStatusFilter = "all" | "unread";
export type DiaryRangeFilter = "all" | "7d" | "30d" | "year";
export type DiarySort = "newest" | "oldest" | "longest";

export interface DiaryFilters {
  kind: LifeCaptureKind | "all";
  query: string;
  status: DiaryStatusFilter;
  mood: string | null;
  range: DiaryRangeFilter;
  sort: DiarySort;
  day: string | null;
}

export const EMPTY_DIARY_FILTERS: DiaryFilters = {
  kind: "all",
  query: "",
  status: "all",
  mood: null,
  range: "all",
  sort: "newest",
  day: null,
};

export function wordCount(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function readMinutes(text: string): number {
  const words = wordCount(text);
  return Math.max(1, Math.round(words / 200));
}

export function dayKey(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return format(date, "yyyy-MM-dd");
}

export function hasActiveFilters(filters: DiaryFilters): boolean {
  return (
    filters.kind !== "all" ||
    filters.query.trim().length > 0 ||
    filters.status !== "all" ||
    filters.mood !== null ||
    filters.range !== "all" ||
    filters.day !== null ||
    filters.sort !== "newest"
  );
}

export function filterEntries(entries: LifeEntryRow[], filters: DiaryFilters): LifeEntryRow[] {
  const q = normalizeLabel(filters.query);
  const now = startOfDay(new Date());

  const filtered = entries.filter((entry) => {
    if (filters.kind !== "all" && entry.entry_kind !== filters.kind) return false;
    if (filters.mood && entry.mood !== filters.mood) return false;
    if (filters.status === "unread" && entry.analysis_status === "complete") return false;
    if (filters.day && dayKey(entry.created_at) !== filters.day) return false;
    if (filters.range !== "all") {
      const days = differenceInCalendarDays(now, new Date(entry.created_at));
      if (filters.range === "7d" && days >= 7) return false;
      if (filters.range === "30d" && days >= 30) return false;
      if (filters.range === "year" && days >= 365) return false;
    }
    if (q) {
      const haystack = normalizeLabel(`${entry.title ?? ""} ${entry.content} ${entry.mood ?? ""}`);
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return sorted(filtered, filters.sort);
}

function sorted(entries: LifeEntryRow[], sort: DiarySort): LifeEntryRow[] {
  const copy = [...entries];
  if (sort === "oldest") {
    return copy.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }
  if (sort === "longest") {
    return copy.sort((a, b) => b.content.length - a.content.length);
  }
  return copy.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export interface DiaryStats {
  total: number;
  words: number;
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
  avgWords: number;
  kindCounts: Record<string, number>;
  moodCounts: { mood: string; count: number }[];
}

export function computeDiaryStats(entries: LifeEntryRow[]): DiaryStats {
  const kindCounts: Record<string, number> = {};
  const moodMap = new Map<string, number>();
  let words = 0;

  for (const entry of entries) {
    kindCounts[entry.entry_kind] = (kindCounts[entry.entry_kind] ?? 0) + 1;
    words += wordCount(entry.content);
    const mood = entry.mood?.trim();
    if (mood) moodMap.set(mood, (moodMap.get(mood) ?? 0) + 1);
  }

  const activeDayList = streakDays(entries);

  return {
    total: entries.length,
    words,
    activeDays: activeDayList.length,
    currentStreak: currentStreakFromDays(activeDayList),
    longestStreak: longestStreakFromDays(activeDayList),
    avgWords: entries.length ? Math.round(words / entries.length) : 0,
    kindCounts,
    moodCounts: [...moodMap.entries()]
      .map(([mood, count]) => ({ mood, count }))
      .sort((a, b) => b.count - a.count || a.mood.localeCompare(b.mood)),
  };
}

function streakDays(entries: LifeEntryRow[]): string[] {
  const keys = new Set<string>();
  for (const entry of entries) {
    const key = dayKey(entry.created_at);
    if (key) keys.add(key);
  }
  return [...keys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function parseDayKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function currentStreakFromDays(daysAsc: string[]): number {
  if (daysAsc.length === 0) return 0;
  const keys = new Set(daysAsc);
  const today = startOfDay(new Date());
  let cursor = keys.has(format(today, "yyyy-MM-dd")) ? today : subDays(today, 1);
  if (!keys.has(format(cursor, "yyyy-MM-dd"))) return 0;
  let streak = 0;
  while (keys.has(format(cursor, "yyyy-MM-dd"))) {
    streak += 1;
    cursor = subDays(cursor, 1);
  }
  return streak;
}

function longestStreakFromDays(daysAsc: string[]): number {
  if (daysAsc.length === 0) return 0;
  let best = 1;
  let run = 1;
  for (let i = 1; i < daysAsc.length; i += 1) {
    const prev = parseDayKey(daysAsc[i - 1]);
    const curr = parseDayKey(daysAsc[i]);
    if (differenceInCalendarDays(curr, prev) === 1) {
      run += 1;
      best = Math.max(best, run);
    } else {
      run = 1;
    }
  }
  return best;
}

export interface ActivityCell {
  key: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

/** A 12-week (84 day) activity grid ending today, chronological. */
export function buildActivityGrid(entries: LifeEntryRow[], days = 84): ActivityCell[] {
  const today = startOfDay(new Date());
  const counts = new Map<string, number>();
  for (const entry of entries) {
    const key = dayKey(entry.created_at);
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const max = Math.max(1, ...counts.values());
  const cells: ActivityCell[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = subDays(today, i);
    const key = format(date, "yyyy-MM-dd");
    const count = counts.get(key) ?? 0;
    const ratio = count / max;
    const level: ActivityCell["level"] =
      count === 0 ? 0 : ratio <= 0.25 ? 1 : ratio <= 0.5 ? 2 : ratio <= 0.75 ? 3 : 4;
    cells.push({ key, count, level });
  }
  return cells;
}

export interface DiaryDayGroup {
  key: string;
  label: string;
  sublabel: string;
  entries: LifeEntryRow[];
}

export function relativeDayLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const days = differenceInCalendarDays(startOfDay(new Date()), startOfDay(date));
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return format(date, "EEEE");
  if (date.getFullYear() === new Date().getFullYear()) return format(date, "EEE, d MMM");
  return format(date, "d MMM yyyy");
}

/** Group entries by calendar day, preserving the order of the incoming list. */
export function groupEntriesByDay(entries: LifeEntryRow[]): DiaryDayGroup[] {
  const groups: DiaryDayGroup[] = [];
  const index = new Map<string, DiaryDayGroup>();
  for (const entry of entries) {
    const key = dayKey(entry.created_at) || "unknown";
    let group = index.get(key);
    if (!group) {
      const date = new Date(entry.created_at);
      group = {
        key,
        label: relativeDayLabel(entry.created_at),
        sublabel: Number.isNaN(date.getTime()) ? "" : format(date, "MMMM yyyy"),
        entries: [],
      };
      index.set(key, group);
      groups.push(group);
    }
    group.entries.push(entry);
  }
  return groups;
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

/** Split text into plain/matched segments without regex pitfalls. */
export function highlightSegments(text: string, query: string): HighlightSegment[] {
  const needle = query.trim();
  if (!needle) return [{ text, match: false }];
  const lowerText = text.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  const segments: HighlightSegment[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    const found = lowerText.indexOf(lowerNeedle, cursor);
    if (found === -1) {
      segments.push({ text: text.slice(cursor), match: false });
      break;
    }
    if (found > cursor) segments.push({ text: text.slice(cursor, found), match: false });
    segments.push({ text: text.slice(found, found + needle.length), match: true });
    cursor = found + needle.length;
  }
  return segments.length > 0 ? segments : [{ text, match: false }];
}

export function excerptAroundMatch(content: string, query: string, length = 160): string {
  const clean = content.replace(/\s+/g, " ").trim();
  const needle = query.trim();
  if (!needle || clean.length <= length) return clean;
  const found = clean.toLowerCase().indexOf(needle.toLowerCase());
  if (found === -1) return `${clean.slice(0, length).trimEnd()}…`;
  const start = Math.max(0, found - Math.floor((length - needle.length) / 2));
  const slice = clean.slice(start, start + length).trim();
  return `${start > 0 ? "…" : ""}${slice}${start + length < clean.length ? "…" : ""}`;
}
