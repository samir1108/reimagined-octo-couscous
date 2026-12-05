/**
 * Kit tokens — the one layout language.
 *
 * Everything a molecule wears comes from here: type steps, spacing, motion
 * durations, the sound palette and haptics vocabulary. Engines never invent
 * their own; if a value is not in the kit, it does not ship.
 */

export const TYPE = {
  display: "font-display text-[1.6rem] leading-tight tracking-tight text-foreground",
  title: "font-display text-xl leading-snug tracking-tight text-foreground",
  body: "text-[13px] sm:text-sm leading-relaxed text-foreground/90",
  cue: "font-sacred text-[1.02rem] italic leading-relaxed text-foreground/85",
  caption: "text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80",
  meta: "text-[11px] tabular-nums text-muted-foreground/70",
} as const;

export const SPACE = {
  xs: "gap-1.5",
  sm: "gap-2",
  md: "gap-3",
  lg: "gap-4",
  xl: "gap-6",
} as const;

export const RADIUS = {
  sm: "rounded-lg",
  md: "rounded-xl",
  lg: "rounded-2xl",
  xl: "rounded-3xl",
  full: "rounded-full",
} as const;

export const MOTION = {
  fast: 120,
  base: 240,
  slow: 400,
  veil: 400,
  breath: 6000,
} as const;

export const SOUND = ["bell", "bowl", "chime", "drone", "rain", "noise"] as const;
export type SoundToken = (typeof SOUND)[number];

export const HAPTICS = ["tick", "soft", "double", "roll", "seal"] as const;
export type HapticToken = (typeof HAPTICS)[number];

/** Structural copy rules. Enforced in tests, not just in review. */
export const COPY_RULES = {
  banned: /!|streak|level up|beat your|perfect score|failed/i,
  maxLabel: 80,
  maxPrompt: 400,
  maxSafety: 400,
} as const;

export function intensityDots(intensity: number): number {
  return Math.max(1, Math.min(5, Math.round(Number(intensity) || 1)));
}