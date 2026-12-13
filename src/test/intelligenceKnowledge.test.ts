import { describe, expect, it } from "vitest";

import {
  SEED_NODES,
  explain,
  isScientificClaim,
  labelMeaning,
  neighbours,
  retrieve,
  seedGraph,
  type KnowledgeLabel,
} from "@/lib/intelligence/knowledge";

describe("every node carries its honesty label", () => {
  it("labels all three kinds", () => {
    const kinds = new Set<KnowledgeLabel>(SEED_NODES.map((node) => node.kind));
    expect(kinds).toContain("empirical");
    expect(kinds).toContain("construct");
    expect(kinds).toContain("tradition");
  });

  it("never calls a traditional or construct node scientific", () => {
    for (const node of SEED_NODES) {
      expect(isScientificClaim(node), node.id).toBe(node.kind === "empirical");
    }
  });

  it("keeps chakras and witnessing as tradition, not measurement", () => {
    for (const id of ["chakra-heart", "witnessing"]) {
      const node = SEED_NODES.find((n) => n.id === id)!;
      expect(node.kind).toBe("tradition");
    }
  });

  it("keeps HRV as an empirical signal", () => {
    const hrv = SEED_NODES.find((n) => n.id === "hrv")!;
    expect(hrv.kind).toBe("empirical");
    expect(hrv.note).toContain("does not measure awareness");
  });

  it("gives every node a source and a note", () => {
    for (const node of SEED_NODES) {
      expect(node.source.length).toBeGreaterThan(0);
      expect(node.note.length).toBeGreaterThan(10);
    }
  });
});

describe("label meaning", () => {
  it("explains each label plainly", () => {
    expect(labelMeaning("empirical")).toContain("Measured");
    expect(labelMeaning("construct")).toContain("not a physical");
    expect(labelMeaning("tradition")).toContain("not a finding");
  });
});

describe("retrieval keeps the label", () => {
  it("finds nodes by topic", () => {
    const graph = seedGraph();
    const results = retrieve(graph, "overthinking rumination");
    expect(results[0].id).toBe("rumination");
  });

  it("finds breath and heart material together", () => {
    const graph = seedGraph();
    const ids = retrieve(graph, "breath heart stress").map((n) => n.id);
    expect(ids).toContain("coherent-breathing");
    expect(ids).toContain("hrv");
  });

  it("returns nothing for an empty query", () => {
    expect(retrieve(seedGraph(), "  ")).toEqual([]);
  });

  it("never strips the label from a result", () => {
    for (const node of retrieve(seedGraph(), "heart")) {
      expect(["empirical", "construct", "tradition"]).toContain(node.kind);
    }
  });
});

describe("the graph connects", () => {
  it("finds neighbours in both directions", () => {
    const graph = seedGraph();
    const ruminationNeighbours = neighbours(graph, "rumination").map((n) => n.id);
    expect(ruminationNeighbours).toContain("thought-observation");
    const witnessNeighbours = neighbours(graph, "witnessing").map((n) => n.id);
    expect(witnessNeighbours).toContain("thought-observation");
    expect(witnessNeighbours).toContain("chakra-heart");
  });

  it("explains a node with its label attached", () => {
    const chakra = SEED_NODES.find((n) => n.id === "chakra-heart")!;
    expect(explain(chakra)).toContain("tradition");
    expect(explain(chakra)).toContain("not a finding");
  });
});