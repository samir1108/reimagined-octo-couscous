/**
 * cors.ts — origin-aware CORS headers.
 *
 * Reads ALLOWED_ORIGINS (comma separated) from the environment. When set, only
 * those origins are allowed (the request origin is echoed back only if it is in
 * the list; otherwise the first configured origin is returned). When unset the
 * legacy wildcard is kept so existing deployments do not break.
 */

export function allowedOrigins(): string[] {
  try {
    return (Deno.env.get("ALLOWED_ORIGINS") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function corsHeadersFor(request?: Request): Record<string, string> {
  const origins = allowedOrigins();
  const origin = request?.headers.get("Origin") ?? "";
  const allow =
    origins.length === 0
      ? "*"
      : origins.includes(origin)
        ? origin
        : origins[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
    Vary: "Origin",
  };
}

/** Static default (kept for existing imports). */
export const corsHeaders: Record<string, string> = corsHeadersFor();
