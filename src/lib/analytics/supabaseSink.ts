/**
 * supabaseSink.ts — observability events → analytics_events (first-party).
 *
 * The observability module already captures product events, errors and
 * console relays into a local ring buffer with a pluggable sink; nothing was
 * plugged in, so nothing ever left the device. This sink batches events to
 * the `analytics_events` table (see 20261213000000_product_analytics.sql).
 *
 * Privacy contract, enforced here on top of observability's own scrubbing:
 *   - product events persist as-is (names + categorical props only);
 *   - console relays persist name+level ONLY — their free text can contain
 *     anything, including user content echoed into a log line;
 *   - real errors keep a truncated message for clustering, never the stack
 *     (stacks belong to Sentry, and only when a DSN is configured);
 *   - events captured before sign-in are dropped at flush, not backfilled.
 *
 * Best-effort by design: a broken sink must never break the app — observability
 * already swallows sink exceptions, and flush failures requeue once, capped.
 */

import { supabase } from "@/lib/supabase";
import type { ObservabilitySink, ObservedEvent } from "@/lib/observability";

const FLUSH_DELAY_MS = 5_000;
const MAX_BATCH = 100;
const MAX_QUEUE = 500;

interface PendingRow {
  user_id: string;
  event: string;
  properties: Record<string, unknown>;
}

let queue: ObservedEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let installed = false;

function rowFor(event: ObservedEvent, userId: string): PendingRow {
  const properties: Record<string, unknown> = {
    level: event.level,
    type: event.type,
    ...(event.url ? { url: event.url } : {}),
    ...(event.props ?? {}),
  };
  // Errors keep a short message for clustering. Console relays never do —
  // their text is whatever any library chose to log.
  if (event.type === "error" && event.message) {
    properties.message = event.message.slice(0, 200);
  }
  return {
    user_id: userId,
    event: event.type === "error" ? `error:${event.name}` : event.name,
    properties,
  };
}

/** Flush now. Exported for tests and lifecycle hooks. Never throws. */
export async function flushAnalyticsSink(): Promise<void> {
  if (timer !== null) {
    clearTimeout(timer);
    timer = null;
  }
  if (queue.length === 0) return;
  const batch = queue.splice(0, MAX_BATCH);
  try {
    const { data } = await supabase.auth.getUser();
    const userId = data.user?.id;
    if (!userId) return; // pre-auth events are dropped, not held hostage
    const rows = batch.map((event) => rowFor(event, userId));
    const { error } = await supabase.from("analytics_events").insert(rows);
    if (error) throw error;
  } catch {
    queue = [...batch, ...queue].slice(-MAX_QUEUE);
    schedule();
  }
}

function schedule(): void {
  if (timer !== null) return;
  timer = setTimeout(() => {
    void flushAnalyticsSink();
  }, FLUSH_DELAY_MS);
}

/** The sink itself: queue everything, flush on a beat and on tab-hide. */
export const supabaseAnalyticsSink: ObservabilitySink = {
  capture(event) {
    // Console warnings are volume without signal; errors keep their name.
    if (event.type === "message" && event.level === "warn") return;
    queue.push(event);
    if (queue.length > MAX_QUEUE) queue = queue.slice(-MAX_QUEUE);
    schedule();
  },
};

/** Install lifecycle flushing once (tab hidden / page closing). */
export function installSupabaseAnalyticsSink(): void {
  if (installed || typeof document === "undefined") return;
  installed = true;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void flushAnalyticsSink();
  });
  window.addEventListener("pagehide", () => {
    void flushAnalyticsSink();
  });
}
