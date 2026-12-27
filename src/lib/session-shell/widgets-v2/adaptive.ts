import { outcomeScore, type OutcomeRecord } from "@/lib/intelligence/outcomeLedger";

const STORAGE_KEY = "widgetv2:outcomes";

export function loadOutcomeRecords(): OutcomeRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as OutcomeRecord[]) : [];
  } catch {
    return [];
  }
}

export function recordWidgetOutcome(record: OutcomeRecord): void {
  try {
    const records = loadOutcomeRecords();
    records.push(record);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(-500)));
  } catch {
    // Silent — outcomes are a nice-to-have.
  }
}

/** Returns an adjusted intensity (1-3) based on recent completions. */
export function adaptiveIntensity(practiceId: string, base: number): number {
  const records = loadOutcomeRecords().filter((r) => r.practiceId === practiceId);
  if (records.length < 3) return base;
  const recent = records.slice(-5);
  const mean = recent.reduce((sum, r) => sum + outcomeScore(r), 0) / recent.length;
  if (mean >= 0.7 && base < 3) return base + 1;
  if (mean <= 0.2 && base > 1) return base - 1;
  return base;
}

/** Returns a suggested duration multiplier (0.8-1.2) based on recent completions. */
export function adaptiveDurationMultiplier(practiceId: string): number {
  const records = loadOutcomeRecords().filter((r) => r.practiceId === practiceId);
  if (records.length < 3) return 1;
  const recent = records.slice(-5);
  const mean = recent.reduce((sum, r) => sum + outcomeScore(r), 0) / recent.length;
  if (mean >= 0.8) return 1.15;
  if (mean <= 0.3) return 0.85;
  return 1;
}
