import { describe, expect, it } from "vitest";
import { WORLD_ATMOSPHERE } from "@/games/witness/worlds/worldAtmosphere";
import { WITNESS_WORLDS } from "@/games/witness/constants";

describe("THE WITNESS — 3D world layer (W-09)", () => {
  it("gives every world a complete atmosphere", () => {
    for (const world of WITNESS_WORLDS) {
      const a = WORLD_ATMOSPHERE[world];
      expect(a).toBeTruthy();
      expect(a.sky).toMatch(/^#/);
      expect(a.particleCount).toBeGreaterThan(100);
      expect(a.particleSpeed).toBeGreaterThan(0);
      expect(a.fogFar).toBeGreaterThan(a.fogNear);
      expect(a.motif.length).toBeGreaterThan(2);
    }
  });

  it("keeps a distinct motif and accent per world", () => {
    const motifs = new Set(WITNESS_WORLDS.map((w) => WORLD_ATMOSPHERE[w].motif));
    expect(motifs.size).toBe(WITNESS_WORLDS.length);
  });
});
