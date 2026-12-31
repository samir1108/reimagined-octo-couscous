// ============================================================
// EDGE CALL — one client for service-to-service edge invocations.
// ============================================================
// Centralises URL building, auth headers, timeout and error handling so
// internal function calls stop hand-rolling fetch(). Returns null on network
// error/timeout (callers already treat downstream calls as best-effort).
//
// Usage:
//   const res = await callEdge("session-adapter", body, { authHeader: req.headers.get("Authorization") });
//   const res = await callEdge("user-state-snapshot", body, { serviceRole: true });

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;

export interface EdgeCallOptions {
  method?: string;
  /** Caller's Authorization header (user or service role). */
  authHeader?: string | null;
  /** Use the service-role key as Authorization. */
  serviceRole?: boolean;
  /** Attach the anon apikey header (for user-scoped calls). */
  withAnonKey?: boolean;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export async function callEdge(
  name: string,
  body: unknown,
  opts: EdgeCallOptions = {},
): Promise<Response | null> {
  const controller = new AbortController();
  const timeout = opts.timeoutMs ?? 20_000;
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(opts.headers ?? {}),
    };
    if (opts.authHeader) headers.Authorization = opts.authHeader;
    else if (opts.serviceRole) {
      headers.Authorization = `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`;
    }
    if (opts.withAnonKey) headers.apikey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

    return await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
      method: opts.method ?? "POST",
      headers,
      body: JSON.stringify(body ?? {}),
      signal: controller.signal,
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Fire-and-forget wrapper: never throws, resolves when the call settles. */
export function callEdgeBackground(name: string, body: unknown, opts: EdgeCallOptions = {}): void {
  void callEdge(name, body, opts).catch(() => undefined);
}
