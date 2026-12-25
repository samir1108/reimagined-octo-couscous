/**
 * blogGraph.ts — the blog-derived knowledge graph used by the session composer.
 *
 * Built at build time from the canonical blog corpus (9 knowledge essays +
 * 330 journal articles + 650 loop essays + 3 concept families) into a compact
 * generated index (`blogKnowledge.generated.ts`). At runtime this module turns
 * any intent / onboarding line into:
 *   - matched concepts (with links to loops + articles)
 *   - session domains (25-domain taxonomy)
 *   - composer engines + widget families to prefer (used by every engine)
 *   - the matching library universe
 *   - article slugs for provenance + reading
 *   - a short knowledge note for step copy
 *
 * Sound only: a concept exists only if the blog corpus actually contains it.
 */

import type { StepEngineId } from "@/lib/session/compose/types";
import type { WidgetFamily } from "@/lib/session-shell/widgets/types";
import type { SessionDomainId } from "@/lib/session/universe/types";
import { KB_ARTICLES, KB_CONCEPTS, type KBArticle, type KBConcept } from "./blogKnowledge.generated";

export type { KBArticle, KBConcept };

const STOP = new Set([
  "the", "and", "of", "a", "an", "to", "in", "for", "on", "with", "is", "are", "your", "you", "this", "that",
  "it", "as", "by", "from", "or", "not", "what", "why", "how", "when", "all", "without", "into", "at", "be",
  "can", "do", "does", "more", "than", "one", "two", "about", "today", "today's", "feel", "feeling", "feels",
  "just", "want", "need", "have", "has", "had", "been", "being", "really", "very", "too", "so", "my", "me", "i",
]);

function stem(word: string): string {
  const w = word.toLowerCase();
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 4 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("es") && !w.endsWith("ses")) return w.slice(0, -2);
  if (w.length > 4 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

function tokenize(text: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const part of String(text || "").toLowerCase().split(/[^a-z0-9]+/)) {
    if (part.length < 3 || STOP.has(part)) continue;
    const s = stem(part);
    if (s.length < 3 || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
  }
  return out;
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ── Mappings: session domain → composer engine / widget family / library universe ──

export const DOMAIN_ENGINES: Record<SessionDomainId, StepEngineId[]> = {
  observation: ["observation", "inquiry"],
  self_inquiry: ["inquiry", "reflection"],
  attention: ["observation", "practice"],
  focus: ["observation", "practice"],
  thought: ["inquiry", "observation", "reflection"],
  emotion: ["emotion", "reflection"],
  regulation: ["emotion", "body", "practice"],
  body: ["body", "mapping"],
  energy: ["body", "practice"],
  breath: ["body", "practice"],
  sleep: ["body", "practice"],
  stress: ["emotion", "body"],
  identity: ["inquiry", "reflection"],
  beliefs: ["inquiry", "reflection"],
  shadow: ["inquiry", "emotion"],
  relationship: ["dialogue", "emotion", "reflection"],
  communication: ["dialogue", "reflection"],
  habits: ["practice", "integration"],
  discipline: ["practice", "integration"],
  purpose: ["reflection", "integration", "inquiry"],
  creativity: ["exploration", "practice"],
  memory: ["reflection", "inquiry"],
  yogic: ["practice", "inquiry", "observation"],
  compassion: ["emotion", "practice", "dialogue"],
  integration: ["integration", "reflection"],
};

export const DOMAIN_FAMILIES: Record<SessionDomainId, WidgetFamily[]> = {
  observation: ["stillness", "mind", "nature"],
  self_inquiry: ["mind", "shadow", "stillness"],
  attention: ["focus", "mind", "stillness"],
  focus: ["focus", "mind", "stillness"],
  thought: ["mind", "shadow", "stillness"],
  emotion: ["heart", "shadow", "breath"],
  regulation: ["breath", "body", "stillness"],
  body: ["body", "breath"],
  energy: ["body", "energy", "breath"],
  breath: ["breath", "body", "stillness"],
  sleep: ["sleep", "body", "breath"],
  stress: ["breath", "body", "stillness"],
  identity: ["shadow", "mind", "heart"],
  beliefs: ["mind", "shadow", "heart"],
  shadow: ["shadow", "heart", "mind"],
  relationship: ["relational", "heart", "shadow"],
  communication: ["relational", "heart", "sound"],
  habits: ["energy", "focus", "stillness"],
  discipline: ["focus", "energy", "challenge"],
  purpose: ["heart", "mind", "devotion"],
  creativity: ["nature", "mind", "movement"],
  memory: ["mind", "heart", "stillness"],
  yogic: ["devotion", "stillness", "sound", "breath"],
  compassion: ["heart", "devotion", "relational"],
  integration: ["integration", "stillness", "heart"],
};

export const DOMAIN_LIBRARY_UNIVERSE: Record<SessionDomainId, string> = {
  observation: "observation",
  self_inquiry: "self_inquiry",
  attention: "focus",
  focus: "focus",
  thought: "thought",
  emotion: "emotion",
  regulation: "emotion",
  body: "body",
  energy: "body",
  breath: "breath",
  sleep: "sleep",
  stress: "emotion",
  identity: "ego",
  beliefs: "shadow",
  shadow: "shadow",
  relationship: "relationship",
  communication: "relationship",
  habits: "integration",
  discipline: "raja",
  purpose: "life",
  creativity: "creativity",
  memory: "memory",
  yogic: "raja",
  compassion: "bhakti",
  integration: "integration",
};

// ── Indexes built once at module load ────────────────────────────────────────

interface CompiledPhrase {
  re: RegExp;
  weight: number;
}

interface ConceptIndexEntry {
  concept: KBConcept;
  phrases: CompiledPhrase[];
  tokens: string[];
}

function phraseRegex(phrase: string): RegExp {
  return new RegExp(`(?:^|[^a-z0-9])${escapeRe(phrase)}(?:$|[^a-z0-9])`);
}

const CONCEPT_INDEX: ConceptIndexEntry[] = KB_CONCEPTS.map((concept) => {
  const label = concept.label.toLowerCase();
  const unique = new Set<string>([label]);
  for (const kw of concept.keywords ?? []) {
    const k = kw.toLowerCase().trim();
    if (k.length >= 3) unique.add(k);
  }
  const phrases: CompiledPhrase[] = [];
  for (const phrase of unique) {
    if (phrase === label && label.length < 4) {
      phrases.push({ re: phraseRegex(phrase), weight: 1.6 });
    } else if (phrase.length >= 4) {
      phrases.push({ re: phraseRegex(phrase), weight: phrase.includes(" ") ? 3.4 : 2.8 });
    }
  }
  const tokens = Array.from(new Set([...tokenize(label), ...(concept.keywords ?? []).flatMap(tokenize)])).slice(0, 12);
  return { concept, phrases, tokens };
});

// Inverted token index: only concepts sharing at least one stemmed token with
// the query are scored (915 concepts → ~20 candidates per intent).
const TOKEN_INDEX = new Map<string, number[]>();
CONCEPT_INDEX.forEach((entry, index) => {
  for (const token of entry.tokens) {
    const list = TOKEN_INDEX.get(token);
    if (list) list.push(index);
    else TOKEN_INDEX.set(token, [index]);
  }
});

const CONCEPT_BY_ID = new Map(KB_CONCEPTS.map((c) => [c.id, c]));
const ARTICLE_BY_SLUG = new Map(KB_ARTICLES.map((a) => [a.slug, a]));
const RELATED_ARTICLES_BY_CONCEPT = new Map<string, KBArticle[]>();
for (const article of KB_ARTICLES) {
  for (const conceptId of article.concepts) {
    const list = RELATED_ARTICLES_BY_CONCEPT.get(conceptId) ?? [];
    list.push(article);
    RELATED_ARTICLES_BY_CONCEPT.set(conceptId, list);
  }
}

// ── Knowledge result ─────────────────────────────────────────────────────────

export interface KnowledgeArticleRef {
  slug: string;
  title: string;
  pillar: string;
  type: string;
}

export interface BlogKnowledge {
  query: string;
  matched: boolean;
  concepts: KBConcept[];
  conceptIds: string[];
  conceptLabels: string[];
  domains: SessionDomainId[];
  loopIds: string[];
  /** Articles with titles (from the essay/journal index). */
  articles: KnowledgeArticleRef[];
  /** All linked article slugs (essays, journal posts, loop essays). */
  articleSlugs: string[];
  engines: StepEngineId[];
  families: WidgetFamily[];
  libraryUniverse: string | null;
  tokens: string[];
  /** Short note safe to append to a step's whyForYou copy. */
  note: string | null;
}

export const EMPTY_KNOWLEDGE: BlogKnowledge = {
  query: "",
  matched: false,
  concepts: [],
  conceptIds: [],
  conceptLabels: [],
  domains: [],
  loopIds: [],
  articles: [],
  articleSlugs: [],
  engines: [],
  families: [],
  libraryUniverse: null,
  tokens: [],
  note: null,
};

export function knowledgeForText(text: string | null | undefined): BlogKnowledge {
  const query = String(text ?? "").trim();
  if (query.length < 3) return EMPTY_KNOWLEDGE;
  const lower = query.toLowerCase();
  const queryTokens = new Set(tokenize(query));
  if (queryTokens.size === 0) return EMPTY_KNOWLEDGE;

  const candidateIndexes = new Set<number>();
  for (const token of queryTokens) {
    for (const index of TOKEN_INDEX.get(token) ?? []) candidateIndexes.add(index);
  }
  const scored: Array<{ concept: KBConcept; score: number }> = [];
  for (const index of candidateIndexes) {
    const entry = CONCEPT_INDEX[index];
    let score = 0;
    for (const phrase of entry.phrases) {
      if (phrase.re.test(lower)) score += phrase.weight;
    }
    let tokenHits = 0;
    for (const token of entry.tokens) {
      if (queryTokens.has(token)) tokenHits += 1;
    }
    if (tokenHits > 0) score += Math.min(tokenHits, 4) * 1.25;
    if (score > 0) {
      score += Math.min(1.2, entry.concept.weight * 0.12);
      scored.push({ concept: entry.concept, score: Math.round(score * 100) / 100 });
    }
  }
  if (scored.length === 0) return EMPTY_KNOWLEDGE;
  scored.sort((a, b) => b.score - a.score || b.concept.weight - a.concept.weight || a.concept.id.localeCompare(b.concept.id));
  const top = scored.slice(0, 6).filter((s) => s.score >= 1.25);
  if (top.length === 0) return EMPTY_KNOWLEDGE;

  // Domains weighted by match score (primary domain of each concept).
  const domainScores = new Map<SessionDomainId, number>();
  const loopIds: string[] = [];
  const articleSlugs: string[] = [];
  const knownArticles: KBArticle[] = [];
  const seenArticle = new Set<string>();
  const seenLoop = new Set<string>();

  for (const { concept, score } of top) {
    domainScores.set(concept.domain, (domainScores.get(concept.domain) ?? 0) + score);
    for (const loopId of concept.loopIds ?? []) {
      if (!seenLoop.has(loopId)) {
        seenLoop.add(loopId);
        loopIds.push(loopId);
      }
    }
    for (const slug of concept.articles ?? []) {
      if (!seenArticle.has(slug)) {
        seenArticle.add(slug);
        articleSlugs.push(slug);
      }
    }
    for (const article of RELATED_ARTICLES_BY_CONCEPT.get(concept.id) ?? []) {
      if (!seenArticle.has(article.slug)) {
        seenArticle.add(article.slug);
        articleSlugs.push(article.slug);
      }
      if (!knownArticles.includes(article)) knownArticles.push(article);
    }
  }

  const domains = [...domainScores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([domain]) => domain)
    .slice(0, 4);

  const engines: StepEngineId[] = [];
  const families: WidgetFamily[] = [];
  for (const domain of domains) {
    for (const engine of DOMAIN_ENGINES[domain] ?? []) if (!engines.includes(engine)) engines.push(engine);
    for (const family of DOMAIN_FAMILIES[domain] ?? []) if (!families.includes(family)) families.push(family);
  }

  // Tokens for retrieval: matched concept labels + keywords, deduped.
  const tokenSet = new Set<string>();
  for (const { concept } of top) {
    for (const token of tokenize(`${concept.label} ${(concept.keywords ?? []).join(" ")}`)) {
      if (tokenSet.size < 14) tokenSet.add(token);
    }
  }

  const articles: KnowledgeArticleRef[] = [];
  for (const article of knownArticles.slice(0, 4)) {
    articles.push({ slug: article.slug, title: article.title, pillar: article.pillar, type: article.type });
  }
  // If no known-title article matched, keep the slugs (they may be loop/concept essays).
  const topConcept = top[0].concept;

  return {
    query,
    matched: true,
    concepts: top.map((t) => t.concept),
    conceptIds: top.map((t) => t.concept.id),
    conceptLabels: top.map((t) => t.concept.label),
    domains,
    loopIds: loopIds.slice(0, 8),
    articles,
    articleSlugs: articleSlugs.slice(0, 6),
    engines: engines.slice(0, 4),
    families: families.slice(0, 4),
    libraryUniverse: domains[0] ? DOMAIN_LIBRARY_UNIVERSE[domains[0]] ?? null : null,
    tokens: [...tokenSet],
    note: `Knowledge thread: ${topConcept.label}.`,
  };
}

/** Bookend helper: append the knowledge note to copy without passing 200 chars. */
export function withKnowledgeNote(base: string, knowledge: BlogKnowledge | null | undefined, maxLength = 190): string {
  if (!knowledge?.note) return base;
  const combined = `${base} ${knowledge.note}`;
  return combined.length <= maxLength ? combined : combined.slice(0, maxLength - 1).trimEnd() + "…";
}

/** Resolve a blog article from the knowledge index (for related content). */
export function articleBySlug(slug: string): KBArticle | undefined {
  return ARTICLE_BY_SLUG.get(slug);
}

export function conceptById(id: string): KBConcept | undefined {
  return CONCEPT_BY_ID.get(id);
}

/** Related articles/concepts for a blog slug (used by the Blog post page). */
export function relatedKnowledgeForArticle(slug: string, limit = 3): {
  concepts: KBConcept[];
  articles: KnowledgeArticleRef[];
} {
  const article = ARTICLE_BY_SLUG.get(slug);
  if (!article) return { concepts: [], articles: [] };
  const concepts = article.concepts.map((id) => CONCEPT_BY_ID.get(id)).filter((c): c is KBConcept => Boolean(c)).slice(0, 4);
  const out: KnowledgeArticleRef[] = [];
  const seen = new Set<string>([slug]);
  for (const concept of concepts) {
    for (const rel of RELATED_ARTICLES_BY_CONCEPT.get(concept.id) ?? []) {
      if (seen.has(rel.slug)) continue;
      seen.add(rel.slug);
      out.push({ slug: rel.slug, title: rel.title, pillar: rel.pillar, type: rel.type });
      if (out.length >= limit) break;
    }
    if (out.length >= limit) break;
  }
  return { concepts, articles: out };
}

export function knowledgeStats(): { concepts: number; articles: number; loops: number } {
  const loops = new Set<string>();
  for (const c of KB_CONCEPTS) for (const id of c.loopIds ?? []) loops.add(id);
  return { concepts: KB_CONCEPTS.length, articles: KB_ARTICLES.length, loops: loops.size };
}
