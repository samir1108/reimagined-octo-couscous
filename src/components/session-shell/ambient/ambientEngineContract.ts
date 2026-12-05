// ─────────────────────────────────────────────────────────────────────────────
//  ConsciousAmbient Engine — session-shell/studio ambient atmospheres.
//  Self-contained procedural canvas + Web Audio engine, 11 scenes.
//  This is the source of truth; the runtime publishes it to public/.
// ─────────────────────────────────────────────────────────────────────────────

export const AMBIENT_ENGINE_SCENES = [
  "aurora",
  "rain",
  "ocean",
  "forest",
  "cosmos",
  "embers",
  "nebula",
  "zen",
  "snow",
  "mist",
  "mesh",
] as const;

export type AmbientEngineScene = (typeof AMBIENT_ENGINE_SCENES)[number];

/** postMessage contract used between the bridge and the engine frame. */
export const AMBIENT_ENGINE_MESSAGE_TYPE = "conscious-ambient";
export const AMBIENT_ENGINE_READY_TYPE = "conscious-ambient:ready";