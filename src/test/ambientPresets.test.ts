import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  AMBIENT_PRESETS,
  DEFAULT_AMBIENT_VOLUME,
  duckAmbient,
  isAmbientEnabled,
  isAmbientPreset,
  resolveAmbientPreset,
  setAmbientEnabled,
} from "@/lib/session-shell/ambientPresets";

describe("ambient presets", () => {
  it("ships the engine's 11 atmospheres", () => {
    expect(AMBIENT_PRESETS).toHaveLength(11);
    expect(new Set(AMBIENT_PRESETS.map((p) => p.id)).size).toBe(11);
    for (const p of AMBIENT_PRESETS) expect(p.label.length).toBeGreaterThan(0);
  });

  it("knows a real preset from an invented one", () => {
    expect(isAmbientPreset("forest")).toBe(true);
    expect(isAmbientPreset("stillwater")).toBe(false);
    expect(isAmbientPreset(null)).toBe(false);
    expect(isAmbientPreset(42)).toBe(false);
  });

  it("resolves the room from gate and energy", () => {
    expect(resolveAmbientPreset("morning", "medium")).toBe("aurora");
    expect(resolveAmbientPreset("midday", "medium")).toBe("ocean");
    expect(resolveAmbientPreset("evening", "medium")).toBe("embers");
    expect(resolveAmbientPreset("night", "medium")).toBe("cosmos");
    expect(resolveAmbientPreset("night", "low")).toBe("zen");
    expect(resolveAmbientPreset("night", "high")).toBe("aurora");
    expect(resolveAmbientPreset(null)).toBe("forest");
    expect(resolveAmbientPreset("unknown-gate")).toBe("forest");
    // Every resolution must be a preset the engine actually has.
    for (const gate of ["morning", "midday", "evening", "night", "unknown"]) {
      for (const energy of ["low", "medium", "high"]) {
        expect(isAmbientPreset(resolveAmbientPreset(gate, energy)), `${gate}/${energy}`).toBe(true);
      }
    }
  });

  it("opens at a comfortable default level", () => {
    expect(DEFAULT_AMBIENT_VOLUME).toBeGreaterThan(0.2);
    expect(DEFAULT_AMBIENT_VOLUME).toBeLessThan(0.6);
  });

  it("ducking is a window event, not a second audio owner", () => {
    const seen: boolean[] = [];
    const listener = (event: Event) => seen.push(Boolean((event as CustomEvent).detail));
    window.addEventListener("conscious-ambient:duck", listener);
    duckAmbient(true);
    duckAmbient(false);
    window.removeEventListener("conscious-ambient:duck", listener);
    expect(seen).toEqual([true, false]);
  });
});

describe("ambient default-on", () => {
  beforeEach(() => {
    try {
      localStorage.removeItem("session-shell:ambient-enabled");
      window.history.replaceState({}, "", "/app/session/x");
    } catch {}
  });
  afterEach(() => {
    try {
      localStorage.removeItem("session-shell:ambient-enabled");
      window.history.replaceState({}, "", "/app/session/x");
    } catch {}
  });

  it("is on with no saved preference", () => {
    expect(isAmbientEnabled()).toBe(true);
  });

  it("remembers the reader turning it off", () => {
    setAmbientEnabled(false);
    expect(isAmbientEnabled()).toBe(false);
    setAmbientEnabled(true);
    expect(isAmbientEnabled()).toBe(true);
  });

  it("lets an explicit query flag win for the visit", () => {
    setAmbientEnabled(true);
    window.history.replaceState({}, "", "/app/session/x?atmospheres=0");
    expect(isAmbientEnabled()).toBe(false);
    window.history.replaceState({}, "", "/app/session/x?atmospheres=1");
    setAmbientEnabled(false);
    expect(isAmbientEnabled()).toBe(true);
  });
});