// ============================================================
// LifeMemoryService — the memory arm of LIFE.
// Memories are real user entries; this service never fabricates a
// memory. It finds resonances between a new capture and earlier ones
// from the user's own words, and turns them into explorable connections.
// All matching is deterministic (shared tokens + dates), so it needs no
// AI call and cannot hallucinate a link that isn't there.
// ============================================================

import type { LifeEntryRow } from "./captureService";

/** A captured row as the rest of LIFE sees it (mirrors LifeEntryRow shape). */
export type LifeCaptureLike = Pick<
  LifeEntryRow,
  "id" | "title" | "content" | "created_at" | "entry_kind" | "analysis_status" | "mood" | "source_channel" | "duration_ms"
>;

export interface MemoryResonance {
  entryId: string;
  createdAt: string;
  title: string | null;
  score: number;
  /** Why these two resonated — in plain words, from shared tokens only. */
  reason: string;
  excerpt: string;
}

const STOPWORDS = new Set([
  "the","and","that","this","with","from","have","has","was","were","are","is","am","be","been","being",
  "for","but","not","you","your","yours","our","ours","their","theirs","his","her","hers","its","they",
  "them","then","than","when","where","which","who","whom","what","how","why","because","into","about",
  "over","under","again","still","just","very","much","more","most","some","any","all","both","each",
  "few","other","same","such","only","own","too","can","could","should","would","will","shall","may",
  "might","must","did","does","doing","done","had","having","i","me","my","mine","myself","we","us",
  "it","its","if","or","as","at","by","in","of","on","to","up","out","off","no","nor","so","do",
]);

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .split(/\s+/)
    .map((word) => word.replace(/'/g, "").trim())
    .filter((word) => word.length > 3 && !STOPWORDS.has(word));
}

/**
 * Find earlier entries that genuinely resonate with the given one.
 * Deterministic and explainable: the reason lists the actual shared words.
 */
export function findResonances(
  target: LifeCaptureLike,
  entries: LifeCaptureLike[],
  options: { limit?: number; minScore?: number } = {},
): MemoryResonance[] {
  const limit = options.limit ?? 6;
  const minScore = options.minScore ?? 2;
  const targetTokens = new Set(tokens(`${target.title ?? ""} ${target.content}`));
  if (targetTokens.size === 0) return [];

  const scored: MemoryResonance[] = [];
  for (const entry of entries) {
    if (entry.id === target.id) continue;
    const entryTokens = new Set(tokens(`${entry.title ?? ""} ${entry.content}`));
    if (entryTokens.size === 0) continue;
    const shared = [...targetTokens].filter((token) => entryTokens.has(token));
    if (shared.length < minScore) continue;

    // Longer words carry more meaning than short ones.
    const weight = shared.reduce((sum, token) => sum + Math.min(token.length, 9) / 9, 0);
    const density = weight / Math.max(targetTokens.size, 1);
    const score = Math.min(1, density * 2.2);

    scored.push({
      entryId: entry.id,
      createdAt: entry.created_at,
      title: entry.title,
      score,
      reason: `Both mention ${shared.slice(0, 5).join(", ")}.`,
      excerpt: entry.content.slice(0, 180),
    });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Memories in the user's own record — entries they marked as memory. */
export function memoryEntries(entries: LifeCaptureLike[]): LifeCaptureLike[] {
  return entries.filter((entry) => entry.entry_kind === "memory");
}

/**
 * A gentle re-visitation suggestion: an older memory worth opening again.
 * Only offers entries at least a week old, and never claims it matters.
 */
export function revisitationCandidate(
  entries: LifeCaptureLike[],
  options: { minDays?: number } = {},
): LifeCaptureLike | null {
  const minDays = options.minDays ?? 7;
  const cutoff = Date.now() - minDays * 86_400_000;
  const candidates = entries.filter((entry) => new Date(entry.created_at).getTime() <= cutoff);
  if (candidates.length === 0) return null;
  // Prefer a memory, then the oldest experience — both are honest signals.
  const preferred = candidates.find((entry) => entry.entry_kind === "memory") ?? candidates[0];
  return preferred ?? null;
}

/** Dreams are stored as their own entries and stay clearly separated. */
export function dreamEntries(entries: LifeCaptureLike[]): LifeCaptureLike[] {
  return entries.filter((entry) => entry.entry_kind === "dream");
}