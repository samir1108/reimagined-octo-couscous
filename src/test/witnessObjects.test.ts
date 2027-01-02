import { describe, expect, it } from "vitest";
import {
  createSpawner,
  hitTest,
  nearestObject,
  objectAlive,
  objectPosition,
  pruneDead,
  type WitnessObject,
} from "@/games/witness/engine/objects";

const obj = (over: Partial<WitnessObject> = {}): WitnessObject => ({
  id: "a",
  kind: "thought",
  bornAt: 1,
  ttl: 3,
  x: 0.5,
  y: 0.5,
  radius: 0.05,
  motion: "pop",
  ...over,
});

describe("THE WITNESS — objects & spawners (W-10)", () => {
  it("lifetime is bounded by bornAt and ttl", () => {
    const o = obj();
    expect(objectAlive(o, 0.9)).toBe(false);
    expect(objectAlive(o, 1)).toBe(true);
    expect(objectAlive(o, 4)).toBe(true);
    expect(objectAlive(o, 4.01)).toBe(false);
  });

  it("spawner is deterministic for the same seed and respects schedule", () => {
    const a = createSpawner({ seed: "level-1", count: 6, interval: 0.5 });
    const b = createSpawner({ seed: "level-1", count: 6, interval: 0.5 });
    const at = (s: ReturnType<typeof createSpawner>, t: number) => {
      const out: WitnessObject[] = [];
      for (let x = 0; x <= t; x += 0.1) out.push(...s.step(x));
      return out;
    };
    expect(at(a, 4)).toEqual(at(b, 4));

    const fresh = createSpawner({ seed: "s", count: 3, firstAt: 1, interval: 1 });
    expect(fresh.step(0.5)).toHaveLength(0);
    expect(fresh.step(1.1)).toHaveLength(1);
    expect(fresh.step(1.2)).toHaveLength(0);
    expect(fresh.step(3.3)).toHaveLength(2);
  });

  it("motion curves move objects predictably", () => {
    const linear = objectPosition(obj({ motion: "linear", vx: 0.1, vy: 0 }), 3);
    expect(linear.x).toBeCloseTo(0.7);

    const sine = objectPosition(obj({ motion: "sine", amplitude: 0.2, frequency: 1, phase: 0 }), 1);
    expect(sine.x).toBeCloseTo(0.5);

    const pop = objectPosition(obj({ motion: "pop" }), 2);
    expect(pop).toEqual({ x: 0.5, y: 0.5 });
  });

  it("hitTest only sees live objects and picks the nearest within radius", () => {
    const a = obj({ id: "a", x: 0.5, y: 0.5, bornAt: 0, ttl: 10, radius: 0.05 });
    const b = obj({ id: "b", x: 0.52, y: 0.5, bornAt: 0, ttl: 10, radius: 0.05 });
    const dead = obj({ id: "dead", x: 0.5, y: 0.5, bornAt: 0, ttl: 1 });

    expect(hitTest([a, b, dead], 0.515, 0.5, 5)?.id).toBe("b");
    expect(hitTest([a, b, dead], 0.9, 0.9, 5)).toBeNull();
    expect(hitTest([dead], 0.5, 0.5, 5)).toBeNull();
  });

  it("pruneDead removes expired objects and nearestObject finds the closest live one", () => {
    const alive = obj({ id: "alive", bornAt: 0, ttl: 10, x: 0.2, y: 0.2 });
    const dead = obj({ id: "dead", bornAt: 0, ttl: 1, x: 0.2, y: 0.2 });
    const other = obj({ id: "other", bornAt: 0, ttl: 10, x: 0.8, y: 0.8 });

    expect(pruneDead([alive, dead, other], 5).map((o) => o.id)).toEqual(["alive", "other"]);
    expect(nearestObject([alive, dead, other], 0.2, 0.2, 5)?.id).toBe("alive");
    expect(nearestObject([alive, other], 0.2, 0.2, 5, "alive")?.id).toBe("other");
  });
});
