import { describe, expect, it } from "vitest";
import { searchPractices } from "./search";

describe("practice search", () => {
  it("returns all 3,000 practices with an empty query", () => {
    const result = searchPractices("", {}, 30, 0);
    expect(result.total).toBe(3000);
    expect(result.hits).toHaveLength(30);
  });

  it("supports pagination", () => {
    const first = searchPractices("", {}, 10, 0);
    const second = searchPractices("", {}, 10, 10);
    expect(first.hits).toHaveLength(10);
    expect(second.hits).toHaveLength(10);
    const firstIds = new Set(first.hits.map((hit) => hit.practice.id));
    for (const hit of second.hits) {
      expect(firstIds.has(hit.practice.id)).toBe(false);
    }
  });

  it("finds practices by master name", () => {
    const result = searchPractices("Ramana Maharshi");
    expect(result.total).toBeGreaterThan(0);
    expect(result.hits[0].practice.domainId).toBe("ramana");
  });

  it("finds practices by method text", () => {
    const result = searchPractices("breath");
    expect(result.total).toBeGreaterThan(0);
  });

  it("requires every token to match", () => {
    const result = searchPractices("structured practice ramana maharshi");
    expect(result.total).toBeGreaterThan(0);
    for (const hit of result.hits) {
      expect(hit.practice.domainId).toBe("ramana");
    }
  });

  it("filters by family", () => {
    const result = searchPractices("", { familyId: "bhakti-devotion" });
    expect(result.total).toBeGreaterThan(0);
    for (const hit of result.hits) {
      expect(hit.familyId).toBe("bhakti-devotion");
    }
  });

  it("filters by level, type and max minutes", () => {
    const byLevel = searchPractices("", { level: "L0" }, 50);
    expect(byLevel.hits.every((hit) => hit.practice.level === "L0")).toBe(true);

    const byType = searchPractices("", { practiceType: "independent" }, 50);
    expect(byType.hits.every((hit) => hit.practice.practiceType === "independent")).toBe(true);

    const short = searchPractices("", { maxMinutes: 4 }, 50);
    expect(short.hits.every((hit) => hit.practice.durationSec <= 240)).toBe(true);
  });

  it("combines query and filters", () => {
    const result = searchPractices("breath", { familyId: "kriya-pranayama", level: "L0" });
    expect(result.total).toBeGreaterThan(0);
    for (const hit of result.hits) {
      expect(hit.familyId).toBe("kriya-pranayama");
      expect(hit.practice.level).toBe("L0");
    }
  });

  it("returns zero hits for an unknown query", () => {
    const result = searchPractices("zzzznotapracticezzzz");
    expect(result.total).toBe(0);
    expect(result.hits).toHaveLength(0);
  });
});
