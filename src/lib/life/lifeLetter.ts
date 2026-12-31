import type { LifeEntryRow } from "@/lib/life/captureService";

const STOPWORDS = new Set([
  "the", "and", "that", "this", "with", "from", "have", "has", "was", "were",
  "are", "is", "am", "be", "been", "being", "for", "but", "not", "you", "your",
  "our", "their", "they", "them", "then", "than", "when", "where", "which",
  "who", "what", "how", "why", "because", "into", "about", "over", "under",
  "again", "still", "just", "very", "much", "more", "most", "some", "any",
  "all", "both", "each", "other", "same", "only", "own", "too", "can", "could",
  "should", "would", "will", "shall", "may", "might", "must", "did", "does",
  "doing", "done", "had", "having", "mine", "myself", "its", "if", "as", "at",
  "by", "in", "of", "on", "to", "up", "out", "off", "no", "nor", "so", "do",
  "today", "yesterday", "really", "thing", "things", "feel", "feeling", "felt",
]);

export interface LifeLetterCount {
  key: string;
  count: number;
}

export interface LifeLetter {
  periodDays: number;
  periodLabel: string;
  entryCount: number;
  activeDays: number;
  byKind: LifeLetterCount[];
  moods: LifeLetterCount[];
  topKeywords: LifeLetterCount[];
  highlights: LifeEntryRow[];
  reflectionPrompt: string;
  summary: string;
}

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .split(/\s+/)
    .map((word) => word.replace(/'/g, "").trim())
    .filter((word) => word.length > 3 && !STOPWORDS.has(word));
}

function dayKey(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function toCounts(values: string[]): LifeLetterCount[] {
  const map = new Map<string, number>();
  for (const value of values) map.set(value, (map.get(value) ?? 0) + 1);
  return [...map.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

/**
 * Life Letter — a weekly/monthly digest generated ONLY from real entries.
 * Deterministic: same entries + same now produce the same letter. No model
 * call, so nothing can be invented.
 */
export function buildLifeLetter(
  entries: LifeEntryRow[],
  now: Date = new Date(),
  periodDays = 7,
): LifeLetter {
  const cutoff = now.getTime() - periodDays * 86_400_000;
  const within = entries.filter((entry) => {
    const time = new Date(entry.created_at).getTime();
    return Number.isFinite(time) && time >= cutoff;
  });

  const byKind = toCounts(within.map((entry) => entry.entry_kind));
  const moods = toCounts(
    within.map((entry) => entry.mood).filter((mood): mood is string => Boolean(mood)),
  );
  const topKeywords = toCounts(within.flatMap((entry) => tokens(entry.content)))
    .slice(0, 5);

  const highlights = [...within]
    .sort(
      (a, b) =>
        b.content.length - a.content.length ||
        Date.parse(b.created_at) - Date.parse(a.created_at),
    )
    .slice(0, 3);

  const activeDays = new Set(within.map((entry) => dayKey(entry.created_at))).size;
  const periodLabel =
    periodDays >= 30 ? "This month" : periodDays >= 7 ? "This week" : `Last ${periodDays} days`;

  let summary: string;
  if (within.length === 0) {
    summary = "Nothing was captured in this window — a single line is enough to begin.";
  } else {
    const parts: string[] = [
      `You wrote ${within.length} capture${within.length === 1 ? "" : "s"} across ${activeDays} day${
        activeDays === 1 ? "" : "s"
      }.`,
    ];
    if (topKeywords[0]) parts.push(`The most common thread was “${topKeywords[0].key}”.`);
    if (moods[0]) parts.push(`The feeling you named most was “${moods[0].key}”.`);
    summary = parts.join(" ");
  }

  let reflectionPrompt: string;
  if (moods[0]) {
    reflectionPrompt = `You named “${moods[0].key}” most this ${periodDays >= 30 ? "month" : "week"}. Where did it begin?`;
  } else if (topKeywords[0]) {
    reflectionPrompt = `“${topKeywords[0].key}” kept appearing. What is it asking of you?`;
  } else {
    reflectionPrompt = "What is one thing from this period you do not want to forget?";
  }

  return {
    periodDays,
    periodLabel,
    entryCount: within.length,
    activeDays,
    byKind,
    moods,
    topKeywords,
    highlights,
    reflectionPrompt,
    summary,
  };
}
