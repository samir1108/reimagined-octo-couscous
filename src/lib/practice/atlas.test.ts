import { describe, expect, it } from "vitest";
import { CURRICULUM_DOMAINS } from "@/lib/practice/curriculum";
import {
  ATLAS_PRACTICES,
  atlasPracticesForDomain,
  atlasSession,
  atlasStats,
  getAtlasPractice,
  nextAtlasPractice,
} from "@/lib/practice/atlas";
import { curriculumWidgetExists } from "@/lib/practice/curriculum";

describe("practice atlas", () => {
  it("holds more than 300 authored practices", () => {
    expect(ATLAS_PRACTICES.length).toBeGreaterThanOrEqual(300);
    expect(atlasStats().total).toBe(ATLAS_PRACTICES.length);
  });

  it("covers all 18 domains evenly", () => {
    expect(CURRICULUM_DOMAINS).toHaveLength(18);
    for (const domain of CURRICULUM_DOMAINS) {
      expect(atlasPracticesForDomain(domain.id).length).toBeGreaterThanOrEqual(20);
    }
    expect(new Set(ATLAS_PRACTICES.map((practice) => practice.domainId)).size).toBe(18);
  });

  it("keeps ids unique and addressable", () => {
    const ids = new Set(ATLAS_PRACTICES.map((practice) => practice.id));
    expect(ids.size).toBe(ATLAS_PRACTICES.length);
    const first = ATLAS_PRACTICES[0];
    expect(getAtlasPractice(first.id)).not.toBeNull();
    expect(getAtlasPractice("atlas.nope")).toBeNull();
  });

  it("never names a widget the catalog does not have", () => {
    for (const practice of ATLAS_PRACTICES) {
      expect(curriculumWidgetExists(practice.widgetId)).toBe(true);
    }
  });

  it("carries real instructions, durations, completion and metrics", () => {
    for (const practice of ATLAS_PRACTICES) {
      expect(practice.title.length).toBeGreaterThan(3);
      expect(practice.instructions.length).toBeGreaterThanOrEqual(3);
      expect(practice.instructions.every((line) => line.trim().length > 0)).toBe(true);
      expect(practice.durationMinutes).toBeGreaterThanOrEqual(2);
      expect(practice.difficulty).toBeGreaterThanOrEqual(1);
      expect(practice.difficulty).toBeLessThanOrEqual(5);
      expect(practice.completionCriteria.length).toBeGreaterThan(10);
      expect(practice.metrics.length).toBeGreaterThanOrEqual(2);
      expect(practice.metrics.some((metric) => metric.evidence === "self_report")).toBe(true);
      expect(practice.metrics.some((metric) => metric.evidence === "observed")).toBe(true);
    }
  });

  it("advances through a domain and wraps on completion", () => {
    const domain = CURRICULUM_DOMAINS[0].id;
    const list = atlasPracticesForDomain(domain);
    expect(nextAtlasPractice(domain, []).id).toBe(list[0].id);
    expect(nextAtlasPractice(domain, [list[0].id]).id).toBe(list[1].id);
    expect(nextAtlasPractice(domain, list.map((practice) => practice.id)).id).toBe(list[list.length - 1].id);
  });

  it("builds a runnable single-step session", () => {
    const practice = ATLAS_PRACTICES[0];
    const session = atlasSession(practice, "The Alchemist", 3);
    expect(session.steps).toHaveLength(1);
    expect(session.steps[0].practice.id).toBe(practice.id);
    expect(session.totalMinutes).toBe(practice.durationMinutes);
  });
});
