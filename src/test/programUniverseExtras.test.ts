import { describe, expect, it } from "vitest";
import {
  filterUniverseIndices,
  PROGRAM_UNIVERSE_TOTAL,
} from "@/lib/programs/universe";
import {
  mapCountryToUniverse,
  mapLanguageToUniverse,
  mapOccupationToProfession,
  programOfTheDay,
  recommendPrograms,
} from "@/lib/programs/universe/recommend";
import {
  bumpUniverseStreak,
  markUniverseSessionDone,
  readUniverseLast,
  readUniverseProgress,
  setUniverseLast,
} from "@/lib/programs/universe/progress";

describe("universe search", () => {
  it("finds native-script languages by their latin name", () => {
    const hindi = filterUniverseIndices({ query: "hindi" });
    expect(hindi.length).toBeGreaterThan(0);
    const tamil = filterUniverseIndices({ query: "tamil" });
    expect(tamil.length).toBeGreaterThan(0);
  });

  it("is fuzzy on misspellings and subsequences", () => {
    const a = filterUniverseIndices({ query: "karma yog" });
    expect(a.length).toBeGreaterThan(0);
    const b = filterUniverseIndices({ query: "sftwre" });
    // subsequence-tolerant: "sftwre" finds "software developer" programs
    expect(b.length).toBeGreaterThan(0);
  });

  it("memoizes identical filter queries", () => {
    const f = { path: "karma-yoga", query: "teacher" };
    expect(filterUniverseIndices(f)).toBe(filterUniverseIndices(f));
  });

  it("never exceeds the catalog", () => {
    const all = filterUniverseIndices({});
    expect(all.length).toBe(PROGRAM_UNIVERSE_TOTAL);
  });
});

describe("universe recommendations", () => {
  it("maps languages, countries and occupations", () => {
    expect(mapLanguageToUniverse("hi-IN")).toBe("hi");
    expect(mapLanguageToUniverse("xx")).toBeNull();
    expect(mapCountryToUniverse("India")).toBe("IN");
    expect(mapCountryToUniverse("US")).toBe("US");
    expect(mapOccupationToProfession("Senior Software Engineer")).toBe("software-developer");
    expect(mapOccupationToProfession("nurse")).toBe("nurse");
    expect(mapOccupationToProfession("astronaut")).toBeNull();
  });

  it("returns a stable program of the day", () => {
    const d = new Date("2027-01-02T10:00:00Z");
    const a = programOfTheDay(d);
    const b = programOfTheDay(d);
    expect(a?.id).toBe(b?.id);
    expect(a).not.toBeNull();
  });

  it("recommends real programs from a profile", () => {
    const recs = recommendPrograms({ language: "hi", occupation: "teacher", country: "India" }, 3);
    expect(recs.length).toBeGreaterThan(0);
    expect(recs.length).toBeLessThanOrEqual(3);
    for (const p of recs) expect(p.id).toMatch(/^u\d{5}$/);
  });
});

describe("universe progress", () => {
  it("marks sessions done and remembers the last sitting", () => {
    const before = readUniverseProgress("u00001");
    markUniverseSessionDone("u00001", 2);
    markUniverseSessionDone("u00001", 1);
    const after = readUniverseProgress("u00001");
    expect(after).toContain(1);
    expect(after).toContain(2);
    expect(after.length).toBeGreaterThanOrEqual(before.length);

    setUniverseLast("u00001", 3);
    const last = readUniverseLast();
    expect(last?.programId).toBe("u00001");
    expect(last?.sessionIndex).toBe(3);
  });

  it("bumps a streak at least once a day", () => {
    const s1 = bumpUniverseStreak();
    const s2 = bumpUniverseStreak();
    expect(s1.count).toBeGreaterThanOrEqual(1);
    expect(s2.count).toBeGreaterThanOrEqual(1);
  });
});
