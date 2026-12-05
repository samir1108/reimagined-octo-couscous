// WIDGET-TELEMETRY: server sink + aggregated readout for the widget kit.
//
// POST { events: WidgetTelemetryEvent[] } → inserts the reader's own events.
// POST { action: "summary" } → aggregated rollup (per widget + variant).
// No copy, no PII beyond the authenticated user id.

import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...cors },
  });
}

const KINDS = new Set(["started", "completed", "skipped", "abandoned", "errored"]);

function clamp(value: unknown, min: number, max: number): number | null {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function clean(input: unknown) {
  const e = input as Record<string, unknown>;
  if (!e || typeof e !== "object") return null;
  const widgetId = typeof e.widgetId === "string" ? e.widgetId.trim().slice(0, 80) : "";
  const engine = typeof e.engine === "string" ? e.engine.trim().slice(0, 40) : "";
  const kind = typeof e.kind === "string" ? e.kind : "";
  if (!widgetId || !engine || !KINDS.has(kind)) return null;
  return {
    widget_id: widgetId,
    engine,
    variant: e.variant === "b" ? "b" : e.variant === "a" ? "a" : null,
    kind,
    at: typeof e.at === "string" ? e.at : new Date().toISOString(),
    active_ms: clamp(e.activeMs, 0, 86_400_000),
    paused_ms: clamp(e.pausedMs, 0, 86_400_000),
    duration_sec: clamp(e.durationSec, 0, 1800),
    quality_score: clamp(e.qualityScore, 0, 100),
    spec_title: typeof e.specTitle === "string" ? e.specTitle.slice(0, 120) : null,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const auth = req.headers.get("Authorization") ?? "";
  const user = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data } = await user.auth.getUser();
  if (!data.user) return json({ error: "unauthorized" }, 401);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "bad_json" }, 400);
  }

  const admin = createClient(url, service);

  if (body.action === "summary") {
    // Reader-scoped: use the caller's own client so RLS decides which events
    // this reader may aggregate. Never the service role here.
    const { data: rows, error } = await user
      .from("widget_telemetry_rollup")
      .select("widget_id,engine,variant,started,completed,skipped,abandoned,completion_rate,median_active_ms")
      .order("started", { ascending: false })
      .limit(500);
    if (error) return json({ error: "summary_failed", detail: error.message }, 500);
    return json({ rows: rows ?? [] });
  }

  const events = Array.isArray(body.events) ? body.events.slice(0, 50) : [];
  const rows = events.map(clean).filter(Boolean) as Record<string, unknown>[];
  if (!rows.length) return json({ accepted: 0 });

  const { error } = await admin
    .from("widget_telemetry")
    .insert(rows.map((row) => ({ ...row, user_id: data.user!.id })));
  if (error) return json({ error: "insert_failed", detail: error.message }, 500);
  return json({ accepted: rows.length });
});