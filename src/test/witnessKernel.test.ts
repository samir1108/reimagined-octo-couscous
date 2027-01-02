import { describe, expect, it } from "vitest";
import { createRng, hashSeed, rngInt, rngPick, rngShuffle } from "@/games/witness/engine/rng";
import { clampDt } from "@/games/witness/engine/clock";
import { clearFrameFlags, createInputState, normalizePoint } from "@/games/witness/engine/input";
import { createWitnessAudio } from "@/games/witness/engine/audio";

describe("THE WITNESS — kernel (W-04)", () => {
  it("rng is deterministic for the same seed", () => {
    const a = createRng(42);
    const b = createRng(42);
    const seqA = Array.from({ length: 8 }, () => a());
    const seqB = Array.from({ length: 8 }, () => b());
    expect(seqA).toEqual(seqB);
    expect(new Set(seqA).size).toBeGreaterThan(1);
  });

  it("string seeds hash stably and differ by input", () => {
    expect(hashSeed("w1-l01")).toBe(hashSeed("w1-l01"));
    expect(hashSeed("w1-l01")).not.toBe(hashSeed("w1-l02"));
  });

  it("range helpers stay inside their bounds and shuffle is stable", () => {
    const rng = createRng("seed");
    for (let i = 0; i < 50; i += 1) {
      const v = rngInt(rng, 3, 7);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThanOrEqual(7);
      expect(["a", "b", "c"]).toContain(rngPick(rng, ["a", "b", "c"]));
    }
    const input = [1, 2, 3, 4, 5];
    expect(rngShuffle(createRng("s"), input).slice().sort()).toEqual(input);
  });

  it("clamps frame deltas so a background tab never jumps the clock", () => {
    expect(clampDt(0.016)).toBeCloseTo(0.016);
    expect(clampDt(5)).toBe(0.05);
    expect(clampDt(-1)).toBe(0);
    expect(clampDt(Number.NaN)).toBe(0);
  });

  it("normalizes pointer coordinates into 0..1 and clears flags", () => {
    const p = normalizePoint(150, 50, { left: 100, top: 0, width: 100, height: 100 });
    expect(p.x).toBeCloseTo(0.5);
    expect(p.y).toBeCloseTo(0.5);

    const state = createInputState();
    state.justDown = true;
    state.pressedKeys.add("ArrowLeft");
    clearFrameFlags(state);
    expect(state.justDown).toBe(false);
    expect(state.pressedKeys.size).toBe(0);
  });

  it("audio bus is silent-safe outside a browser audio context", () => {
    const audio = createWitnessAudio({ enabled: true, volume: 0.4 });
    expect(() => audio.cue("success")).not.toThrow();
    expect(() => audio.setAmbience("arrival")).not.toThrow();
    expect(() => audio.setEnabled(false)).not.toThrow();
    expect(() => audio.dispose()).not.toThrow();
  });
});
