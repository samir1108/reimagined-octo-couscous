// ============================================================
// intelligence-interpret — LLM emotion extraction for the Twin
// ------------------------------------------------------------
// The client journal fold uses a deterministic lexicon (journalIngest.ts).
// This endpoint is the refinement pass: given a piece of writing, return
// emotion signals in the SAME shape the lexicon emits ({emotion, family,
// confidence, evidence}) so the client can fold either source through one
// path. Lexicon matches exact words; this reads tone, negation and context
// ("I said I was fine" is not calm).
//
// Contract: POST { text, sourceType?, sourceId? }
//   → { ok, signals: [{ emotion, family, confidence, evidence }] }
// Families are the lexicon's seven. Confidence is capped at 0.85 — a model
// reading is still a reading, not a measurement. On any LLM failure the
// client falls back to the lexicon rather than failing the journal save.
// ============================================================
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { aiGatewayFetch } from "../_shared/ai-config.ts";

const FAMILIES = new Set(["fear", "sadness", "anger", "joy", "calm", "confusion", "mixed"]);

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

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const text = typeof body.text === "string" ? body.text : "";
  if (text.trim().length < 2) return successResponse({ signals: [] });

  const sys = [
    "You extract emotion signals from a person's own writing for their personal journal.",
    "Return ONLY JSON: {\"signals\":[{\"emotion\":\"Anxiety\",\"family\":\"fear\",\"confidence\":0.6,\"evidence\":\"short verbatim quote\"}]}",
    "Rules:",
    "- family is one of: fear, sadness, anger, joy, calm, confusion, mixed.",
    "- emotion is one precise feeling word (Anxiety, Grief, Irritation, Hope, Peace, Overwhelm...).",
    "- Only include emotions the writing actually expresses. Negation counts: 'I said I was fine' is not calm.",
    "- evidence is a short verbatim quote from the text supporting the signal.",
    "- confidence 0.3-0.85. At most 6 signals. If none are present, return {\"signals\":[]}.",
    "- Never diagnose, never label the person. Describe the moment, not the identity.",
  ].join("\n");

  const r = await aiGatewayFetch(
    {
      model: "tier:fast",
      messages: [
        { role: "system", content: sys },
        { role: "user", content: text.slice(0, 6000) },
      ],
      response_format: { type: "json_object" },
    },
    {},
    { admin, userId: user.id, functionName: "intelligence-interpret", aiMode: "fast" },
  );
  if (!r.ok) return failureResponse(`interpret failed (${r.status})`, 502);

  const j = await r.json().catch(() => null);
  const parsed = safeJSON(j?.choices?.[0]?.message?.content);
  const raw = Array.isArray(parsed?.signals) ? (parsed!.signals as unknown[]) : [];

  const signals = raw
    .map((item) => {
      const s = item as Record<string, unknown>;
      const emotion = typeof s.emotion === "string" ? s.emotion.trim() : "";
      const family = typeof s.family === "string" ? s.family.trim().toLowerCase() : "";
      if (!emotion || !FAMILIES.has(family)) return null;
      const confidence = Math.max(0, Math.min(0.85, Number(s.confidence) || 0.5));
      const evidence = typeof s.evidence === "string" ? s.evidence.trim().slice(0, 200) : "";
      return { emotion: emotion.slice(0, 40), family, confidence, evidence };
    })
    .filter((s): s is NonNullable<typeof s> => s !== null)
    .slice(0, 6);

  return successResponse({ signals });
}));
