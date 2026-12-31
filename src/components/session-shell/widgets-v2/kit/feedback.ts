/**
 * Bespoke kit feedback bindings. Re-exports the existing best-effort haptic
 * and tone helpers so bespoke widgets have one import path.
 */

export {
  feedbackComplete,
  feedbackSelect,
  haptic,
  playTones,
} from "@/lib/session-shell/widgets-v2/feedback";

import { haptic } from "@/lib/session-shell/widgets-v2/feedback";

/** Soft tick for step changes. */
export function hapticStep(): void {
  haptic(8);
}

/** Double cue for sealing a widget. */
export function hapticSeal(): void {
  haptic([12, 40, 18]);
}

/** Gentle pulse for breath phase changes. */
export function hapticPhase(): void {
  haptic(6);
}
