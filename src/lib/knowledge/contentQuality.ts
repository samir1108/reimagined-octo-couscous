/**
 * contentQuality.ts — quality gates for the knowledge corpus (F27).
 *
 * Every article that wants to enter the knowledge graph must pass the same
 * checks: a clean slug, a real title, enough substance, and no broken concept
 * references. Rejected content is reported, never silently dropped.
 */

export interface KnowledgeArticleInput {
  slug: string;
  title: string;
  content: string;
  pillar?: string;
  type?: string;
  tags?: string[];
  sources?: string[];
}

export type ArticleIssueCode = "slug" | "title" | "content" | "duplicate" | "references" | "sources";

export interface ArticleIssue {
  code: ArticleIssueCode;
  message: string;
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MIN_WORDS = 120;

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Basic per-article gate. */
export function validateArticle(article: KnowledgeArticleInput): ArticleIssue[] {
  const issues: ArticleIssue[] = [];
  if (!article.slug || !SLUG_RE.test(article.slug) || article.slug.length < 3) {
    issues.push({ code: "slug", message: "slug must be kebab-case (3+ chars)" });
  }
  const title = (article.title ?? "").trim();
  if (title.length < 3 || title.length > 140) {
    issues.push({ code: "title", message: "title must be 3–140 characters" });
  }
  if (wordCount(article.content ?? "") < MIN_WORDS) {
    issues.push({ code: "content", message: `content needs at least ${MIN_WORDS} words` });
  }
  if (article.sources && article.sources.some((s) => !s.trim())) {
    issues.push({ code: "sources", message: "sources must not be empty strings" });
  }
  return issues;
}

export interface BundleValidation {
  total: number;
  valid: number;
  rejected: Array<{ slug: string; issues: ArticleIssue[] }>;
  duplicates: string[];
  brokenConceptRefs: Array<{ slug: string; conceptId: string }>;
  passed: boolean;
}

/** Whole-bundle gate: per-article validity, duplicate slugs, concept refs. */
export function validateKnowledgeBundle(
  articles: ReadonlyArray<KnowledgeArticleInput & { concepts?: readonly string[] }>,
  conceptIds: readonly string[],
): BundleValidation {
  const known = new Set(conceptIds);
  const seen = new Set<string>();
  const rejected: Array<{ slug: string; issues: ArticleIssue[] }> = [];
  const duplicates: string[] = [];
  const brokenConceptRefs: Array<{ slug: string; conceptId: string }> = [];
  let valid = 0;

  for (const article of articles) {
    const issues = validateArticle(article);
    if (seen.has(article.slug)) duplicates.push(article.slug);
    seen.add(article.slug);
    for (const conceptId of article.concepts ?? []) {
      if (!known.has(conceptId)) brokenConceptRefs.push({ slug: article.slug, conceptId });
    }
    if (issues.length > 0) rejected.push({ slug: article.slug, issues });
    else valid += 1;
  }

  return {
    total: articles.length,
    valid,
    rejected,
    duplicates: [...new Set(duplicates)],
    brokenConceptRefs,
    passed: rejected.length === 0 && duplicates.length === 0 && brokenConceptRefs.length === 0,
  };
}
