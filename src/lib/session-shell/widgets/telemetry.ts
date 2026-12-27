/**
 * Widget telemetry — one event schema for every engine.
 *
 * Events are local-first and carry no copy: ids, engine, variant, timings and a
 * quality score. Buffered in memory + localStorage, emitted as a window event
 * so observability can forward them without the widget knowing.
 */

export type WidgetTelemetryKind = "started" | "completed" | "skipped" | "abandoned" | "errored";

export interface WidgetTelemetryEvent {
  widgetId: string;
  engine: string;
  molecule?: string;
  variant?: string;
  kind: WidgetTelemetryKind;
  at: string;
  activeMs?: number;
  pausedMs?: number;
  durationSec?: number;
  qualityScore?: number;
  skipReason?: string;
  specTitle?: string;
}

export const WIDGET_TELEMETRY_KEY = "session-shell:telemetry";
export const WIDGET_TELEMETRY_EVENT = "conscious-widget:telemetry";
const MAX_EVENTS = 500;

let buffer: WidgetTelemetryEvent[] = [];

function load(): WidgetTelemetryEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WIDGET_TELEMETRY_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as WidgetTelemetryEvent[]).filter((e) => typeof e?.widgetId === "string") : [];
  } catch {
    return [];
  }
}

function persist(events: WidgetTelemetryEvent[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(WIDGET_TELEMETRY_KEY, JSON.stringify(events.slice(-MAX_EVENTS)));
  } catch {
    /* ignore quota */
  }
}

/** Append an event. Returns the stored event for callers that want it. */
export function trackWidget(input: Omit<WidgetTelemetryEvent, "at"> & { at?: string }): WidgetTelemetryEvent {
  if (!buffer.length) buffer = load();
  const event: WidgetTelemetryEvent = { ...input, at: input.at ?? new Date().toISOString() };
  buffer = [...buffer, event].slice(-MAX_EVENTS);
  persist(buffer);
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new CustomEvent(WIDGET_TELEMETRY_EVENT, { detail: event }));
    } catch {
      /* ignore */
    }
  }
  return event;
}

export function getTelemetry(): WidgetTelemetryEvent[] {
  if (!buffer.length) buffer = load();
  return [...buffer];
}

export function clearTelemetry(): void {
  buffer = [];
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(WIDGET_TELEMETRY_KEY);
    } catch {
      /* ignore */
    }
  }
}

export interface WidgetTelemetryRow {
  widgetId: string;
  engine: string;
  started: number;
  completed: number;
  skipped: number;
  abandoned: number;
  variantA: number;
  variantB: number;
  completionRate: number;
  medianActiveMs: number;
}

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

/** Per-widget rollup for the tuning panel. No scores of people, only practices. */
export function summarizeTelemetry(events: WidgetTelemetryEvent[] = getTelemetry()): WidgetTelemetryRow[] {
  const rows = new Map<string, WidgetTelemetryRow & { activeMs: number[] }>();

  for (const event of events) {
    if (!rows.has(event.widgetId)) {
      rows.set(event.widgetId, {
        widgetId: event.widgetId,
        engine: event.engine,
        started: 0,
        completed: 0,
        skipped: 0,
        abandoned: 0,
        variantA: 0,
        variantB: 0,
        completionRate: 0,
        medianActiveMs: 0,
        activeMs: [],
      });
    }
    const row = rows.get(event.widgetId)!;
    if (event.kind === "started") row.started += 1;
    if (event.kind === "completed") row.completed += 1;
    if (event.kind === "skipped") row.skipped += 1;
    if (event.kind === "abandoned") row.abandoned += 1;
    if (event.variant === "a") row.variantA += 1;
    if (event.variant === "b") row.variantB += 1;
    if (typeof event.activeMs === "number") row.activeMs.push(event.activeMs);
  }

  return [...rows.values()]
    .map(({ activeMs, ...row }) => ({
      ...row,
      completionRate: row.started > 0 ? row.completed / row.started : 0,
      medianActiveMs: median(activeMs),
    }))
    .sort((a, b) => b.started - a.started);
}