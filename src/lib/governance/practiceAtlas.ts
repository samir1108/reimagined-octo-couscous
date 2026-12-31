/**
 * practiceAtlas.ts — "what worked for you" (F26).
 *
 * Turns the outcome ledger into a practice atlas: per practice, how many
 * sittings, how often it helped, its avg outcome score, and a plain status.
 * No claims — just the reader's own outcome record.
 */
import { outcomeScore, type OutcomeRecord } from "@/lib/intelligence/outcomeLedger";

export type AtlasStatus = "helping" | "mixed" | "not_helping" | "too_early";

export interface AtlasRow {
  practiceId: string;
  sessions: number;
  completed: number;
  avgScore: number;
  helpedRate: number | null;
  status: AtlasStatus;
}

export interface PracticeAtlas {
  rows: AtlasRow[];
  best: string[];
  worst: string[];
}

const round3 = (v: number) => Math.round(v * 1000) / 1000;

export function buildPracticeAtlas(
  records: readonly OutcomeRecord[],
  opts: { minSessions?: number } = {},
): PracticeAtlas {
  const minSessions = opts.minSessions ?? 2;
  const byPractice = new Map<string, OutcomeRecord[]>();
  for (const r of records) {
    const list = byPractice.get(r.practiceId) ?? [];
    list.push(r);
    byPractice.set(r.practiceId, list);
  }

  const rows: AtlasRow[] = [];
  for (const [practiceId, list] of byPractice) {
    const sessions = list.length;
    const completed = list.filter((r) => r.completed).length;
    const avgScore = round3(list.reduce((sum, r) => sum + outcomeScore(r), 0) / sessions);
    const answered = list.filter((r) => r.helped !== null);
    const helpedRate =
      answered.length > 0
        ? round3(answered.filter((r) => r.helped === "yes" || r.helped === "somewhat").length / answered.length)
        : null;
    const status: AtlasStatus =
      sessions < minSessions
        ? "too_early"
        : avgScore >= 0.6
          ? "helping"
          : avgScore >= 0.3
            ? "mixed"
            : "not_helping";
    rows.push({ practiceId, sessions, completed, avgScore, helpedRate, status });
  }

  rows.sort((a, b) => b.avgScore - a.avgScore || a.practiceId.localeCompare(b.practiceId));
  return {
    rows,
    best: rows.filter((r) => r.status === "helping").slice(0, 3).map((r) => r.practiceId),
    worst: rows.filter((r) => r.status === "not_helping").map((r) => r.practiceId),
  };
}
