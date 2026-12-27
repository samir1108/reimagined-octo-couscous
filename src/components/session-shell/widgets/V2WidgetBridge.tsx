/**
 * Bridges a v2 atomic widget into the v1 session engine.
 *
 * The v2 widget emits WidgetEvents; the v1 shell expects a single
 * completion payload. This component collects the event stream (so
 * summary-style widgets can read it), maps "complete" to the shell's
 * finish path, and routes "skip"/"exit" to the shell's skip flow.
 */

import { useCallback, useRef, useState } from "react";
import { getWidgetDef } from "@/lib/session-shell/widgets-v2/catalog";
import type { WidgetEvent } from "@/lib/session-shell/widgets-v2/types";
import { WidgetHost } from "@/components/session-shell/widgets-v2/WidgetHost";
import { recordWidgetOutcome } from "@/lib/session-shell/widgets-v2/adaptive";
import { recordMastery } from "@/lib/session-shell/widgets-v2/mastery";

export interface V2WidgetBridgeProps {
  /** Raw v2 widget id (the `config.v2Id` carried by the v1 bridge definition). */
  v2Id: string;
  onComplete: (data: Record<string, unknown>, summary: string) => void;
  onSkip: (reason?: string) => void;
}

function summarize(name: string, payload: Record<string, unknown> | undefined): string {
  const details = Object.entries(payload ?? {})
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .slice(0, 2)
    .map(([key, value]) => {
      const rendered = typeof value === "object" ? JSON.stringify(value) : String(value);
      return `${key} ${rendered.length > 48 ? `${rendered.slice(0, 48)}…` : rendered}`;
    });
  return details.length ? `${name} · ${details.join(", ")}` : name;
}

export function V2WidgetBridge({ v2Id, onComplete, onSkip }: V2WidgetBridgeProps) {
  const def = getWidgetDef(v2Id);
  const [events, setEvents] = useState<WidgetEvent[]>([]);
  const finishedRef = useRef(false);

  const handleEvent = useCallback(
    (event: WidgetEvent) => {
      setEvents((prev) => [...prev, event]);
      if (finishedRef.current) return;
      if (event.type === "complete") {
        finishedRef.current = true;
        const payload = (event.payload ?? {}) as Record<string, unknown>;
        recordWidgetOutcome({
          practiceId: `v2:${v2Id}`,
          at: new Date(event.at).toISOString(),
          completed: true,
          helped: null,
        });
        if (def) recordMastery(v2Id, def.family);
        onComplete({ widgetId: `v2:${v2Id}`, ...payload }, summarize(def?.name ?? v2Id, payload));
      } else if (event.type === "skip" || event.type === "exit") {
        finishedRef.current = true;
        onSkip(typeof event.payload?.reason === "string" ? event.payload.reason : undefined);
      }
    },
    [def?.name, onComplete, onSkip, v2Id],
  );

  if (!def) {
    return (
      <p className="rounded-2xl border border-dashed border-border/40 px-3 py-4 text-sm text-muted-foreground">
        Unknown practice &quot;{v2Id}&quot;.
      </p>
    );
  }

  return <WidgetHost def={def} embedded events={events} onEvent={handleEvent} />;
}
