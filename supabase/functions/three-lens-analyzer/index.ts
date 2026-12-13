// ============================================================
// three-lens-analyzer — head / heart / gut reading of a text
// ------------------------------------------------------------
// The client (lazyAnalysis.ensureAnalysisFor) awaits this function and then
// re-reads consciousness_signals for the History surfaces. It never existed
// in source, so journal/guide analysis has been empty since the split.
//
// Output contract (readers: JournalHistory, GuideHistory, AgendaDissection):
//   consciousness_signals row: source_type, source_id, head_signals,
//   heart_signals, gut_signals, loops_detected, dimension_updates,
//   chitta_vritti, witness_signals, confidence.
//
// POST { text, sourceType, sourceId } → { ok, signalId } (idempotent per
// source_id: a second call returns the existing row).
// ============================================================
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { aiGatewayFetch } from "../_shared/ai-config.ts";
import { LOOP_NAMES } from "../_shared/loopMap.ts";

function safeJSON(s: string | null | undefined): Record<string, unknown> | null {
  if (!s) return null;
  try {
    return JSON.parse(s) as Record<string, unknown>;
  } catch {
    const m = s.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        return JSON.parse(m[0]) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const text = typeof body.text === "string" ? body.text : "";
  const sourceType = typeof body.sourceType === "string" ? body.sourceType : "journal";
  const sourceId = typeof body.sourceId === "string" ? body.sourceId : null;
  if (text.trim().length < 20) return failureResponse("text too short to analyze", 400);
  if (!sourceId) return failureResponse("sourceId required", 400);

  // Idempotent: the client short-circuits on existing rows, but a retried or
  // double-fired call must not duplicate the analysis.
  const { data: existing } = await admin
    .from("consciousness_signals")
    .select("id")
    .eq("source_id", sourceId)
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (existing?.id) return successResponse({ signalId: existing.id, existing: true });

  const loopIds = Object.keys(LOOP_NAMES).slice(0, 60).join(", ");
  const sys = [
    "You read one piece of a person's writing through three lenses and return structured signals. JSON only.",
    "Return exactly:",
    "{\"head_signals\":{\"dominant_thought\":\"...\",\"clarity\":0.0,\"rumination\":0.0},\"heart_signals\":{\"dominant_feeling\":\"...\",\"openness\":0.0,\"grief\":0.0},\"gut_signals\":{\"body_sense\":\"...\",\"tension\":0.0,\"energy\":0.0},\"loops_detected\":[\"LOOP_ID\"],\"dimension_updates\":{\"thought\":0.0,\"emotion\":0.0,\"body\":0.0,\"spirit\":0.0},\"chitta_vritti\":\"one of: restless, dull, scattered, focused, still\",\"witness_signals\":{\"stance\":\"...\",\"noticing\":0.0}}",
    "Rules:",
    `- loops_detected may only contain these ids (empty array if none clearly fit): ${loopIds}`,
    "- Numeric fields are 0-1 magnitudes of what the text shows, not scores of the person.",
    "- dimension_updates: small deltas the text evidences (-1..1), omit dimensions with no evidence.",
    "- Describe the writing, never diagnose the writer.",
  ].join("\n");

  const r = await aiGatewayFetch(
    {
      model: "tier:main",
      messages: [
        { role: "system", content: sys },
        { role: "user", content: text.slice(0, 8000) },
      ],
      response_format: { type: "json_object" },
    },
    {},
    { admin, userId: user.id, functionName: "three-lens-analyzer", aiMode: "fast" },
  );
  if (!r.ok) return failureResponse(`three-lens failed (${r.status})`, 502);

  const j = await r.json().catch(() => null);
  const parsed = safeJSON(j?.choices?.[0]?.message?.content);
  if (!parsed) return failureResponse("three-lens returned no JSON", 502);

  const loopsRaw = Array.isArray(parsed.loops_detected) ? (parsed.loops_detected as unknown[]) : [];
  const loopsDetected = loopsRaw
    .filter((id): id is string => typeof id === "string" && id in LOOP_NAMES)
    .slice(0, 6);

  const { data: row, error } = await admin
    .from("consciousness_signals")
    .insert({
      user_id: user.id,
      source_type: sourceType,
      source_id: sourceId,
      head_signals: asRecord(parsed.head_signals),
      heart_signals: asRecord(parsed.heart_signals),
      gut_signals: asRecord(parsed.gut_signals),
      loops_detected: loopsDetected,
      dimension_updates: asRecord(parsed.dimension_updates),
      chitta_vritti: typeof parsed.chitta_vritti === "string" ? parsed.chitta_vritti : null,
      witness_signals: asRecord(parsed.witness_signals),
      confidence: 0.75,
    })
    .select("id")
    .maybeSingle();
  if (error) return failureResponse(`signal insert failed: ${error.message}`, 500);

  return successResponse({ signalId: row?.id ?? null });
}));
