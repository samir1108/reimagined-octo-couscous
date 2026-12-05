import { describe, expect, it } from "vitest";
import { UNIVERSES, buildLibrarySeed, universeTotal } from "@/lib/session/library/universes";
import { buildStep, validateLibrarySession, type LibrarySessionContract } from "@/lib/session/library/contract";
import { libraryStats, retrieveSession } from "@/lib/session/library/retrieval";

describe("1,000-session universe", () => {
  it("sums to exactly 1,000 across 25 universes", () => {
    expect(UNIVERSES).toHaveLength(25);
    expect(universeTotal()).toBe(1000);
    const seed = buildLibrarySeed();
    expect(seed).toHaveLength(1000);
    expect(new Set(seed.map((session) => session.id)).size).toBe(1000);
  });

  it("uses stable, formatted ids", () => {
    for (const session of buildLibrarySeed()) {
      expect(session.id).toMatch(/^[A-Z]{3}-\d{3}$/);
      expect(session.steps).toBeGreaterThanOrEqual(1);
      expect(session.steps).toBeLessThanOrEqual(24);
    }
    expect(libraryStats().universes).toBe(25);
  });

  it("authors the first universe and seeds the rest", () => {
    const seed = buildLibrarySeed();
    expect(seed[0].id).toBe("OBS-001");
    expect(seed[0].title).toBe("The First Witness");
    expect(seed[0].status).toBe("authored");
    expect(seed.find((session) => session.id === "NET-001")?.status).toBe("seed");
  });
});

describe("step contract", () => {
  function session(): LibrarySessionContract {
    return {
      id: "OBS-001",
      universe: "observation",
      title: "The First Witness",
      methodology: "Witnessing",
      objective: "Observe without changing anything.",
      difficulty: 1,
      minutes: 8,
      steps: [
        buildStep({ sessionId: "OBS-001", order: 1, type: "arrival", engine: "guided", widgetId: "arrival_room", objective: "Arrive", seconds: 45, next: "OBS-001-02", interaction: "Choose one contact point." }),
        buildStep({ sessionId: "OBS-001", order: 2, type: "observation", engine: "observation", widgetId: "open_observation_attention", objective: "Watch what appears", seconds: 120, next: "OBS-001-03", interaction: "Notice without naming." }),
        buildStep({ sessionId: "OBS-001", order: 3, type: "reflection", engine: "reflection", widgetId: "session_reflection_choice", objective: "Name what changed", seconds: 90, next: null, interaction: "Write one honest line." }),
      ],
    };
  }

  it("accepts a fully layered session", () => {
    expect(validateLibrarySession(session())).toEqual([]);
  });

  it("rejects a step missing its output or layers", () => {
    const broken = session();
    broken.steps[1].output = "";
    (broken.steps[1].layers as Record<string, string>).integration = "";
    const codes = validateLibrarySession(broken).map((issue) => issue.code);
    expect(codes).toContain("no_output");
    expect(codes).toContain("missing_integration");
  });

  it("rejects broken ordering, next links and duplicates", () => {
    const broken = session();
    broken.steps[0].next = "OBS-001-03";
    broken.steps[2].order = 2;
    const codes = validateLibrarySession(broken).map((issue) => issue.code);
    expect(codes).toContain("bad_next");
    expect(codes).toContain("bad_order");
  });
});

describe("library-first retrieval", () => {
  it("matches panic to breath/emotion, not to money", () => {
    const result = retrieveSession({ intent: "panic and racing heart", minutes: 8 });
    expect(result.session).not.toBeNull();
    expect(["breath", "emotion"]).toContain(result.session!.universe);
  });

  it("matches repair language to relationship", () => {
    const result = retrieveSession({ intent: "I need to repair a conflict", minutes: 15 });
    expect(result.session?.universe).toBe("relationship");
  });

  it("returns null rather than a wrong match", () => {
    const result = retrieveSession({ intent: "", minutes: 0 });
    expect(result.session === null || result.score > 0).toBe(true);
    expect(retrieveSession({ intent: "zzzz", minutes: 0 }).session).toBeNull();
  });
});