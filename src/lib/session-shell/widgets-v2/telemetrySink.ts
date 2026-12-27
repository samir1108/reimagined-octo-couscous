/**
 * Optional batch sink for widget telemetry.
 *
 * When the app is deployed with VITE_WIDGET_EVENTS_ENDPOINT set, the ring
 * buffer is flushed on a timer and on page hide. When it is not set, the sink
 * is silent and costs nothing.
 */

import { drainTelemetry } from "./runtime";

const ENDPOINT = typeof import.meta !== "undefined" && import.meta.env
  ? (import.meta.env as { VITE_WIDGET_EVENTS_ENDPOINT?: string }).VITE_WIDGET_EVENTS_ENDPOINT
  : undefined;

const QUEUE_KEY = "widgetv2:telemetry:queue";

let initialized = false;
let interval: number | null = null;

function readQueue(): unknown[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: unknown[]): void {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue.slice(-2000)));
  } catch {
    // Quota exceeded — drop oldest by slicing harder.
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue.slice(-500)));
    } catch {
      // Give up silently.
    }
  }
}

async function sendBatch(batch: unknown[]): Promise<boolean> {
  if (!ENDPOINT || batch.length === 0) return true;
  try {
    const payload = JSON.stringify({ events: batch, sentAt: Date.now() });
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function" && !navigator.onLine) {
      // Offline — keep queued.
      return false;
    }
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function flushWidgetTelemetry(): Promise<void> {
  if (!ENDPOINT) return;
  const queued = readQueue();
  const fresh = drainTelemetry();
  const batch = [...queued, ...fresh];
  if (batch.length === 0) return;
  const ok = await sendBatch(batch);
  if (ok) {
    writeQueue([]);
  } else {
    writeQueue(batch);
  }
}

export function initTelemetrySink(intervalMs = 10000): () => void {
  if (initialized) return () => undefined;
  initialized = true;
  interval = window.setInterval(() => void flushWidgetTelemetry(), intervalMs);
  window.addEventListener("pagehide", () => void flushWidgetTelemetry());
  window.addEventListener("beforeunload", () => void flushWidgetTelemetry());
  window.addEventListener("online", () => void flushWidgetTelemetry());
  return () => {
    if (interval !== null) window.clearInterval(interval);
    window.removeEventListener("pagehide", () => void flushWidgetTelemetry());
    window.removeEventListener("beforeunload", () => void flushWidgetTelemetry());
    window.removeEventListener("online", () => void flushWidgetTelemetry());
    interval = null;
    initialized = false;
  };
}
