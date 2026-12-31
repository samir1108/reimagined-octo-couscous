import { track } from "@/lib/observability";

export type PracticeTelemetryEvent = "selected" | "started" | "completed" | "abandoned";

export interface PracticeTelemetryProps {
  practiceId?: string;
  domainId?: string;
  level?: string;
  mode?: string;
  minutes?: number;
  reason?: string;
  selfReport?: number;
  confidence?: number;
  durationSec?: number;
  unlockedLevel?: string | null;
  completionPercent?: number;
}

export function trackPracticeEvent(
  event: PracticeTelemetryEvent,
  props: PracticeTelemetryProps = {},
): void {
  const payload: Record<string, unknown> = { surface: "practice_universe" };
  const add = (key: string, value: unknown) => {
    if (value !== undefined && value !== null) payload[key] = value;
  };

  add("practice_id", props.practiceId);
  add("domain_id", props.domainId);
  add("level", props.level);
  add("mode", props.mode);
  add("minutes", props.minutes);
  add("reason", props.reason);
  add("self_report", props.selfReport);
  add("confidence", props.confidence);
  add("duration_sec", props.durationSec);
  add("unlocked_level", props.unlockedLevel);
  add("completion_percent", props.completionPercent);

  try {
    if (event === "selected") {
      track("practice_selected", payload);
    } else if (event === "started") {
      track("session_started", payload);
    } else if (event === "completed") {
      track("practice_completed", payload);
      track("session_completed", payload);
    } else {
      track("session_abandoned", payload);
    }
  } catch {
    // Telemetry must never break a practice session.
  }
}
