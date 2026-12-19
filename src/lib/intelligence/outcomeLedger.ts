/**
 * outcomeLedger.ts — the outcome loop (Phase 9).
 *
 * The brain currently learns how a reader IS (Twin evidence). It does not yet
 * learn whether what it suggested WORKED. This ledger closes that loop: every
 * sitting records a small outcome (completed? did it help?), and the ledger
 * turns those records into a per-practice effectiveness score the decider and
 * the genome weights can trust.
 */

export type HelpedAnswer = "yes" | "somewhat" | "no";

export interface OutcomeRecord {
  /** Stable id of the practice / widget offered. */
  practiceId: string;
  /** The loop or concern the sitting was aimed at, when there was one. */
  loopId?: string | null;
  /** yyyy-mm-ddTHH:mm:ssZ */
  at: string;
  /** Did the reader finish the sitting? */
  completed: boolean;
  /** Self-report after the sitting. Null when not asked. */
  helped: HelpedAnswer | null;
}

/**
 * One record's outcome value, 0–1.
 *
 * An unfinished sitting is 0, however good the intention. A finished one is
 * the reader's own report — or, when they were not asked, a small neutral
 * credit for showing up (0.35) so completion never outweighs a real "no".
 */
export function outcomeScore(record: OutcomeRecord): number {
  if (!record.completed) return 0;
  if (record.helped === "yes") return 1;
  if (record.helped === "somewhat") return 0.5;
  if (record.helped === "no") return 0;
  return 0.35;
}

export interface PracticeEffect {
  practiceId: string;
  /** Number of records considered. */
  sessions: number;
  /** Mean outcome value across the records. */
  score: number;
  /** Share of records where the reader said "yes" (null when none reported). */
  helpedRate: number | null;
}

/** Aggregate records by practice, most effective first. */
export function practiceEffectiveness(records: readonly OutcomeRecord[], minSessions = 1): PracticeEffect[] {
  const byPractice = new Map<string, OutcomeRecord[]>();
  for (const record of records) {
    const list = byPractice.get(record.practiceId) ?? [];
    list.push(record);
    byPractice.set(record.practiceId, list);
  }

  const out: PracticeEffect[] = [];
  for (const [practiceId, list] of byPractice) {
    if (list.length < minSessions) continue;
    const score = list.reduce((sum, r) => sum + outcomeScore(r), 0) / list.length;
    const reported = list.filter((r) => r.completed && r.helped !== null);
    const helpedRate =
      reported.length === 0 ? null : reported.filter((r) => r.helped === "yes").length / reported.length;
    out.push({ practiceId, sessions: list.length, score, helpedRate });
  }
  return out.sort((a, b) => b.score - a.score || b.sessions - a.sessions);
}

/**
 * The best practice to prefer for a loop (or overall when no loop is given).
 * Returns null when no record clears the minimum session count.
 */
export function bestPracticeFor(
  records: readonly OutcomeRecord[],
  loopId?: string | null,
  minSessions = 2,
): PracticeEffect | null {
  const scoped = loopId ? records.filter((r) => r.loopId === loopId) : records;
  const ranked = practiceEffectiveness(scoped, minSessions);
  return ranked[0] ?? null;
}

/** Do two practices differ meaningfully in outcome? (simple, conservative) */
export function prefersPractice(
  records: readonly OutcomeRecord[],
  a: string,
  b: string,
  minSessions = 2,
): string | null {
  const ranked = practiceEffectiveness(records, minSessions);
  const ae = ranked.find((r) => r.practiceId === a);
  const be = ranked.find((r) => r.practiceId === b);
  if (!ae || !be) return null;
  if (Math.abs(ae.score - be.score) < 0.15) return null;
  return ae.score > be.score ? a : b;
}

/** One-line summary suitable for a companion message or a log. */
export function describeOutcomes(records: readonly OutcomeRecord[]): string {
  if (records.length === 0) return "No outcomes recorded yet.";
  const best = practiceEffectiveness(records, 2)[0];
  if (!best) return `${records.length} outcome(s) recorded — not enough history per practice yet.`;
  return `${best.practiceId} has helped most so far (${Math.round(best.score * 100)}% across ${best.sessions} sittings).`;
}
