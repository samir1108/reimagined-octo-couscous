import { describe, expect, it } from "vitest";

import {
  DEFAULT_DISCOVERY,
  associations,
  discoverPatterns,
  isPresentable,
  sharedContexts,
  splitHoldout,
  type Observation,
} from "@/lib/intelligence/discovery";

const at = (n: number) => `2026-12-${String(n + 1).padStart(2, "0")}T10:00:00Z`;
const obs = (concept: string, n: number, context?: string): Observation => ({ concept, at: at(n), context });

/**
 * 16 sittings. "shoulders" and "work" appear together in 10 of them, and both
 * are absent from the other 6 (which carry "home"). That is a real association:
 * 10 together against ~6.25 expected by chance, so lift ~1.6.
 */
function linked(context?: string): Observation[] {
  const list: Observation[] = [];
  const bothSittings = [0, 1, 2, 3, 4, 5, 6, 11, 12, 13];
  const otherSittings = [7, 8, 9, 10, 14, 15];
  for (const n of bothSittings) list.push(obs("shoulders", n, context), obs("work", n, context));
  for (const n of otherSittings) list.push(obs("home", n, context));
  return list;
}

describe("associations", () => {
  it("counts pair co-occurrence and lift", () => {
    const rows = associations(linked());
    const pair = rows.find((row) => [row.a, row.b].includes("shoulders") && [row.a, row.b].includes("work"));
    expect(pair).toBeDefined();
    expect(pair!.together).toBe(10);
    expect(pair!.total).toBe(16);
    // 10 observed against 6.25 expected by independence.
    expect(pair!.lift).toBeGreaterThan(1.5);
  });

  it("returns nothing for an empty history", () => {
    expect(associations([])).toEqual([]);
  });

  it("never pairs two concepts that never share a sitting", () => {
    const list: Observation[] = [];
    for (let n = 0; n < 4; n += 1) list.push(obs("a", n));
    for (let n = 4; n < 8; n += 1) list.push(obs("b", n));
    const rows = associations(list);
    expect(rows.find((row) => [row.a, row.b].includes("a") && [row.a, row.b].includes("b"))).toBeUndefined();
  });
});

describe("holdout", () => {
  it("splits the timeline without overlap", () => {
    const { search, holdout } = splitHoldout(linked(), 0.7);
    expect(search.length).toBeGreaterThan(0);
    expect(holdout.length).toBeGreaterThan(0);
    expect(search.length + holdout.length).toBe(linked().length);
    const lastSearch = search[search.length - 1].at;
    expect(lastSearch.localeCompare(holdout[0].at)).toBeLessThanOrEqual(0);
  });
});

describe("discovery", () => {
  it("finds a pattern that holds on the holdout", () => {
    const patterns = discoverPatterns(linked());
    const found = patterns.find((p) => [p.a, p.b].includes("shoulders") && [p.a, p.b].includes("work"));
    expect(found).toBeDefined();
    expect(found!.status).toBe("hypothesis");
    expect(found!.passed).toContain("support");
    expect(found!.passed).toContain("lift");
    expect(found!.heldOut).toBe(true);
    expect(isPresentable(found!)).toBe(true);
  });

  it("names the shared context as an alternative explanation", () => {
    const [pattern] = discoverPatterns(linked("work"));
    expect(pattern).toBeDefined();
    expect(pattern.alternatives).toContain("work");
    expect(pattern.sentence).toContain("may explain it instead");
  });

  it("does not present a pattern that fails its holdout", () => {
    const list: Observation[] = [];
    // Search half (0–9): always together.
    for (let n = 0; n < 8; n += 1) list.push(obs("x", n), obs("y", n));
    list.push(obs("z", 8), obs("z", 9));
    // Holdout half (10–17): never together.
    for (let n = 10; n < 18; n += 1) list.push(obs(n % 2 === 0 ? "x" : "y", n));
    const found = discoverPatterns(list).find((p) => [p.a, p.b].includes("x") && [p.a, p.b].includes("y"));
    if (found) expect(isPresentable(found)).toBe(false);
  });

  it("never returns a diagnosis, only a hypothesis", () => {
    for (const pattern of discoverPatterns(linked())) {
      expect(pattern.status).toBe("hypothesis");
      expect(pattern.sentence).toContain("not a conclusion");
    }
  });

  it("needs real support before proposing anything", () => {
    const list: Observation[] = [obs("a", 0), obs("b", 0), obs("a", 1)];
    expect(discoverPatterns(list)).toEqual([]);
  });

  it("returns nothing for no history", () => {
    expect(discoverPatterns([])).toEqual([]);
  });

  it("ranks held-out patterns above unheld ones", () => {
    const patterns = discoverPatterns(linked());
    let seenUnheld = false;
    for (const pattern of patterns) {
      if (!pattern.heldOut) seenUnheld = true;
      else expect(seenUnheld).toBe(false);
    }
  });
});

describe("shared contexts", () => {
  it("reports a context both concepts carry", () => {
    const list = [obs("shoulders", 0, "work"), obs("work", 1, "work"), obs("shoulders", 2, "home")];
    expect(sharedContexts(list, "shoulders", "work")).toContain("work");
  });

  it("reports nothing when contexts differ", () => {
    const list = [obs("shoulders", 0, "home"), obs("work", 1, "work")];
    expect(sharedContexts(list, "shoulders", "work")).toEqual([]);
  });
});

describe("the config", () => {
  it("has honest defaults", () => {
    expect(DEFAULT_DISCOVERY.minSupport).toBeGreaterThanOrEqual(3);
    expect(DEFAULT_DISCOVERY.minLift).toBeGreaterThan(1);
    expect(DEFAULT_DISCOVERY.searchFraction).toBeGreaterThan(0.5);
    expect(DEFAULT_DISCOVERY.searchFraction).toBeLessThan(1);
  });
});