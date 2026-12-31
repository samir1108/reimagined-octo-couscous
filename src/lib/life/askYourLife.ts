import type { LifeEntryRow } from "@/lib/life/captureService";
import { excerptAroundMatch } from "@/lib/life/diaryInsights";
import { normalizeLabel } from "@/lib/life/types";

const STOPWORDS = new Set([
  "the", "and", "for", "are", "but", "not", "you", "your", "with", "that", "this",
  "have", "has", "was", "were", "what", "when", "where", "who", "how", "why", "did",
  "does", "do", "is", "am", "been", "my", "me", "i", "a", "an", "to", "of", "in",
  "on", "at", "it", "its", "about", "from", "as", "be", "or", "if", "so", "than",
  "then", "there", "their", "them", "they", "we", "our", "us", "can", "could",
  "would", "should", "will", "just", "felt", "feel", "feeling", "most", "more",
  "much", "some", "any", "all", "every", "often", "keep", "keeps", "writing",
  "wrote", "written", "life", "entries", "entry", "last", "times", "time", "ever",
]);

export interface AskCitation {
  entryId: string;
  title: string;
  excerpt: string;
  createdAt: string;
  kind: string;
  mood: string | null;
  score: number;
}

export interface AskAnswer {
  question: string;
  keywords: string[];
  answer: string;
  citations: AskCitation[];
  totalMatches: number;
}

/** Extract the meaningful keywords from a natural-language question. */
export function questionKeywords(question: string): string[] {
  return normalizeLabel(question)
    .split(" ")
    .filter((word) => word.length >= 3 && !STOPWORDS.has(word))
    .slice(0, 8);
}

function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0;
  let count = 0;
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = haystack.indexOf(needle, index + needle.length);
  }
  return count;
}

/**
 * Ask Your Life — an evidence-first answer over the user's own captures.
 *
 * No model call: a keyword match over entries, ranked by frequency, then
 * recency, and always returned WITH the exact entries that support it. The
 * UI never shows a claim without its citations, so the answer is simply a
 * faithful surface over what the user already wrote.
 */
export function askYourLife(
  entries: LifeEntryRow[],
  question: string,
  limit = 5,
): AskAnswer {
  const keywords = questionKeywords(question);
  if (keywords.length === 0) {
    return {
      question,
      keywords: [],
      answer: "",
      citations: [],
      totalMatches: 0,
    };
  }

  const scored = entries
    .map((entry) => {
      const content = entry.content.toLowerCase();
      const title = (entry.title ?? "").toLowerCase();
      const mood = (entry.mood ?? "").toLowerCase();
      let score = 0;
      for (const keyword of keywords) {
        score += countOccurrences(content, keyword);
        score += countOccurrences(title, keyword) * 2;
        if (mood.includes(keyword)) score += 2;
      }
      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Date.parse(b.entry.created_at) - Date.parse(a.entry.created_at),
    );

  const totalMatches = scored.length;
  const citations: AskCitation[] = scored.slice(0, limit).map(({ entry, score }) => ({
    entryId: entry.id,
    title:
      entry.title ||
      entry.content.slice(0, 60).trim() ||
      "Untitled capture",
    excerpt: excerptAroundMatch(entry.content, keywords[0], 180),
    createdAt: entry.created_at,
    kind: entry.entry_kind,
    mood: entry.mood,
    score,
  }));

  const answer =
    totalMatches === 0
      ? `Nothing in your captured entries mentions ${keywords.join(", ")} yet.`
      : `Your own entries mention ${keywords.join(", ")} in ${totalMatches} place${
          totalMatches === 1 ? "" : "s"
        }. Here is what you wrote — open the sources before calling it a pattern.`;

  return { question, keywords, answer, citations, totalMatches };
}

export const LIFE_ASK_SUGGESTIONS: string[] = [
  "When do I feel anxious?",
  "What do I keep writing about?",
  "What have I said about work?",
  "When did I last feel grateful?",
];
