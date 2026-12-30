import { describe, expect, it } from "vitest";
import { LEVEL_LADDER, getLevelDef, levelIndex, levelName, nextLevelOf } from "./levels";

describe("universal practice level ladder", () => {
  it("defines six levels in fixed order", () => {
    expect(LEVEL_LADDER.map((def) => def.level)).toEqual(["L0", "L1", "L2", "L3", "L4", "L5"]);
    expect(LEVEL_LADDER.map((def) => def.name)).toEqual([
      "Discovery",
      "Awareness",
      "Development",
      "Regulation",
      "Integration",
      "Mastery",
    ]);
  });

  it("gives every level a capability and description", () => {
    for (const def of LEVEL_LADDER) {
      expect(def.capability.length).toBeGreaterThan(5);
      expect(def.description.length).toBeGreaterThan(10);
    }
  });

  it("resolves level helpers", () => {
    expect(levelName("L2")).toBe("Development");
    expect(levelIndex("L0")).toBe(0);
    expect(levelIndex("L5")).toBe(5);
    expect(getLevelDef("L4").name).toBe("Integration");
  });

  it("returns the next level or null at mastery", () => {
    expect(nextLevelOf("L0")).toBe("L1");
    expect(nextLevelOf("L4")).toBe("L5");
    expect(nextLevelOf("L5")).toBeNull();
  });
});
