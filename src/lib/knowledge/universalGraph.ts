/**
 * universalGraph.ts — Knowledge Graph v2 (blog corpus + claims + loops + domains).
 *
 * Unifies the blog knowledge index (KB_CONCEPTS / KB_ARTICLES), the claim
 * catalogue (with evidence categories), loops and the 25 session domains into
 * one navigable graph with provenance and evidence categories.
 *
 * Everything stays derived from the same generated blog index, so the graph is
 * as trustworthy as the corpus and rebuilds with `scripts/build-blog-knowledge.mjs`.
 */
import { KB_ARTICLES, KB_CONCEPTS, type KBArticle, type KBConcept } from "./blogKnowledge.generated";
import { ALL_CLAIMS } from "./claims";
import type { EvidenceType } from "./types";
import {
  knowledgeForText,
  type KnowledgeArticleRef,
} from "./blogGraph";
import type { SessionDomainId } from "@/lib/session/universe/types";
import { SESSION_DOMAINS } from "@/lib/session/universe/taxonomy";
import { LOOPS } from "@/data/loops";

export const KNOWLEDGE_GRAPH_VERSION = "kg.v2.0";

export type KnowledgeNodeType = "concept" | "article" | "loop" | "domain" | "claim" | "practice";

export type KnowledgeEdgeType =
  | "MENTIONS"
  | "TEACHES"
  | "HAS_PRACTICE"
  | "BELONGS_TO_UNIVERSE"
  | "ADDRESSES_LOOP"
  | "DERIVED_FROM"
  | "CITED_BY"
  | "CONTRADICTS";

export interface KnowledgeProvenance {
  source: string;
  version: string;
  slug?: string;
}

export interface KnowledgeNode {
  id: string;
  type: KnowledgeNodeType;
  label: string;
  domain?: SessionDomainId | null;
  evidenceCategory?: EvidenceType;
  provenance: KnowledgeProvenance;
}

export interface KnowledgeEdge {
  from: string;
  to: string;
  type: KnowledgeEdgeType;
  weight: number;
}

export interface UniversalKnowledgeGraph {
  version: string;
  nodes: Map<string, KnowledgeNode>;
  edges: KnowledgeEdge[];
  adjacency: Map<string, KnowledgeEdge[]>;
}

const CONCEPT_PREFIX = "concept:";
const ARTICLE_PREFIX = "article:";
const LOOP_PREFIX = "loop:";
const DOMAIN_PREFIX = "domain:";
const CLAIM_PREFIX = "claim:";
const PRACTICE_PREFIX = "practice:";

function evidenceCategoryForArticle(article: KBArticle): EvidenceType {
  const text = `${article.pillar} ${article.slug} ${article.title}`.toLowerCase();
  if (/sutra|gita|upanishad|vedanta|patanjali|yoga|tantra|bhakti|jnana|karma/.test(text)) {
    return "tradition";
  }
  if (/psycholog|neurosci|biology|research|science|study|brain|nervous/.test(text)) {
    return "psychology";
  }
  return "product";
}

function addNode(
  nodes: Map<string, KnowledgeNode>,
  node: KnowledgeNode,
): void {
  if (!nodes.has(node.id)) nodes.set(node.id, node);
}

function addEdge(
  edges: KnowledgeEdge[],
  adjacency: Map<string, KnowledgeEdge[]>,
  edge: KnowledgeEdge,
): void {
  if (edge.from === edge.to) return;
  edges.push(edge);
  const out = adjacency.get(edge.from);
  if (out) out.push(edge);
  else adjacency.set(edge.from, [edge]);
}

let cached: UniversalKnowledgeGraph | null = null;

/**
 * Build (or return the cached) universal knowledge graph. Pure, deterministic,
 * built from the generated blog index + claim catalogue.
 */
export function buildUniversalKnowledgeGraph(): UniversalKnowledgeGraph {
  if (cached) return cached;
  const nodes = new Map<string, KnowledgeNode>();
  const edges: KnowledgeEdge[] = [];
  const adjacency = new Map<string, KnowledgeEdge[]>();
  const provenance: KnowledgeProvenance = {
    source: "scripts/build-blog-knowledge.mjs",
    version: KNOWLEDGE_GRAPH_VERSION,
  };

  for (const domain of SESSION_DOMAINS) {
    addNode(nodes, {
      id: `${DOMAIN_PREFIX}${domain.id}`,
      type: "domain",
      label: domain.label,
      domain: domain.id as SessionDomainId,
      provenance,
    });
  }

  for (const concept of KB_CONCEPTS) {
    const id = `${CONCEPT_PREFIX}${concept.id}`;
    addNode(nodes, {
      id,
      type: "concept",
      label: concept.label,
      domain: concept.domain,
      provenance: { ...provenance, slug: concept.articles?.[0] },
    });
    addEdge(edges, adjacency, {
      from: id,
      to: `${DOMAIN_PREFIX}${concept.domain}`,
      type: "BELONGS_TO_UNIVERSE",
      weight: concept.weight,
    });
    for (const loopId of concept.loopIds ?? []) {
      addNode(nodes, {
        id: `${LOOP_PREFIX}${loopId}`,
        type: "loop",
        label: loopId,
        provenance,
      });
      addEdge(edges, adjacency, {
        from: id,
        to: `${LOOP_PREFIX}${loopId}`,
        type: "ADDRESSES_LOOP",
        weight: 1,
      });
    }
    for (const slug of concept.articles ?? []) {
      addNode(nodes, {
        id: `${ARTICLE_PREFIX}${slug}`,
        type: "article",
        label: slug,
        provenance: { ...provenance, slug },
      });
      addEdge(edges, adjacency, {
        from: `${ARTICLE_PREFIX}${slug}`,
        to: id,
        type: "MENTIONS",
        weight: 1,
      });
    }
  }

  for (const article of KB_ARTICLES) {
    const id = `${ARTICLE_PREFIX}${article.slug}`;
    addNode(nodes, {
      id,
      type: "article",
      label: article.title,
      evidenceCategory: evidenceCategoryForArticle(article),
      provenance: { ...provenance, slug: article.slug },
    });
    for (const conceptId of article.concepts) {
      addEdge(edges, adjacency, {
        from: id,
        to: `${CONCEPT_PREFIX}${conceptId}`,
        type: "MENTIONS",
        weight: 1,
      });
    }
  }

  for (const claim of ALL_CLAIMS) {
    const id = `${CLAIM_PREFIX}${claim.id}`;
    addNode(nodes, {
      id,
      type: "claim",
      label: claim.short ?? claim.statement.slice(0, 80),
      evidenceCategory: claim.evidence?.[0]?.type ?? "product",
      provenance: { ...provenance, source: "src/lib/knowledge/claims.ts", slug: claim.id },
    });
    if (claim.conceptId) {
      addEdge(edges, adjacency, {
        from: id,
        to: `${CONCEPT_PREFIX}${claim.conceptId}`,
        type: "MENTIONS",
        weight: claim.confidence,
      });
    }
    for (const loopId of claim.loopIds ?? []) {
      addNode(nodes, { id: `${LOOP_PREFIX}${loopId}`, type: "loop", label: loopId, provenance });
      addEdge(edges, adjacency, {
        from: id,
        to: `${LOOP_PREFIX}${loopId}`,
        type: "ADDRESSES_LOOP",
        weight: claim.confidence,
      });
    }
    for (const domainId of claim.domainIds ?? []) {
      addEdge(edges, adjacency, {
        from: id,
        to: `${DOMAIN_PREFIX}${domainId}`,
        type: "BELONGS_TO_UNIVERSE",
        weight: claim.confidence,
      });
    }
    if (claim.practiceId) {
      addNode(nodes, {
        id: `${PRACTICE_PREFIX}${claim.practiceId}`,
        type: "practice",
        label: claim.practiceId,
        provenance,
      });
      addEdge(edges, adjacency, {
        from: id,
        to: `${PRACTICE_PREFIX}${claim.practiceId}`,
        type: "HAS_PRACTICE",
        weight: claim.confidence,
      });
    }
  }

  cached = { version: KNOWLEDGE_GRAPH_VERSION, nodes, edges, adjacency };
  return cached;
}

// ── Retrieval ────────────────────────────────────────────────────────────────

export interface KnowledgeRetrieval {
  query: string;
  matched: boolean;
  concepts: KBConcept[];
  relatedConcepts: KBConcept[];
  citations: KnowledgeArticleRef[];
  loops: string[];
  domains: SessionDomainId[];
  evidenceCategories: EvidenceType[];
  note: string | null;
}

export interface RetrieveOptions {
  /** Extra context tokens (loops, mirrors, dimensions) to widen the query. */
  signals?: readonly string[];
  limit?: number;
}

/** Concepts sharing a loop with a given concept (graph neighbours). */
function relatedConceptIdsFor(conceptId: string): string[] {
  const graph = buildUniversalKnowledgeGraph();
  const loopEdges = (graph.adjacency.get(`${CONCEPT_PREFIX}${conceptId}`) ?? []).filter(
    (e) => e.type === "ADDRESSES_LOOP",
  );
  const out: string[] = [];
  for (const edge of loopEdges) {
    for (const reverse of graph.adjacency.get(edge.to) ?? []) {
      if (reverse.type === "ADDRESSES_LOOP" && reverse.from.startsWith(CONCEPT_PREFIX)) {
        const id = reverse.from.slice(CONCEPT_PREFIX.length);
        if (id !== conceptId) out.push(id);
      }
    }
  }
  return out;
}

/**
 * One entry point for composer, guide and mirror insight: query text (+ optional
 * signals) → entities, loops, citations, domains and evidence categories.
 */
export function retrieveKnowledge(
  query: string | null | undefined,
  options: RetrieveOptions = {},
): KnowledgeRetrieval {
  const text = [String(query ?? ""), ...(options.signals ?? [])].join(" ").trim();
  const base = knowledgeForText(text);
  if (!base.matched) {
    return {
      query: text,
      matched: false,
      concepts: [],
      relatedConcepts: [],
      citations: [],
      loops: [],
      domains: [],
      evidenceCategories: [],
      note: null,
    };
  }

  const limit = Math.max(1, options.limit ?? 4);
  const graph = buildUniversalKnowledgeGraph();
  const conceptById = new Map(KB_CONCEPTS.map((c) => [c.id, c]));

  // Related concepts through shared loops.
  const relatedIds: string[] = [];
  for (const concept of base.concepts) {
    for (const id of relatedConceptIdsFor(concept.id)) {
      if (!base.concepts.some((c) => c.id === id) && !relatedIds.includes(id)) relatedIds.push(id);
    }
  }
  const relatedConcepts = relatedIds
    .map((id) => conceptById.get(id))
    .filter((c): c is KBConcept => Boolean(c))
    .slice(0, limit);

  const evidenceCategories = new Set<EvidenceType>();
  for (const article of base.articles) {
    const node = graph.nodes.get(`${ARTICLE_PREFIX}${article.slug}`);
    if (node?.evidenceCategory) evidenceCategories.add(node.evidenceCategory);
  }
  if (evidenceCategories.size === 0) evidenceCategories.add("product");

  return {
    query: text,
    matched: true,
    concepts: base.concepts,
    relatedConcepts,
    citations: base.articles,
    loops: base.loopIds,
    domains: base.domains,
    evidenceCategories: [...evidenceCategories],
    note: base.matched ? `Knowledge thread: ${base.concepts[0]?.label ?? "practice"}.` : null,
  };
}

// ── Coverage (CI / QA) ───────────────────────────────────────────────────────

export interface KnowledgeCoverage {
  concepts: number;
  articles: number;
  loopsCovered: number;
  loopsTotal: number;
  loopsMissing: number;
  domainsCovered: number;
  domainsTotal: number;
  domainsMissing: string[];
  graph: { nodes: number; edges: number };
}

/** Coverage report used by CI (and the blueprint's P16 acceptance check). */
export function knowledgeCoverage(): KnowledgeCoverage {
  const graph = buildUniversalKnowledgeGraph();
  const coveredLoopIds = new Set<string>();
  for (const concept of KB_CONCEPTS) for (const id of concept.loopIds ?? []) coveredLoopIds.add(id);
  const allLoopIds = new Set<string>((LOOPS as Array<{ id: string }>).map((l) => l.id));
  const loopsMissing = [...allLoopIds].filter((id) => !coveredLoopIds.has(id)).length;
  const domainsCovered = new Set(KB_CONCEPTS.map((c) => c.domain));
  const domainsMissing = SESSION_DOMAINS.map((d) => d.id as SessionDomainId).filter(
    (id) => !domainsCovered.has(id),
  );
  return {
    concepts: KB_CONCEPTS.length,
    articles: KB_ARTICLES.length,
    loopsCovered: coveredLoopIds.size,
    loopsTotal: allLoopIds.size,
    loopsMissing,
    domainsCovered: domainsCovered.size,
    domainsTotal: SESSION_DOMAINS.length,
    domainsMissing,
    graph: { nodes: graph.nodes.size, edges: graph.edges.length },
  };
}
