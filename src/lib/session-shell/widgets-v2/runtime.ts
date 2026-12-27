/**
 * v2 session runtime.
 *
 * One widget = one gesture. The session consumes the event stream instead of
 * reading widget internals: each completion is reduced into a ledger, aftercare
 * is inferred from catalog edges, and the summary is a deterministic function
 * of the stream — never a guess.
 */

import type { WidgetDef, WidgetEvent, WidgetEventType, WidgetSlot } from "./types";
import { getWidgetDef } from "./catalog";

export interface SessionLedger {
  steps: string[];
  skipped: string[];
  paused: number;
  completed: number;
  insights: Array<{ widgetId: string; text: string }>;
  startedAt: number | null;
  endedAt: number | null;
  durationSeconds: number;
}

export interface AftercareCheck {
  widgetId: string;
  name: string;
  reason: string;
}

export const EMPTY_LEDGER: SessionLedger = {
  steps: [],
  skipped: [],
  paused: 0,
  completed: 0,
  insights: [],
  startedAt: null,
  endedAt: null,
  durationSeconds: 0,
};

function payloadText(payload: Record<string, unknown> | undefined): string | null {
  if (!payload) return null;
  const candidates = ["text", "insight", "note", "intention", "line", "message", "craving", "reflection"];
  for (const key of candidates) {
    const value = payload[key];
    if (typeof value === "string" && value.trim()) return value.trim().slice(0, 200);
  }
  if (typeof payload.insight === "string" && payload.insight.trim()) return payload.insight.trim().slice(0, 200);
  return null;
}

/** Fold the event stream into a plain ledger. Pure. */
export function reduceEvents(events: WidgetEvent[]): SessionLedger {
  const ledger: SessionLedger = { ...EMPTY_LEDGER, steps: [], skipped: [], insights: [] };
  for (const event of events) {
    if (ledger.startedAt === null) ledger.startedAt = event.at;
    if (event.type === "start" && !ledger.steps.includes(event.widgetId)) ledger.steps.push(event.widgetId);
    if (event.type === "complete") {
      ledger.completed += 1;
      ledger.endedAt = event.at;
      const text = payloadText(event.payload);
      if (text) ledger.insights.push({ widgetId: event.widgetId, text });
    }
    if (event.type === "skip") ledger.skipped.push(event.widgetId);
    if (event.type === "pause") ledger.paused += 1;
    if (event.type === "exit") ledger.endedAt = event.at;
  }
  if (ledger.endedAt !== null && ledger.startedAt !== null) {
    ledger.durationSeconds = Math.round((ledger.endedAt - ledger.startedAt) / 1000);
  }
  return ledger;
}

/**
 * Aftercare: the catalog edges this widget declares as things that must follow
 * so the work does not leak. Returns the ones not yet completed.
 */
export function pendingAftercare(def: WidgetDef, completedIds: Set<string>): AftercareCheck[] {
  if (!def.aftercare?.length) return [];
  return def.aftercare
    .map((id) => getWidgetDef(id))
    .filter((aftercare): aftercare is WidgetDef => Boolean(aftercare) && !completedIds.has(aftercare.id))
    .map((aftercare) => ({
      widgetId: aftercare.id,
      name: aftercare.name,
      reason: `${def.name} asks that "${aftercare.name}" follow, so the worked-through material does not leak.`,
    }));
}

export interface SessionSummaryPayload {
  steps: number;
  minutes: number;
  insights: number;
  skipped: number;
  paused: number;
  durationSeconds: number;
  completedIds: string[];
  insightLines: string[];
}

/** Deterministic summary from the stream. Pure. */
export function sessionSummary(events: WidgetEvent[]): SessionSummaryPayload {
  const ledger = reduceEvents(events);
  return {
    steps: ledger.steps.length,
    minutes: Math.max(1, Math.round(ledger.durationSeconds / 60)),
    insights: ledger.insights.length,
    skipped: ledger.skipped.length,
    paused: ledger.paused,
    durationSeconds: ledger.durationSeconds,
    completedIds: [...new Set(ledger.steps)],
    insightLines: ledger.insights.map((insight) => insight.text),
  };
}

/** The four most useful completion signals a shell can act on. */
export function aftercareGuardrails(events: WidgetEvent[]): AftercareCheck[] {
  const ledger = reduceEvents(events);
  const completed = new Set(ledger.steps.filter((id) => events.some((e) => e.widgetId === id && e.type === "complete")));
  const checks: AftercareCheck[] = [];
  for (const id of completed) {
    const def = getWidgetDef(id);
    if (!def) continue;
    for (const next of pendingAftercare(def, completed)) {
      if (!checks.some((existing) => existing.widgetId === next.widgetId)) checks.push(next);
    }
  }
  return checks;
}

export function slotsFor(family: string): WidgetSlot[] {
  void family;
  return ["arrive", "attune", "work", "release", "integrate", "seal"];
}

export type { WidgetEventType };

/** ── Telemetry sink ─────────────────────────────────────────────────────────────
 * In-memory ring buffer. The shell can flush it to the analytics sink later;
 * nothing here waits on the network. */
const RING_LIMIT = 500;
const ring: WidgetEvent[] = [];

type TelemetryListener = (event: WidgetEvent) => void;
const listeners = new Set<TelemetryListener>();

export function recordWidgetEvent(event: WidgetEvent): void {
  ring.push(event);
  if (ring.length > RING_LIMIT) ring.shift();
  for (const listener of listeners) {
    try {
      listener(event);
    } catch {
      // A broken sink must never break a sitting.
    }
  }
}

export function telemetrySnapshot(): WidgetEvent[] {
  return [...ring];
}

export function telemetryByWidget(events?: WidgetEvent[], widgetId?: string): WidgetEvent[] {
  const source = events ?? ring;
  return widgetId ? source.filter((event) => event.widgetId === widgetId) : source;
}

export function resetTelemetry(): void {
  ring.length = 0;
}

/** Listen to the live event stream (e.g. a network sink). Returns an unsubscribe fn. */
export function subscribeTelemetry(listener: TelemetryListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Take everything buffered so far and empty the ring — ready to be sent in one batch. */
export function drainTelemetry(): WidgetEvent[] {
  const events = [...ring];
  ring.length = 0;
  return events;
}
