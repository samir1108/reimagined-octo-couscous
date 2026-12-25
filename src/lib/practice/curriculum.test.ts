import { describe, expect, it } from "vitest";
import {
  CURRICULUM_DOMAINS,
  DEEPENING_STAGES,
  LEVELS_PER_DOMAIN,
  PRACTICES_PER_SUB_LEVEL,
  SUB_LEVELS_PER_LEVEL,
  composeCurriculumSession,
  curriculumLevel,
  curriculumLevelForVLevel,
  curriculumPractice,
  curriculumPracticeId,
  curriculumStats,
  curriculumWidgetExists,
  getCurriculumPractice,
  isCurriculumPracticeUnlocked,
  listSubLevelPractices,
  nextCurriculumPractice,
  parseCurriculumPracticeId,
  vLevelForCurriculumLevel,
} from "@/lib/practice/curriculum";

describe("practice curriculum structure", () => {
  it("holds 18 practice domains", () => {
    expect(CURRICULUM_DOMAINS).toHaveLength(18);
    expect(new Set(CURRICULUM_DOMAINS.map((domain) => domain.id)).size).toBe(18);
  });

  it("declares the full 118 x 10 x 10 shape", () => {
    const stats = curriculumStats();
    expect(stats.levelsPerDomain).toBe(118);
    expect(stats.subLevelsPerLevel).toBe(10);
    expect(stats.practicesPerSubLevel).toBe(10);
    expect(stats.practicesPerDomain).toBe(118 * 10 * 10);
    expect(stats.totalPractices).toBe(18 * 118 * 10 * 10);
    expect(stats.authoredWidgets).toBeGreaterThanOrEqual(300);
  });

  it("names every level inside an arc and an authored focus", () => {
    const domain = CURRICULUM_DOMAINS[0].id;
    for (const level of [1, 2, 59, 117, 118]) {
      const info = curriculumLevel(domain, level);
      expect(info.level).toBe(level);
      expect(info.name).toContain(info.arc.name);
      expect(info.focus.name.length).toBeGreaterThan(0);
      expect(info.subLevels).toBe(SUB_LEVELS_PER_LEVEL);
    }
  });

  it("clamps out-of-range levels instead of throwing", () => {
    const domain = CURRICULUM_DOMAINS[0].id;
    expect(curriculumLevel(domain, 0).level).toBe(1);
    expect(curriculumLevel(domain, 9999).level).toBe(LEVELS_PER_DOMAIN);
  });
});

describe("curriculum practices", () => {
  it("are deterministic for the same address", () => {
    const domain = CURRICULUM_DOMAINS[3].id;
    const a = curriculumPractice(domain, 12, 4, 7);
    const b = curriculumPractice(domain, 12, 4, 7);
    expect(a).toEqual(b);
  });

  it("run a real catalog widget", () => {
    for (const domain of CURRICULUM_DOMAINS) {
      const practice = curriculumPractice(domain.id, 5, 2, 3);
      expect(curriculumWidgetExists(practice.widgetId)).toBe(true);
    }
  });

  it("carry instructions, duration, difficulty, metrics and completion", () => {
    const practice = curriculumPractice(CURRICULUM_DOMAINS[6].id, 40, 6, 9);
    expect(practice.instructions.length).toBeGreaterThanOrEqual(3);
    expect(practice.instructions.every((line) => line.trim().length > 0)).toBe(true);
    expect(practice.durationMinutes).toBeGreaterThan(0);
    expect(practice.difficulty).toBeGreaterThanOrEqual(1);
    expect(practice.difficulty).toBeLessThanOrEqual(5);
    expect(practice.metrics.length).toBeGreaterThan(0);
    expect(practice.metrics.some((metric) => metric.evidence === "self_report")).toBe(true);
    expect(practice.metrics.some((metric) => metric.evidence === "observed")).toBe(true);
    expect(practice.completionCriteria.length).toBeGreaterThan(0);
    expect(practice.vLevelRange[0]).toBeLessThanOrEqual(practice.vLevelRange[1]);
  });

  it("chain prerequisites and progression without dead ends", () => {
    const domain = CURRICULUM_DOMAINS[1].id;
    const first = curriculumPractice(domain, 2, 1, 1);
    expect(first.prerequisites).toEqual([curriculumPracticeId(domain, 1, SUB_LEVELS_PER_LEVEL, PRACTICES_PER_SUB_LEVEL)]);

    const mid = curriculumPractice(domain, 2, 3, 5);
    expect(mid.prerequisites).toContain(curriculumPracticeId(domain, 2, 3, 4));
    expect(mid.progression).toEqual([curriculumPracticeId(domain, 2, 3, 6)]);

    const subLevelEnd = curriculumPractice(domain, 2, 3, PRACTICES_PER_SUB_LEVEL);
    expect(subLevelEnd.progression).toEqual([curriculumPracticeId(domain, 2, 4, 1)]);

    const levelEnd = curriculumPractice(domain, 2, SUB_LEVELS_PER_LEVEL, PRACTICES_PER_SUB_LEVEL);
    expect(levelEnd.progression).toEqual([curriculumPracticeId(domain, 3, 1, 1)]);

    const last = curriculumPractice(domain, LEVELS_PER_DOMAIN, SUB_LEVELS_PER_LEVEL, PRACTICES_PER_SUB_LEVEL);
    expect(last.progression).toEqual([]);
  });

  it("locks a practice until its prerequisites are sealed", () => {
    const domain = CURRICULUM_DOMAINS[0].id;
    const practice = curriculumPractice(domain, 1, 1, 3);
    expect(isCurriculumPracticeUnlocked(practice, { completed: [] })).toBe(false);
    expect(
      isCurriculumPracticeUnlocked(practice, {
        completed: practice.prerequisites,
      }),
    ).toBe(true);
  });

  it("returns the next unsealed practice", () => {
    const domain = CURRICULUM_DOMAINS[0].id;
    const first = nextCurriculumPractice(domain, { completed: [] });
    expect(first.id).toBe(curriculumPracticeId(domain, 1, 1, 1));
    const second = nextCurriculumPractice(domain, { completed: [first.id] });
    expect(second.id).toBe(curriculumPracticeId(domain, 1, 1, 2));
  });

  it("lists a full sub-level of ten practices", () => {
    const domain = CURRICULUM_DOMAINS[2].id;
    const list = listSubLevelPractices(domain, 7, 4);
    expect(list).toHaveLength(10);
    expect(list.map((practice) => practice.index)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(new Set(list.map((practice) => practice.id)).size).toBe(10);
  });

  it("parses and resolves its own ids", () => {
    const id = curriculumPracticeId("bhakti", 9, 7, 4);
    expect(parseCurriculumPracticeId(id)).toEqual({ domainId: "bhakti", level: 9, subLevel: 7, index: 4 });
    expect(getCurriculumPractice(id)?.subLevel).toBe(7);
    expect(parseCurriculumPracticeId("bhakti.9.7")).toBeNull();
    expect(parseCurriculumPracticeId("not-a-domain.1.1.1")).toBeNull();
  });
});

describe("curriculum and the V-Level scale", () => {
  it("maps levels monotonically onto V1-V21", () => {
    let previous = 1;
    for (let level = 1; level <= LEVELS_PER_DOMAIN; level += 1) {
      const vLevel = vLevelForCurriculumLevel(level);
      expect(vLevel).toBeGreaterThanOrEqual(previous);
      expect(vLevel).toBeLessThanOrEqual(21);
      previous = vLevel;
    }
  });

  it("converts a stored band and a canonical V-Level to the same ballpark", () => {
    expect(curriculumLevelForVLevel(0)).toBe(1);
    expect(curriculumLevelForVLevel(10)).toBe(LEVELS_PER_DOMAIN);
    expect(curriculumLevelForVLevel(10)).toBe(curriculumLevelForVLevel(21));
  });
});

describe("curriculum sessions", () => {
  it("composes six steps that total the shown minutes", () => {
    const session = composeCurriculumSession({ vLevel: 4, date: "2026-12-22" });
    expect(session.steps).toHaveLength(6);
    expect(session.steps.map((step) => step.role)).toEqual([
      "arrive",
      "practice",
      "practice",
      "practice",
      "integrate",
      "close",
    ]);
    expect(session.totalMinutes).toBe(
      session.steps.reduce((total, step) => total + step.practice.durationMinutes, 0),
    );
    expect(session.steps.every((step) => curriculumWidgetExists(step.practice.widgetId))).toBe(true);
  });

  it("is stable for a date and moves with the V-Level", () => {
    const a = composeCurriculumSession({ vLevel: 2, date: "2026-12-22" });
    const b = composeCurriculumSession({ vLevel: 2, date: "2026-12-22" });
    const c = composeCurriculumSession({ vLevel: 9, date: "2026-12-22" });
    expect(a.id).toBe(b.id);
    expect(a.steps.map((step) => step.practice.id)).toEqual(b.steps.map((step) => step.practice.id));
    expect(a.vLevel).toBeLessThan(c.vLevel);
  });

  it("follows the weakest human-model dimensions", () => {
    const session = composeCurriculumSession({
      vLevel: 3,
      date: "2026-12-22",
      humanModel: { self_compassion: 1, scarcity_load: 9, attention_continuity: 8 },
    });
    expect(session.domainIds).toContain("emotional-healing");
  });

  it("uses the deepening ladder for its sub-levels", () => {
    const session = composeCurriculumSession({ vLevel: 5, date: "2026-12-22" });
    for (const step of session.steps) {
      expect(DEEPENING_STAGES[step.practice.subLevel - 1].index).toBe(step.practice.subLevel);
    }
  });
});
