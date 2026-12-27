import { describe, expect, it, beforeEach } from "vitest";
import {
  drainTelemetry,
  recordWidgetEvent,
  resetTelemetry,
  subscribeTelemetry,
  telemetrySnapshot,
} from "@/lib/session-shell/widgets-v2/runtime";
import type { WidgetEvent } from "@/lib/session-shell/widgets-v2/types";

function ev(widgetId: string, type: WidgetEvent["type"], at: number): WidgetEvent {
  return { widgetId, type, at };
}

describe("widgets v2 telemetry bus", () => {
  beforeEach(() => {
    resetTelemetry();
  });

  it("notifies live subscribers", () => {
    const seen: WidgetEvent[] = [];
    const unsubscribe = subscribeTelemetry((event) => seen.push(event));
    recordWidgetEvent(ev("breath_orb", "start", 1));
    recordWidgetEvent(ev("breath_orb", "complete", 2));
    unsubscribe();
    recordWidgetEvent(ev("breath_orb", "skip", 3));
    expect(seen).toHaveLength(2);
    expect(seen.map((event) => event.type)).toEqual(["start", "complete"]);
  });

  it("drains the buffer for a batch send and empties it", () => {
    recordWidgetEvent(ev("mood_wheel", "start", 1));
    recordWidgetEvent(ev("mood_wheel", "complete", 2));
    const drained = drainTelemetry();
    expect(drained).toHaveLength(2);
    expect(telemetrySnapshot()).toHaveLength(0);
  });

  it("ignores a broken subscriber without dropping the event", () => {
    const unsubscribe = subscribeTelemetry(() => {
      throw new Error("sink is down");
    });
    expect(() => recordWidgetEvent(ev("free_write", "start", 1))).not.toThrow();
    unsubscribe();
    expect(telemetrySnapshot()).toHaveLength(1);
  });
});
