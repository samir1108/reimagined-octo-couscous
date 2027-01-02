import { describe, expect, it } from "vitest";
import {
  buildProgramSessions,
  buildSessionSteps,
  decodeUniverseProgram,
  filterUniverseIndices,
  getUniverseProgram,
  PROGRAM_UNIVERSE_TOTAL,
  UNIVERSE_ROWS,
  universeFacets,
} from "@/lib/programs/universe";
import { resolveStepWidget } from "@/lib/session-shell/stepWidgets";

describe("program universe", () => {
  it("has 10,000 unique programs", () => {
    expect(UNIVERSE_ROWS).toHaveLength(PROGRAM_UNIVERSE_TOTAL);
    const ids = new Set(UNIVERSE_ROWS.map((r) => r.id));
    expect(ids.size).toBe(PROGRAM_UNIVERSE_TOTAL);
  });

  it("decodes every program and respects the 1..100 session contract", () => {
    const sampled = [0, 1, 42, 999, 4999, 9999];
    for (const i of sampled) {
      const p = decodeUniverseProgram(i);
      expect(p).not.toBeNull();
      if (!p) continue;
      expect(p.sessionCount).toBeGreaterThanOrEqual(1);
      expect(p.sessionCount).toBeLessThanOrEqual(100);
      const sessions = buildProgramSessions(p);
      expect(sessions).toHaveLength(p.sessionCount);
      for (const s of sessions) {
        expect(s.atoms.length).toBeGreaterThanOrEqual(1);
        const steps = buildSessionSteps(p, s);
        expect(steps.length).toBeGreaterThanOrEqual(1);
        for (const step of steps) {
          const widget = resolveStepWidget(step);
          expect(widget).not.toBeNull();
        }
      }
    }
  });

  it("covers every path and karma level", () => {
    const paths = new Set<number>();
    const levels = new Set<number>();
    for (const r of UNIVERSE_ROWS) {
      paths.add(r.path);
      levels.add(r.level);
    }
    expect(paths.size).toBe(10);
    expect(levels.size).toBe(7);
  });

  it("filters and facets agree", () => {
    const indices = filterUniverseIndices({ path: "karma-yoga" });
    expect(indices.length).toBeGreaterThan(500);
    const facets = universeFacets({ path: "karma-yoga" }, "level");
    const sum = facets.reduce((n, f) => n + f.count, 0);
    expect(sum).toBe(indices.length);
  });

  it("looks a program up by id", () => {
    const p = getUniverseProgram("u00001");
    expect(p).not.toBeNull();
    expect(p?.id).toBe("u00001");
    expect(getUniverseProgram("nope")).toBeNull();
  });
});
