import { describe, expect, it, afterEach, vi } from "vitest";
import {
  capabilityState,
  capabilitiesFor,
  micAvailable,
  cameraAvailable,
  gpsAvailable,
  wearableAvailable,
  networkAvailable,
} from "@/lib/session-shell/widgets-v2/hardware";

const stub = () => undefined;
const none = () => undefined;

describe("hardware capability adapter", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("reports mic as unavailable in jsdom (no mediaDevices)", () => {
    expect(micAvailable()).toBe(false);
    expect(cameraAvailable()).toBe(false);
  });

  it("reports gps as unavailable in jsdom", () => {
    expect(gpsAvailable()).toBe(false);
  });

  it("reports wearable as unavailable (never reliably present)", () => {
    expect(wearableAvailable()).toBe(false);
  });

  it("reports network as true by default", () => {
    expect(networkAvailable()).toBe(true);
  });

  it("produces honest fallback text for each need", () => {
    for (const need of ["mic", "camera", "gps", "wearable", "network"] as const) {
      const state = capabilityState(need);
      expect(state.fallback.length).toBeGreaterThan(20);
      expect(state.need).toBe(need);
    }
  });

  it("returns an empty list for no needs", () => {
    expect(capabilitiesFor(undefined)).toEqual([]);
    expect(capabilitiesFor([])).toEqual([]);
  });

  it("lists states for multiple needs", () => {
    const states = capabilitiesFor(["mic", "wearable"]);
    expect(states).toHaveLength(2);
    expect(states.map((state) => state.need)).toEqual(["mic", "wearable"]);
  });
});
