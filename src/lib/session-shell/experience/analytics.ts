import { track } from "@/lib/observability";

/** Events fired by the cinematic session flow. */
export type CinematicAnalyticsEvent =
  | "orb_hold_started"
  | "orb_hold_cancelled"
  | "session_composed"
  | "session_another_requested"
  | "session_entered"
  | "step_completed"
  | "step_skipped"
  | "session_completed"
  | "session_left"
  | "session_resumed"
  | "widget_skipped"
  | "end_early";

export interface CinematicAnalyticsProps {
  frameworkId?: string;
  stepKind?: string;
  minutes?: number;
  composerVersion?: string;
}

/**
 * Property allow-list. Reflection text, mood notes and anything a user typed
 * must never enter analytics — only these categorical/numeric properties pass.
 */
export function sanitizeCinematicAnalyticsProps(
  input: Record<string, unknown> | undefined,
): CinematicAnalyticsProps {
  const safe: CinematicAnalyticsProps = {};
  if (!input) return safe;
  if (typeof input.frameworkId === "string") safe.frameworkId = input.frameworkId;
  if (typeof input.stepKind === "string") safe.stepKind = input.stepKind;
  if (typeof input.minutes === "number" && Number.isFinite(input.minutes)) safe.minutes = input.minutes;
  if (typeof input.composerVersion === "string") safe.composerVersion = input.composerVersion;
  return safe;
}

/** Best-effort analytics — never breaks the experience. */
export function trackCinematicEvent(
  event: CinematicAnalyticsEvent,
  props?: Record<string, unknown>,
): void {
  try {
    track(event, sanitizeCinematicAnalyticsProps(props) as Record<string, unknown>);
  } catch {
    /* analytics is optional */
  }
}
