import type { CinematicStepKind } from "./types";

export const BREATH_SAFETY_LINE =
  "Breathe normally. If anything feels uncomfortable, stop and return to your natural breath.";
export const MOVEMENT_SAFETY_LINE = "Move only as it feels safe. Stop whenever you need.";
export const STOP_SAFETY_LINE = "You can stop this step at any time.";

/**
 * The app has no automatic crisis detection for reflections; none is invented
 * here (no silent keyword filter). Regional crisis resources — including
 * Tele-MANAS 14416 (India) — already live in `@/lib/safety/crisisResources`
 * for the support surface.
 */
export const CRISIS_DETECTION_AVAILABLE = false;

/** Safety line shown under the instruction for breath and movement steps. */
export function safetyLineFor(kind: CinematicStepKind): string | null {
  if (kind === "breath") return BREATH_SAFETY_LINE;
  if (kind === "movement") return MOVEMENT_SAFETY_LINE;
  return null;
}
