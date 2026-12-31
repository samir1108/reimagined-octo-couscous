/**
 * timeline.ts — Time and evolution intelligence.
 *
 * Counts and directional notes over equal windows. We report movement, not
 * "growth" or "regression": a quiet week after a loud one is data, not decline.
 */
import { format, parseISO, subDays } from "date-fns";
import type { JourneyWindow } from "./types";

function keyOf(raw: unknown): string | null {
  if (!raw) return null;
  try {
    return format(typeof raw === "string" ? parseISO(raw) : new Date(raw as any), "yyyy-MM-dd");
  } catch {
    return null;
  }
}

function keysOf(rows: any[] | undefined, pick: (row: any) => unknown): Set<string> {
  const set = new Set<string>();
  for (const row of rows || []) {
    const k = keyOf(pick(row));
    if (k) set.add(k);
  }
  return set;
}

export interface TimelineInput {
  sessions?: any[];
  journals?: any[];
  tasks?: any[];
  reflections?: any[];
  now?: Date;
}

const WINDOWS: Array<{ key: JourneyWindow["key"]; label: string; span: number }> = [
  { key: "week", label: "This week", span: 7 },
  { key: "month", label: "This month", span: 30 },
  { key: "quarter", label: "This quarter", span: 90 },
  { key: "year", label: "This year", span: 365 },
];

export function buildJourney(input: TimelineInput): JourneyWindow[] {
  const today = input.now ?? new Date();

  const sessionDays = keysOf(input.sessions, (s) => s.session_date || s.created_at);
  const journalDays = keysOf(input.journals, (j) => j.created_at);
  const taskDays = keysOf(input.tasks, (t) =>
    t.status && t.status !== "completed" ? null : t.task_date || t.completed_at || t.created_at,
  );
  const allDays = new Set<string>([...sessionDays, ...journalDays, ...taskDays]);

  const countIn = (set: Set<string>, from: number, to: number): number => {
    let count = 0;
    for (let i = from; i < to; i++) {
      if (set.has(format(subDays(today, i), "yyyy-MM-dd"))) count += 1;
    }
    return count;
  };

  const activityIn = (from: number, to: number) =>
    countIn(sessionDays, from, to) + countIn(journalDays, from, to) + countIn(taskDays, from, to);

  return WINDOWS.map(({ key, label, span }) => {
    const sessions = countIn(sessionDays, 0, span);
    const journals = countIn(journalDays, 0, span);
    const practices = countIn(taskDays, 0, span);
    const activeDays = countIn(allDays, 0, span);

    const current = sessions + journals + practices;
    const previous = activityIn(span, span * 2);
    const deltaPct = previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;

    let note: string;
    if (current === 0) {
      note = "No activity logged in this window yet.";
    } else if (deltaPct === null) {
      note = `${sessions} sitting${sessions === 1 ? "" : "s"} and ${journals} journal ${journals === 1 ? "entry" : "entries"} across ${activeDays} day${activeDays === 1 ? "" : "s"}.`;
    } else if (deltaPct > 15) {
      note = `More activity than the previous ${span} days (${deltaPct > 0 ? "+" : ""}${deltaPct}%).`;
    } else if (deltaPct < -15) {
      note = `Quieter than the previous ${span} days (${deltaPct}%). Not a verdict — just a quieter stretch.`;
    } else {
      note = `Steady compared with the previous ${span} days.`;
    }

    return {
      key,
      label,
      spanDays: span,
      activeDays,
      sessions,
      journals,
      practices,
      deltaPct,
      note,
    };
  });
}
