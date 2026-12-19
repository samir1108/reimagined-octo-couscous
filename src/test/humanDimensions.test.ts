import { describe, expect, it } from "vitest";

import {
  DEFAULT_LEVEL_NAMES,
  DIMENSION_GROUPS,
  HUMAN_DIMENSIONS,
  NETI_NETI_LEVEL_NAMES,
  getDimension,
  getGroup,
  levelNamesFor,
} from "@/lib/human/dimensions";
import { KNOWLEDGE_EDGES, edgesOf, neighborsOf } from "@/lib/human/knowledgeGraph";
import { MEASUREMENT_MATRIX } from "@/lib/intelligence/twin";

/**
 * The 100 Human Dimensions taxonomy: complete, unique, grouped, and every
 * Twin concept it names is a concept the Twin can actually hold.
 */

describe("100 human dimensions", () => {
  it("ships exactly 100 dimensions with ids 1..100 and unique keys", () => {
    expect(HUMAN_DIMENSIONS).toHaveLength(100);
    expect(HUMAN_DIMENSIONS.map((d) => d.id)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
    expect(new Set(HUMAN_DIMENSIONS.map((d) => d.key)).size).toBe(100);
  });

  it("covers 9 groups whose ranges partition 1..100", () => {
    expect(DIMENSION_GROUPS).toHaveLength(9);
    let next = 1;
    for (const g of DIMENSION_GROUPS) {
      expect(g.from).toBe(next);
      expect(g.to).toBeGreaterThanOrEqual(g.from);
      next = g.to + 1;
    }
    expect(next).toBe(101);
    // every dimension sits inside its own group range
    for (const d of HUMAN_DIMENSIONS) {
      const group = getGroup(d.group);
      expect(group, d.key).toBeDefined();
      expect(d.id, d.key).toBeGreaterThanOrEqual(group!.from);
      expect(d.id, d.key).toBeLessThanOrEqual(group!.to);
    }
  });

  it("looks up by key and by ordinal id", () => {
    expect(getDimension("observation")?.id).toBe(1);
    expect(getDimension(100)?.key).toBe("liberation_inquiry");
    expect(getDimension("nope")).toBeUndefined();
  });

  it("every Twin concept a dimension names is a concept the Twin can hold", () => {
    const concepts = new Set(Object.values(MEASUREMENT_MATRIX).flat());
    for (const d of HUMAN_DIMENSIONS) {
      for (const c of d.concepts) {
        expect(concepts.has(c.concept), `${d.key} → ${c.concept}`).toBe(true);
      }
    }
  });

  it("uses the shared 0..10 ladder; observation and neti neti carry their own authored names", () => {
    expect(DEFAULT_LEVEL_NAMES).toHaveLength(11);
    expect(levelNamesFor(getDimension("observation")!)).toHaveLength(11);
    expect(levelNamesFor(getDimension("neti_neti")!)).toHaveLength(11);
    expect(levelNamesFor(getDimension("neti_neti")!)).toEqual(NETI_NETI_LEVEL_NAMES);
    expect(levelNamesFor(getDimension("neti_neti")!)[0]).toBe("Unfamiliar");
    expect(levelNamesFor(getDimension("focus")!)).toEqual(DEFAULT_LEVEL_NAMES);
  });
});

describe("the human knowledge graph", () => {
  it("connects only real dimensions and has no self-loops", () => {
    const keys = new Set(HUMAN_DIMENSIONS.map((d) => d.key));
    expect(KNOWLEDGE_EDGES.length).toBeGreaterThanOrEqual(30);
    for (const edge of KNOWLEDGE_EDGES) {
      expect(keys.has(edge.from), edge.from).toBe(true);
      expect(keys.has(edge.to), edge.to).toBe(true);
      expect(edge.from).not.toBe(edge.to);
    }
  });

  it("finds edges and neighbours in both directions", () => {
    expect(edgesOf("sleep_quality").some((e) => e.to === "recovery")).toBe(true);
    expect(neighborsOf("recovery")).toContain("sleep_quality");
    expect(neighborsOf("observation")).toContain("witness_consciousness");
  });
});
