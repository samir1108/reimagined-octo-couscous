// ─────────────────────────────────────────────────────────────────────────────
//  ambientBridge — typed access to the AmbientAtmospheres engine
//  (window.ConsciousAmbient) from anywhere in the session shell/studio.
// ─────────────────────────────────────────────────────────────────────────────

export interface ConsciousAmbientApi {
  scenes: Array<{ id: string; name: string }>;
  setScene(id: string | number): void;
  setTheme(mode: "auto" | "light" | "dark"): void;
  setVolume(value: number): void;
  mute(): void;
  unmute(): void;
  readonly scene: string;
}

declare global {
  interface Window {
    ConsciousAmbient?: ConsciousAmbientApi;
  }
}

export const AMBIENT_MESSAGE_TYPE = "conscious-ambient";
export const AMBIENT_READY_TYPE = "conscious-ambient:ready";

export function getAmbient(): ConsciousAmbientApi | null {
  if (typeof window === "undefined") return null;
  return window.ConsciousAmbient ?? null;
}

/** Post a command to the engine frame (used when it lives in an iframe). */
export function postToAmbient(
  frame: HTMLIFrameElement | null,
  payload: Record<string, unknown>,
): void {
  try {
    frame?.contentWindow?.postMessage(
      { type: AMBIENT_MESSAGE_TYPE, ...payload },
      window.location.origin,
    );
  } catch {
    /* frame not mounted */
  }
}

export const ambientBridge = {
  available: () => !!getAmbient(),
  setScene: (id: string | number) => getAmbient()?.setScene(id),
  setTheme: (mode: "auto" | "light" | "dark") => getAmbient()?.setTheme(mode),
  setVolume: (value: number) => getAmbient()?.setVolume(value),
  mute: () => getAmbient()?.mute(),
  unmute: () => getAmbient()?.unmute(),
  scene: () => getAmbient()?.scene ?? null,
};

export default ambientBridge;