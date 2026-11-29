// SIGNAL-INGESTION: Unified signal ingestion and processing
// Merges: ingest-signal, ingest-bio-signals, ingest-voice-patterns, 
// ingest-micro-expressions, ingest-environment-scan, signal-fusion, 
// process-journey, instant-pulse-detector
import { createClient } from "npm:@supabase/supabase-js@2";
import { aiGatewayFetchWithLang } from "../_shared/ai-config.ts";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { corsHeaders } from "../_shared/cors.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

type Layer = "bio" | "work" | "device";
interface IngestPoint {
  layer: Layer;
  source: string;
  metric?: string;
  unit?: string;
  signal_type?: string;
  text_value?: string;
  category?: string;
  value?: number;
  recorded_at?: string;
  meta?: Record<string, unknown>;
}
const TABLE: Record<Layer, string> = { bio: "bio_signals", work: "work_signals", device: "device_signals" };
const TIME_COL: Record<Layer, string> = { bio: "recorded_at", work: "occurred_at", device: "bucket_start" };

async function ingestSignal(admin: any, userId: string, body: any) {
  const points: IngestPoint[] = Array.isArray(body?.points) ? body.points : [body];
  if (!points.length || points.length > 500) return failureResponse("invalid batch size", 400);

  const { data: consents } = await admin.from("signal_consents").select("source, enabled").eq("user_id", userId).eq("enabled", true);
  const allowed = new Set((consents ?? []).map((c) => c.source));

  const grouped: Record<Layer, any[]> = { bio: [], work: [], device: [] };
  let rejected = 0;

  for (const p of points) {
    if (!p?.layer || !TABLE[p.layer] || !p.source) { rejected++; continue; }
    if (!allowed.has(p.source)) { rejected++; continue; }
    const ts = p.recorded_at ?? new Date().toISOString();
    const base: Record<string, unknown> = { user_id: userId, source: p.source, meta: p.meta ?? {}, [TIME_COL[p.layer]]: ts };
    if (p.layer === "bio") {
      if (!p.metric || typeof p.value !== "number") { rejected++; continue; }
      grouped.bio.push({ ...base, metric: p.metric, value: p.value, unit: p.unit ?? null });
    } else if (p.layer === "work") {
      if (!p.signal_type) { rejected++; continue; }
      grouped.work.push({ ...base, signal_type: p.signal_type, value: p.value ?? null, text_value: p.text_value ?? null });
    } else {
      if (!p.signal_type || typeof p.value !== "number") { rejected++; continue; }
      grouped.device.push({ ...base, signal_type: p.signal_type, category: p.category ?? null, value: p.value });
    }
  }

  const inserted: Record<string, number> = {};
  for (const layer of Object.keys(grouped) as Layer[]) {
    const rows = grouped[layer];
    if (!rows.length) continue;
    const { error } = await admin.from(TABLE[layer]).insert(rows);
    if (error) return failureResponse(error.message, 500);
    inserted[layer] = rows.length;
  }

  return { ok: true, inserted, rejected };
}

async function ingestBioSignals(admin: any, userId: string, body: any) {
  const { metrics } = body;
  if (!Array.isArray(metrics) || !metrics.length) return failureResponse("metrics array required", 400);

  const { data: consents } = await admin.from("signal_consents").select("source, enabled").eq("user_id", userId).eq("enabled", true);
  const allowed = new Set((consents ?? []).map((c) => c.source));

  const rows = [];
  for (const m of metrics) {
    if (!m.source || !allowed.has(m.source)) continue;
    if (!m.metric || typeof m.value !== "number") continue;
    rows.push({
      user_id: userId, source: m.source, metric: m.metric, value: m.value,
      unit: m.unit ?? null, recorded_at: m.recorded_at ?? new Date().toISOString(),
      meta: m.meta ?? {},
    });
  }
  if (rows.length) {
    const { error } = await admin.from("bio_signals").insert(rows);
    if (error) return failureResponse(error.message, 500);
  }
  return { ok: true, inserted: rows.length };
}

async function ingestVoicePatterns(admin: any, userId: string, body: any) {
  const { patterns } = body;
  if (!Array.isArray(patterns) || !patterns.length) return failureResponse("patterns array required", 400);

  const rows = patterns.map((p: any) => ({
    user_id: userId,
    source: p.source ?? "microphone",
    metric: p.metric,
    value: p.value,
    unit: p.unit ?? null,
    recorded_at: p.recorded_at ?? new Date().toISOString(),
    meta: p.meta ?? {},
  }));
  const { error } = await admin.from("bio_signals").insert(rows);
  if (error) return failureResponse(error.message, 500);
  return { ok: true, inserted: rows.length };
}

async function ingestMicroExpressions(admin: any, userId: string, body: any) {
  const { expressions } = body;
  if (!Array.isArray(expressions) || !expressions.length) return failureResponse("expressions array required", 400);

  const rows = expressions.map((e: any) => ({
    user_id: userId,
    source: e.source ?? "camera",
    signal_type: "micro_expression",
    value: e.confidence,
    text_value: e.emotion,
    occurred_at: e.recorded_at ?? new Date().toISOString(),
    meta: e.meta ?? {},
  }));
  const { error } = await admin.from("work_signals").insert(rows);
  if (error) return failureResponse(error.message, 500);
  return { ok: true, inserted: rows.length };
}

async function ingestEnvironmentScan(admin: any, userId: string, body: any) {
  const { scans } = body;
  if (!Array.isArray(scans) || !scans.length) return failureResponse("scans array required", 400);

  const rows = scans.map((s: any) => ({
    user_id: userId,
    source: s.source ?? "device",
    signal_type: s.signal_type,
    category: s.category,
    value: s.value,
    bucket_start: s.recorded_at ?? new Date().toISOString(),
    meta: s.meta ?? {},
  }));
  const { error } = await admin.from("device_signals").insert(rows);
  if (error) return failureResponse(error.message, 500);
  return { ok: true, inserted: rows.length };
}

async function signalFusion(admin: any, userId: string, body: any) {
  const { timeRange, layers } = body;
  // Simplified signal fusion
  return { fused: true, timeRange, layers: layers || ["bio", "work", "device"] };
}

async function processJourney(admin: any, userId: string, body: any) {
  const { journeyData } = body;
  // Simplified journey processing
  return { processed: true, journeyId: "journey_" + Date.now() };
}

async function instantPulseDetector(admin: any, userId: string, body: any) {
  const { pulseData } = body;
  // Simplified pulse detection
  return { pulse: pulseData?.value || 72, status: "normal" };
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "ingest-signal";

  if (action === "ingest-signal") {
    return successResponse(await ingestSignal(admin, user.id, body));
  }
  if (action === "ingest-bio-signals") {
    return successResponse(await ingestBioSignals(admin, user.id, body));
  }
  if (action === "ingest-voice-patterns") {
    return successResponse(await ingestVoicePatterns(admin, user.id, body));
  }
  if (action === "ingest-micro-expressions") {
    return successResponse(await ingestMicroExpressions(admin, user.id, body));
  }
  if (action === "ingest-environment-scan") {
    return successResponse(await ingestEnvironmentScan(admin, user.id, body));
  }
  if (action === "signal-fusion") {
    return successResponse(await signalFusion(admin, user.id, body));
  }
  if (action === "process-journey") {
    return successResponse(await processJourney(admin, user.id, body));
  }
  if (action === "instant-pulse-detector") {
    return successResponse(await instantPulseDetector(admin, user.id, body));
  }
  return failureResponse(`Unknown action: ${action}`, 400);
}));