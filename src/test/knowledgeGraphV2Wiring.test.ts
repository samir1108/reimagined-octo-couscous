import { describe, expect, it } from "vitest";
import { composeSessionDraft } from "@/lib/session/compose/architect";
import { knowledgeCoverage, retrieveKnowledge } from "@/lib/knowledge/universalGraph";

describe("knowledge graph v2 wiring (F19)", () => {
  it("cites the source article in whyForYou on the opening/closing step", () => {
    const draft = composeSessionDraft({
      intent: "quiet the mind",
      minutes: 10,
      gate: "morning",
      seed: "kg-cite",
      knowledge: {
        note: "Knowledge thread: attention.",
        citations: [{ slug: "the-attention-essay", title: "The Attention Essay" }],
      },
    } as never);
    const cited = draft.steps.some((s) => s.whyForYou.includes("The Attention Essay"));
    expect(cited).toBe(true);
    expect(draft.steps[0].whyForYou.length).toBeLessThanOrEqual(200);
  });

  it("retrieveKnowledge returns citable concepts with provenance for an intent", () => {
    const r = retrieveKnowledge("i keep procrastinating at work");
    expect(r.matched).toBe(true);
    expect(r.citations.length).toBeGreaterThan(0);
    expect(r.citations[0]).toHaveProperty("slug");
    expect(r.citations[0]).toHaveProperty("title");
    expect(r.evidenceCategories.length).toBeGreaterThan(0);
  });

  it("coverage gate: every session domain has a linked concept", () => {
    const cov = knowledgeCoverage();
    expect(cov.domainsMissing).toEqual([]);
    expect(cov.domainsCovered).toBe(cov.domainsTotal);
    expect(cov.graph.nodes).toBeGreaterThan(1000);
  });
});
