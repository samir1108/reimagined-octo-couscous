/**
 * httpSink.ts — env-gated observability sink (ops hardening).
 *
 * Off by default: telemetry must be opted into per environment. When
 * VITE_OBSERVABILITY_URL is set, events are batched and POSTed to that endpoint.
 */
import type { ObservedEvent, ObservabilitySink } from "./index";

export interface HttpSinkOptions {
  endpoint: string;
  batchSize?: number;
  flushMs?: number;
  headers?: Record<string, string>;
  fetchImpl?: typeof fetch;
}

export interface HttpSink extends ObservabilitySink {
  flush(): Promise<void>;
  pending(): number;
}

export function createHttpSink(opts: HttpSinkOptions): HttpSink {
  const batchSize = Math.max(1, opts.batchSize ?? 20);
  const flushMs = Math.max(50, opts.flushMs ?? 5000);
  const fetchImpl = opts.fetchImpl ?? (typeof fetch !== "undefined" ? fetch : undefined);
  const batch: ObservedEvent[] = [];
  let timer: ReturnType<typeof setTimeout> | null = null;

  const flush = async (): Promise<void> => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    if (batch.length === 0 || !fetchImpl) return;
    const items = batch.splice(0, batch.length);
    try {
      await fetchImpl(opts.endpoint, {
        method: "POST",
        headers: { "content-type": "application/json", ...(opts.headers ?? {}) },
        body: JSON.stringify({ events: items }),
      });
    } catch {
      /* telemetry must never break the app */
    }
  };

  return {
    capture(event: ObservedEvent): void {
      batch.push(event);
      if (batch.length >= batchSize) {
        void flush();
      } else if (!timer) {
        timer = setTimeout(() => void flush(), flushMs);
      }
    },
    flush,
    pending: () => batch.length,
  };
}

/** Read the env endpoint without crashing outside Vite. */
export function observabilityEndpointFromEnv(): string | null {
  try {
    const env = (import.meta as unknown as { env?: Record<string, string> }).env;
    const url = env?.VITE_OBSERVABILITY_URL;
    return typeof url === "string" && url.trim() ? url.trim() : null;
  } catch {
    return null;
  }
}

/** Build the sink only when opted in. Null = keep the local ring buffer only. */
export function httpSinkFromEnv(): HttpSink | null {
  const endpoint = observabilityEndpointFromEnv();
  if (!endpoint) return null;
  return createHttpSink({ endpoint });
}
