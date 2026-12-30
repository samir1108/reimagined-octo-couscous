import { describe, expect, it } from "vitest";
import { searchPractices } from "./search";

describe("practice search", () => {
  it("returns all 10,320 practices with an empty query", () => {
    const result = searchPractices("", {}, 30, 0);
    expect(result.total).toBe(10320);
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

  it("ranks a matching practice name first", () => {
    const result = searchPractices("5-minute dharana");
    expect(result.total).toBeGreaterThan(0);
    expect(result.hits[0].practice.id).toBe("raja-yoga:L2:1");
    expect(result.hits[0].practice.name).toBe("5-minute Dharana");
  });

  it("finds practices by domain and objective text", () => {
    const result = searchPractices("pranayama breath");
    expect(result.total).toBeGreaterThan(0);
    expect(
      result.hits.some((hit) => hit.practice.domainId === "pranayama"),
    ).toBe(true);
  });

  it("requires every token to match", () => {
    const result = searchPractices("spaced repetition");
    expect(result.total).toBeGreaterThan(0);
    expect(result.hits[0].practice.name.toLowerCase()).toContain("spaced repetition");
  });

  it("filters by family", () => {
    const result = searchPractices("", { familyId: "body-biological" });
    expect(result.total).toBeGreaterThan(0);
    for (const hit of result.hits) {
      expect(hit.familyId).toBe("body-biological");
    }
  });

  it("filters by level, type and max minutes", () => {
    const byLevel = searchPractices("", { level: "L0" }, 50);
    expect(byLevel.hits.every((hit) => hit.practice.level === "L0")).toBe(true);

    const byType = searchPractices("", { practiceType: "independent" }, 50);
    expect(byType.hits.every((hit) => hit.practice.practiceType === "independent")).toBe(true);

    const short = searchPractices("", { maxMinutes: 2 }, 50);
    expect(short.hits.every((hit) => hit.practice.durationSec <= 120)).toBe(true);
  });

  it("combines query and filters", () => {
    const result = searchPractices("breath", { familyId: "body-biological", level: "L0" });
    expect(result.total).toBeGreaterThan(0);
    for (const hit of result.hits) {
      expect(hit.familyId).toBe("body-biological");
      expect(hit.practice.level).toBe("L0");
    }
  });

  it("returns zero hits for an unknown query", () => {
    const result = searchPractices("zzzznotapracticezzzz");
    expect(result.total).toBe(0);
    expect(result.hits).toHaveLength(0);
  });
});
