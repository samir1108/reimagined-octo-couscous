import { describe, expect, it } from "vitest";

import { chainForLoop, chainsForLoops } from "@/lib/intelligence/patternGraph";
import { getLoopById, LOOPS } from "@/data/loops";

/**
 * The pattern graph projects catalog fields verbatim — it must never invent
 * a cause. These tests pin the chain order, the sibling counts, and the
 * honest handling of unknown loop ids.
 */

describe("chainForLoop", () => {
  it("assembles trigger → story → manifestation → noticing → intervention", () => {
    const loop = getLoopById("VAL001")!;
    expect(loop).toBeDefined();
    const chain = chainForLoop(loop);
    expect(chain.nodes.map((n) => n.kind)).toEqual([
      "trigger",
      "story",
      "manifestation",
      "noticing",
      "intervention",
    ]);
    expect(chain.nodes[0].label).toBe(loop.triggers[0]);
    expect(chain.nodes[1].label).toBe(loop.description);
    expect(chain.nodes[4].label).toBe(loop.dissolution_path);
  });

  it("reports sibling counts instead of hiding extra entries", () => {
    const chain = chainForLoop(getLoopById("VAL001")!);
    const loop = getLoopById("VAL001")!;
    expect(chain.nodes[0].alsoCount).toBe(loop.triggers.length - 1);
    expect(chain.nodes[2].alsoCount).toBe(loop.manifestations.length - 1);
  });

  it("labels the root link as a hypothesis naming trigger and dimension", () => {
    const chain = chainForLoop(getLoopById("VAL001")!);
    expect(chain.hypothesis).toContain("Hypothesis:");
    expect(chain.hypothesis).toContain(chain.dimension);
    expect(chain.hypothesis).toContain(chain.name);
  });

  it("every catalog loop produces a five-node chain", () => {
    for (const loop of LOOPS) {
      const chain = chainForLoop(loop);
      expect(chain.nodes).toHaveLength(5);
      // Intervention is the one node the catalog always writes.
      expect(chain.nodes[4].label.length).toBeGreaterThan(0);
    }
  });
});

describe("chainsForLoops", () => {
  it("resolves known ids and reports unknown ones", () => {
    const { chains, unknown } = chainsForLoops(["VAL001", "VAL002", "NOPE999"]);
    expect(chains.map((c) => c.loopId)).toEqual(["VAL001", "VAL002"]);
    expect(unknown).toEqual(["NOPE999"]);
  });

  it("deduplicates repeated detections", () => {
    const { chains } = chainsForLoops(["VAL001", "VAL001", "VAL001"]);
    expect(chains).toHaveLength(1);
  });

  it("handles an empty detection set", () => {
    expect(chainsForLoops([])).toEqual({ chains: [], unknown: [] });
  });
});
