/**
 * Ambient presets — the room a sitting is held in.
 *
 * Ambient is part of the plan, not an afterthought behind a flag: the composer
 * stamps a preset from the gate + energy, the reader can change it in the ask
 * card, and the session route always mounts the atmosphere unless explicitly
 * muted. Voice ducks the bed; it never stops it.
 */

export const AMBIENT_PRESETS = [
  { id: "aurora", label: "Aurora Veil" },
  { id: "rain", label: "Rain on Glass" },
  { id: "ocean", label: "Tidal Horizon" },
  { id: "forest", label: "Firefly Grove" },
  { id: "cosmos", label: "Deep Cosmos" },
  { id: "embers", label: "Ember Hearth" },
  { id: "nebula", label: "Nebula Drift" },
  { id: "zen", label: "Still Water" },
  { id: "snow", label: "Quiet Snowfall" },
  { id: "mist", label: "Misty Ridges" },
  { id: "mesh", label: "Conscious Mesh" },
] as const;

export type AmbientPresetId = (typeof AMBIENT_PRESETS)[number]["id"];

export const DEFAULT_AMBIENT_VOLUME = 0.35;
export const DUCK_FACTOR = 0.35;
const ENABLED_KEY = "session-shell:ambient-enabled";

export function isAmbientPreset(id: unknown): id is AmbientPresetId {
  return typeof id === "string" && AMBIENT_PRESETS.some((preset) => preset.id === id);
}

const GATE_PRESET: Record<string, AmbientPresetId> = {
  morning: "aurora",
  midday: "ocean",
  evening: "embers",
  night: "cosmos",
};

/** The preset a sitting opens with, from the gate and the reader's energy. */
export function resolveAmbientPreset(gate: string | null | undefined, energy?: string | null): AmbientPresetId {
  if (energy === "low") return "zen";
  if (energy === "high") return "aurora";
  const key = (gate ?? "").toLowerCase();
  return GATE_PRESET[key] ?? "forest";
}

/**
 * Ambient is on unless the reader turned it off. An explicit `?atmospheres=0`
 * wins for this visit without changing the saved preference.
 */
export function isAmbientEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const flag = new URLSearchParams(window.location.search).get("atmospheres");
    if (flag === "0") return false;
    if (flag === "1") return true;
    return localStorage.getItem(ENABLED_KEY) !== "0";
  } catch {
    return true;
  }
}

export function setAmbientEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(ENABLED_KEY, enabled ? "1" : "0");
  } catch {
    /* ignore */
  }
}

/** Dispatch ducking around voice. Components listen; nothing owns the audio. */
export const AMBIENT_DUCK_EVENT = "conscious-ambient:duck";

export function duckAmbient(on: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(AMBIENT_DUCK_EVENT, { detail: on }));
  } catch {
    /* ignore */
  }
}