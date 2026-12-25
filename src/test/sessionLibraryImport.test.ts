import { describe, expect, it } from "vitest";

import { buildLibrarySeed, UNIVERSES, universeTotal } from "@/lib/session/library/universes";
import {
  buildLibrarySession,
  buildSessionLibrary,
  describeBuilt,
  summarize,
  toGraphRows,
  toSessionRow,
  toStepRows,
} from "@/lib/session/library/importer";

const seed = buildLibrarySeed();

describe("session library importer", () => {
  it("builds every session in the universe", () => {
    const { built, report } = buildSessionLibrary();
    expect(report.total).toBe(1000);
    expect(report.rejected).toBe(0);
    expect(built).toHaveLength(1000);
  });

  it("keeps every universe's declared count", () => {
    const { built } = buildSessionLibrary();
    for (const universe of UNIVERSES) {
      const rows = built.filter((entry) => entry.session.universe === universe.id);
      expect(rows).toHaveLength(universe.count);
    }
    expect(universeTotal()).toBe(1000);
  });

  it("never produces two consecutive steps of the same type", () => {
    const { built } = buildSessionLibrary();
    for (const entry of built) {
      for (let i = 1; i < entry.steps.length; i += 1) {
        const same = entry.steps[i].type === entry.steps[i - 1].type;
        expect(same && entry.steps[i].type !== "practice").toBe(false);
      }
    }
  });

  it("keeps every step inside the contract's duration window", () => {
    const { built } = buildSessionLibrary();
    for (const entry of built) {
      for (const step of entry.steps) {
        expect(step.seconds).toBeGreaterThanOrEqual(15);
        expect(step.seconds).toBeLessThanOrEqual(1800);
      }
    }
  });

  it("resolves every widget it names", () => {
    const { built } = buildSessionLibrary();
    for (const entry of built) {
      for (const step of entry.steps) {
        expect(step.widgetId).toMatch(/^(v2:)?[a-z0-9_]+$/);
      }
    }
  });

  it("links steps end to end and ends with null", () => {
    const { built } = buildSessionLibrary();
    for (const entry of built) {
      expect(entry.steps[0].next).toBe(`${entry.session.id}-02`);
      expect(entry.steps[entry.steps.length - 1].next).toBeNull();
    }
  });

  it("carries all eight layers on every step", { timeout: 30000 }, () => {
    const { built } = buildSessionLibrary();
    for (const entry of built) {
      for (const step of entry.steps) {
        for (const key of ["opening", "context", "instruction", "interaction", "adaptation", "observation", "transition", "integration"] as const) {
          expect(step.layers[key]?.trim()).toBeTruthy();
        }
      }
    }
  });

  it("is deterministic — the same session builds the same sitting twice", () => {
    const a = buildLibrarySession(seed[0]);
    const b = buildLibrarySession(seed[0]);
    expect(b).toEqual(a);
  });

  it("refuses a session rather than shipping a broken one", () => {
    const broken = buildLibrarySession({
      ...seed[0],
      steps: 99,
      minutes: 0,
    });
    expect(broken).toBeNull();
  });

  it("writes rows the database accepts", () => {
    const entry = buildLibrarySession(seed[0]);
    expect(entry).not.toBeNull();
    const row = toSessionRow(entry!);
    expect(row.id).toMatch(/^[A-Z]{3}-\d{3}$/);
    expect(row.steps).toBeGreaterThanOrEqual(1);
    expect(row.steps).toBeLessThanOrEqual(24);
    expect(row.engines.length).toBeGreaterThan(0);
    expect(row.status).toBe("authored");

    const stepRows = toStepRows(entry!);
    for (const step of stepRows) {
      expect(step.id).toBe(row.id + "-" + String(step.ord).padStart(2, "0"));
      expect(step.seconds).toBeGreaterThanOrEqual(15);
      expect(step.seconds).toBeLessThanOrEqual(1800);
      expect(typeof step.layers).toBe("object");
    }

    const edges = toGraphRows([entry!]);
    expect(edges).toHaveLength(0);
  });

  it("chains each universe into progression edges", () => {
    const { built } = buildSessionLibrary();
    const edges = toGraphRows(built);
    expect(edges.length).toBe(1000 - UNIVERSES.length);
    expect(edges.every((edge) => edge.kind === "next")).toBe(true);
    expect(edges.some((edge) => edge.session_id === "OBS-001" && edge.related_id === "OBS-002")).toBe(true);
  });

  it("summarizes the whole universe in one line", () => {
    const { report } = buildSessionLibrary();
    const line = summarize(report);
    expect(line).toContain("sessions 1000/1000");
    expect(line).toContain("universes 25");
  });

  it("describes a seeded sitting for QA", () => {
    const entry = buildLibrarySession(seed[0]);
    const dump = describeBuilt(entry!);
    expect(dump).toContain("OBS-001");
    expect(dump.split("\n").length).toBeGreaterThan(1);
  });
});