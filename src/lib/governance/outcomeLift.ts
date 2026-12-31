/**
 * outcomeLift.ts — outcome-lift metric (F24).
 *
 * The north-star question is not "how many sessions", it is "did this help
 * more over time?". Compares the first half of the outcome ledger to the
 * second half: helped rate, early vs late average, lift and direction.
 */
import { outcomeScore, type HelpedAnswer, type OutcomeRecord } from "@/lib/intelligence/outcomeLedger";

export interface OutcomeLift {
  sessions: number;
  completed: number;
  /** Share of reported "helped" answers that were yes/somewhat (null if none). */
  helpedRate: number | null;
  earlyAvg: number | null;
  lateAvg: number | null;
  /** lateAvg − earlyAvg; null with <4 sessions. */
  lift: number | null;
  direction: "up" | "down" | "flat" | "unknown";
}

const round3 = (v: number) => Math.round(v * 1000) / 1000;

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return round3(values.reduce((a, b) => a + b, 0) / values.length);
}

export function computeOutcomeLift(records: readonly OutcomeRecord[]): OutcomeLift {
  const sorted = [...records]
    .filter((r) => Number.isFinite(Date.parse(r.at)))
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const sessions = sorted.length;
  const completed = sorted.filter((r) => r.completed).length;

  const reported = sorted.filter((r) => r.helped !== null);
  const helpedCount = reported.filter((r) => r.helped === "yes" || r.helped === "somewhat").length;
  const helpedRate = reported.length > 0 ? round3(helpedCount / reported.length) : null;

  if (sessions < 4) {
    return { sessions, completed, helpedRate, earlyAvg: null, lateAvg: null, lift: null, direction: "unknown" };
  }
  const mid = Math.floor(sessions / 2);
  const earlyAvg = mean(sorted.slice(0, mid).map(outcomeScore));
  const lateAvg = mean(sorted.slice(mid).map(outcomeScore));
  const lift = earlyAvg !== null && lateAvg !== null ? round3(lateAvg - earlyAvg) : null;
  const direction = lift === null ? "unknown" : lift > 0.05 ? "up" : lift < -0.05 ? "down" : "flat";
  return { sessions, completed, helpedRate, earlyAvg, lateAvg, lift, direction };
}

/** Compact helped-rate from raw answers (useful in dashboards). */
export function helpedRateOf(answers: readonly (HelpedAnswer | null)[]): number | null {
  const reported = answers.filter((a): a is HelpedAnswer => a !== null);
  if (reported.length === 0) return null;
  const helped = reported.filter((a) => a === "yes" || a === "somewhat").length;
  return round3(helped / reported.length);
}
