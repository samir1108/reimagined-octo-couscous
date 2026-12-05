/**
 * Telemetry client — batches local events to the server sink.
 *
 * The widget never waits on the network. Events are buffered locally, flushed
 * on an idle beat, and only the events newer than the last successful flush are
 * sent, so the 500-event ring buffer can never cause double counting.
 */
import { supabase } from "@/lib/supabase";
import { getTelemetry, WIDGET_TELEMETRY_EVENT, type WidgetTelemetryEvent } from "./telemetry";

const FLUSHED_AT_KEY = "session-shell:telemetry-flushed-at";
const RETRY_BASE_MS = 5_000;
const RETRY_MAX_MS = 5 * 60_000;
let scheduled: number | null = null;
let attempts = 0;

/** Delay for the next flush attempt after `attempts` consecutive failures. */
export function retryDelay(attempts: number): number {
  if (attempts <= 0) return 0;
  return Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** (attempts - 1));
}

export async function flushTelemetry(): Promise<number> {
  const all = getTelemetry();
  if (!all.length) return 0;
  let lastFlushed = "";
  try {
    lastFlushed = localStorage.getItem(FLUSHED_AT_KEY) ?? "";
  } catch {
    /* ignore */
  }
  const unsent = all.filter((event) => !lastFlushed || event.at > lastFlushed);
  if (!unsent.length) return 0;

  const { error } = await supabase.functions.invoke("widget-telemetry", {
    body: {
      events: unsent.map((event) => ({
        widgetId: event.widgetId,
        engine: event.engine,
        variant: event.variant,
        kind: event.kind,
        at: event.at,
        activeMs: event.activeMs,
        pausedMs: event.pausedMs,
        durationSec: event.durationSec,
        qualityScore: event.qualityScore,
        specTitle: event.specTitle,
      })),
    },
  });
  if (error) return 0;

  try {
    localStorage.setItem(FLUSHED_AT_KEY, unsent[unsent.length - 1].at);
  } catch {
    /* ignore */
  }
  return unsent.length;
}

/** Debounced installer. Returns an unsubscribe for tests and unmounts. */
export function installTelemetrySink(): () => void {
  if (typeof window === "undefined") return () => undefined;
  const schedule = (delay: number) => {
    if (scheduled) window.clearTimeout(scheduled);
    scheduled = window.setTimeout(async () => {
      scheduled = null;
      const sent = await flushTelemetry();
      if (sent > 0) {
        attempts = 0;
        return;
      }
      // Nothing sent and events are still pending: back off, capped.
      if (pendingTelemetry() > 0) {
        attempts += 1;
        schedule(retryDelay(attempts));
      }
    }, delay);
  };
  const onEvent = () => schedule(2500);
  window.addEventListener(WIDGET_TELEMETRY_EVENT, onEvent);
  return () => {
    window.removeEventListener(WIDGET_TELEMETRY_EVENT, onEvent);
    if (scheduled) window.clearTimeout(scheduled);
  };
}

export interface RemoteRollupRow {
  widget_id: string;
  engine: string;
  variant: "a" | "b";
  started: number;
  completed: number;
  skipped: number;
  abandoned: number;
  completion_rate: number;
  median_active_ms: number | null;
}

/** Aggregated readout across readers. Returns null on failure, never throws. */
export async function fetchTelemetrySummary(): Promise<RemoteRollupRow[] | null> {
  const { data, error } = await supabase.functions.invoke("widget-telemetry", {
    body: { action: "summary" },
  });
  if (error) return null;
  const rows = (data as { rows?: RemoteRollupRow[] } | null)?.rows;
  return Array.isArray(rows) ? rows : null;
}

export interface LiftRow {
  widgetId: string;
  engine: string;
  aRate: number;
  bRate: number;
  /** Absolute percentage-point lift of b over a. */
  liftPts: number;
  startedA: number;
  startedB: number;
}

/** Compare the two variants per widget. Pure, so the panel stays testable. */
export function experimentLift(rows: RemoteRollupRow[]): LiftRow[] {
  const grouped = new Map<string, { engine: string; a?: RemoteRollupRow; b?: RemoteRollupRow }>();
  for (const row of rows) {
    const entry = grouped.get(row.widget_id) ?? { engine: row.engine };
    if (row.variant === "b") entry.b = row;
    else entry.a = row;
    grouped.set(row.widget_id, entry);
  }
  return [...grouped.entries()]
    .filter(([, entry]) => entry.a && entry.b)
    .map(([widgetId, entry]) => ({
      widgetId,
      engine: entry.engine,
      aRate: entry.a!.completion_rate,
      bRate: entry.b!.completion_rate,
      liftPts: Math.round((entry.b!.completion_rate - entry.a!.completion_rate) * 1000) / 10,
      startedA: entry.a!.started,
      startedB: entry.b!.started,
    }))
    .sort((a, b) => Math.abs(b.liftPts) - Math.abs(a.liftPts));
}

export function pendingTelemetry(events: WidgetTelemetryEvent[] = getTelemetry()): number {
  try {
    const lastFlushed = localStorage.getItem(FLUSHED_AT_KEY) ?? "";
    return events.filter((event) => !lastFlushed || event.at > lastFlushed).length;
  } catch {
    return events.length;
  }
}