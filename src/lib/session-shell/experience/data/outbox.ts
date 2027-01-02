import { saveExperience, type SaveExperienceInput, type SaveExperienceResult } from "./experienceRepository";

const OUTBOX_KEY = "cinematic-experience-outbox";

export function readExperienceOutbox(): SaveExperienceInput[] {
  try {
    if (typeof window === "undefined") return [];
    const raw = window.localStorage.getItem(OUTBOX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SaveExperienceInput[]) : [];
  } catch {
    return [];
  }
}

function writeExperienceOutbox(items: SaveExperienceInput[]): void {
  try {
    if (typeof window === "undefined") return;
    if (items.length === 0) window.localStorage.removeItem(OUTBOX_KEY);
    else window.localStorage.setItem(OUTBOX_KEY, JSON.stringify(items));
  } catch {
    /* quota or storage blocked */
  }
}

export function enqueueExperienceSave(input: SaveExperienceInput): void {
  const items = readExperienceOutbox();
  const id = input.id;
  const filtered = id ? items.filter((item) => item.id !== id) : items;
  filtered.push(input);
  writeExperienceOutbox(filtered.slice(-25));
}

export type ExperienceSaver = (input: SaveExperienceInput) => Promise<SaveExperienceResult>;

export interface FlushResult {
  saved: number;
  remaining: number;
}

/**
 * Attempts every queued write; successes leave the queue and failures stay for
 * the next backoff. Writes are idempotent, so retrying is always safe.
 */
export async function flushExperienceOutbox(
  save: ExperienceSaver = saveExperience,
): Promise<FlushResult> {
  const items = readExperienceOutbox();
  if (items.length === 0) return { saved: 0, remaining: 0 };
  const remaining: SaveExperienceInput[] = [];
  let saved = 0;
  for (const item of items) {
    const result = await save(item).catch(() => ({ ok: false, id: item.id ?? "" }));
    if (result.ok) saved += 1;
    else remaining.push(item);
  }
  writeExperienceOutbox(remaining);
  return { saved, remaining: remaining.length };
}

let retryTimer: number | null = null;
let attempt = 0;

/** Schedules a flush with exponential backoff (2s → 4s → … up to 30s). */
export function scheduleExperienceRetry(delayMs?: number): void {
  if (typeof window === "undefined") return;
  if (retryTimer !== null) return;
  const wait = delayMs ?? Math.min(30_000, 2_000 * 2 ** attempt);
  retryTimer = window.setTimeout(() => {
    retryTimer = null;
    void flushExperienceOutbox().then(({ remaining }) => {
      if (remaining > 0) {
        attempt += 1;
        scheduleExperienceRetry();
      } else {
        attempt = 0;
      }
    });
  }, wait);
}
