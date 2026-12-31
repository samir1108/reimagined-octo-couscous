import { describe, expect, it } from "vitest";
import {
  buildUniversalKnowledgeGraph,
  knowledgeCoverage,
  retrieveKnowledge,
  KNOWLEDGE_GRAPH_VERSION,
} from "@/lib/knowledge/universalGraph";

describe("universal knowledge graph (blogs + claims + loops + domains)", () => {
  it("builds a connected, versioned graph with provenance", () => {
    const graph = buildUniversalKnowledgeGraph();
    expect(graph.version).toBe(KNOWLEDGE_GRAPH_VERSION);
    expect(graph.nodes.size).toBeGreaterThan(1000);
    expect(graph.edges.length).toBeGreaterThan(1000);
    const concept = [...graph.nodes.values()].find((n) => n.type === "concept");
    expect(concept).toBeDefined();
    expect(concept!.provenance.version).toBe(KNOWLEDGE_GRAPH_VERSION);
    const types = new Set(graph.edges.map((e) => e.type));
    expect(types.has("MENTIONS")).toBe(true);
    expect(types.has("BELONGS_TO_UNIVERSE")).toBe(true);
    expect(types.has("ADDRESSES_LOOP")).toBe(true);
  });

  it("retrieves concepts, citations, loops and evidence categories for an intent", () => {
    const r = retrieveKnowledge("i keep procrastinating at work and feel guilty");
    expect(r.matched).toBe(true);
    expect(r.concepts.length).toBeGreaterThan(0);
    expect(r.citations.length).toBeGreaterThan(0);
    expect(r.loops.length).toBeGreaterThan(0);
    expect(r.evidenceCategories.length).toBeGreaterThan(0);
    expect(r.domains.length).toBeGreaterThan(0);
    expect(r.note).toContain("Knowledge thread");
  });

  it("returns an empty, safe result for a non-matching query", () => {
    const r = retrieveKnowledge("");
    expect(r.matched).toBe(false);
    expect(r.concepts).toEqual([]);
    expect(r.citations).toEqual([]);
    expect(r.evidenceCategories).toEqual([]);
  });

  it("reports domain and loop coverage", () => {
    const cov = knowledgeCoverage();
    expect(cov.concepts).toBeGreaterThan(500);
    expect(cov.articles).toBeGreaterThan(200);
    expect(cov.domainsTotal).toBe(25);
    expect(cov.domainsMissing).toEqual([]);
    expect(cov.loopsTotal).toBeGreaterThan(0);
    expect(cov.graph.nodes).toBeGreaterThan(1000);
  });
});
