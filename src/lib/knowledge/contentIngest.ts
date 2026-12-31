/**
 * contentIngest.ts — plan a batch ingest into the knowledge graph (F27).
 *
 * Pure: existing slugs + incoming raw content → accepted / rejected / updates.
 * Nothing is written here; the caller passes accepted articles to the builder.
 */
import { validateArticle, type ArticleIssue, type KnowledgeArticleInput } from "./contentQuality";

export interface RawContent {
  slug: string;
  title: string;
  content: string;
  pillar?: string;
  type?: string;
  tags?: string[];
  sources?: string[];
}

export interface AcceptedArticle {
  slug: string;
  title: string;
  excerpt: string;
  wordCount: number;
  pillar: string | null;
  type: string | null;
  tags: string[];
}

export interface IngestPlan {
  accepted: AcceptedArticle[];
  updates: AcceptedArticle[];
  rejected: Array<{ slug: string; issues: ArticleIssue[] }>;
  skippedDuplicates: string[];
  stats: { total: number; accepted: number; updated: number; rejected: number };
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function excerptOf(content: string, max = 180): string {
  const clean = content.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export function toAccepted(article: RawContent & KnowledgeArticleInput): AcceptedArticle {
  return {
    slug: article.slug,
    title: article.title.trim(),
    excerpt: excerptOf(article.content),
    wordCount: wordCount(article.content),
    pillar: article.pillar ?? null,
    type: article.type ?? null,
    tags: Array.isArray(article.tags) ? article.tags : [],
  };
}

/**
 * Plan a content batch: validate → dedupe against existing slugs → separate
 * new articles from updates. Rejected items keep their reasons.
 */
export function planContentIngest(
  existingSlugs: readonly string[],
  incoming: readonly RawContent[],
): IngestPlan {
  const existing = new Set(existingSlugs);
  const accepted: AcceptedArticle[] = [];
  const updates: AcceptedArticle[] = [];
  const rejected: Array<{ slug: string; issues: ArticleIssue[] }> = [];
  const skippedDuplicates: string[] = [];
  const batchSeen = new Set<string>();

  for (const raw of incoming) {
    const issues = validateArticle(raw);
    if (issues.length > 0) {
      rejected.push({ slug: raw.slug, issues });
      continue;
    }
    if (batchSeen.has(raw.slug)) {
      skippedDuplicates.push(raw.slug);
      continue;
    }
    batchSeen.add(raw.slug);
    const item = toAccepted(raw);
    if (existing.has(raw.slug)) updates.push(item);
    else accepted.push(item);
  }

  return {
    accepted,
    updates,
    rejected,
    skippedDuplicates,
    stats: {
      total: incoming.length,
      accepted: accepted.length,
      updated: updates.length,
      rejected: rejected.length,
    },
  };
}
