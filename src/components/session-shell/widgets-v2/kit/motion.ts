/**
 * Widget motion tokens. Durations and curves live here so every bespoke
 * widget moves with the same physics instead of hand-rolled timings.
 */

export const MOTION = {
  fast: 0.12,
  base: 0.24,
  slow: 0.4,
  breath: 6,
  spring: { type: "spring", stiffness: 260, damping: 28 },
  enter: [0.16, 1, 0.3, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
} as const;

/** Transition helper that collapses to a still frame when motion is reduced. */
export function motionTransition(reduceMotion: boolean, durationMs: number = MOTION.base * 1000, ease: readonly number[] = MOTION.enter) {
  if (reduceMotion) return { duration: 0 };
  return { duration: durationMs / 1000, ease };
}

/** Entrance preset shared by stage-level widgets. */
export function entrancePreset(reduceMotion: boolean) {
  if (reduceMotion) return {};
  return {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: MOTION.slow, ease: MOTION.enter },
  };
}
