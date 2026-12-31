import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  validateArticle,
  validateKnowledgeBundle,
} from "@/lib/knowledge/contentQuality";
import { excerptOf, planContentIngest, type RawContent } from "@/lib/knowledge/contentIngest";

const LONG = Array.from({ length: 130 }, (_, i) => `word${i}`).join(" ");

const good = (slug: string): RawContent => ({
  slug,
  title: "The Attention Essay",
  content: LONG,
  pillar: "mind",
  type: "essay",
  tags: ["attention"],
});

describe("content quality gates (F27)", () => {
  it("accepts a substantial kebab-case article and rejects weak ones", () => {
    expect(validateArticle(good("attention-essay"))).toEqual([]);
    expect(validateArticle({ ...good("Bad Slug"), slug: "Bad Slug" }).some((i) => i.code === "slug")).toBe(true);
    expect(validateArticle({ ...good("x"), title: "" }).some((i) => i.code === "title")).toBe(true);
    expect(validateArticle({ ...good("short"), content: "too short" }).some((i) => i.code === "content")).toBe(true);
  });

  it("validates a bundle: duplicates and broken concept references fail it", () => {
    const ok = validateKnowledgeBundle(
      [{ ...good("a-1"), concepts: ["c1"] }, { ...good("a-2"), concepts: ["c1"] }],
      ["c1"],
    );
    expect(ok.passed).toBe(true);
    expect(ok.valid).toBe(2);

    const broken = validateKnowledgeBundle(
      [{ ...good("a-1"), concepts: ["nope"] }, { ...good("a-1") }],
      ["c1"],
    );
    expect(broken.passed).toBe(false);
    expect(broken.brokenConceptRefs[0].conceptId).toBe("nope");
    expect(broken.duplicates).toContain("a-1");
  });
});

describe("content ingest planner (F27)", () => {
  it("separates accepted, updates, rejected and duplicates", () => {
    const plan = planContentIngest(
      ["existing-essay"],
      [
        good("new-essay"),
        good("existing-essay"), // update
        { ...good("bad"), content: "short" }, // rejected
        good("new-essay"), // duplicate inside the batch
      ],
    );
    expect(plan.stats).toEqual({ total: 4, accepted: 1, updated: 1, rejected: 1 });
    expect(plan.accepted[0].slug).toBe("new-essay");
    expect(plan.updates[0].slug).toBe("existing-essay");
    expect(plan.rejected[0].slug).toBe("bad");
    expect(plan.skippedDuplicates).toEqual(["new-essay"]);
    expect(plan.accepted[0].wordCount).toBe(130);
    expect(plan.accepted[0].excerpt.length).toBeLessThanOrEqual(180);
    expect(excerptOf("a ".repeat(200)).endsWith("…")).toBe(true);
  });

  it("ships a scheduled reindex workflow with the quality gates", () => {
    const wf = readFileSync(resolve(process.cwd(), ".github/workflows/kb-reindex.yml"), "utf8");
    expect(wf).toContain("schedule:");
    expect(wf).toContain("cron:");
    expect(wf).toContain("build-blog-knowledge.mjs");
    expect(wf).toContain("knowledgeContentPipeline.test.ts");
    expect(wf).toContain("universalKnowledgeGraph.test.ts");
  });
});
