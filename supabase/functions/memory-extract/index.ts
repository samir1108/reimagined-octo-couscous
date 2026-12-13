// ============================================================
// memory-extract — durable memories out of a piece of writing
// ------------------------------------------------------------
// Client calls (lazyAnalysis, usePreJourney) posted {text, sourceType,
// sourceId} to a memory-extract function that never existed in source. The
// memory-engine umbrella's "extract" action is CONSOLIDATION (merging
// existing vectors) — a different job — so this is its own function:
//
//   POST { text, sourceType, sourceId }
//     → LLM extracts durable, recallable memories (max 5)
//     → each is embedded and inserted into user_memory_vectors
//     → { ok, extracted }
//
// Fire-and-forget from the client; failures here must never surface to the
// reader, so short/empty text is a quiet {extracted: 0}.
// ============================================================
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { aiGatewayFetch } from "../_shared/ai-config.ts";
import { embedText } from "../_shared/embedding.ts";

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
  const sourceType = typeof body.sourceType === "string" ? body.sourceType : "journal";
  const sourceId = typeof body.sourceId === "string" ? body.sourceId : null;
  if (text.trim().length < 20) return successResponse({ extracted: 0 });

  const sys = [
    "You extract durable memories from a person's own writing — facts, feelings and moments worth recalling months later.",
    "Return ONLY JSON: {\"memories\":[{\"content\":\"one self-contained memory sentence\",\"importance\":7,\"category\":\"relationship|work|health|emotion|milestone|practice\",\"tags\":[\"word\"]}]}",
    "Rules:",
    "- At most 5 memories. Only what the text actually says — never invent.",
    "- content is one complete sentence, written so it still makes sense alone later.",
    "- importance 1-10: centrality to this person's life right now.",
    "- Skip fleeting logistics and anything already obvious from the source type.",
    "- If nothing is durable, return {\"memories\":[]}.",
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
    { admin, userId: user.id, functionName: "memory-extract", aiMode: "fast" },
  );
  if (!r.ok) return failureResponse(`extract failed (${r.status})`, 502);

  const j = await r.json().catch(() => null);
  const parsed = safeJSON(j?.choices?.[0]?.message?.content);
  const raw = Array.isArray(parsed?.memories) ? (parsed!.memories as unknown[]) : [];

  let extracted = 0;
  for (const item of raw.slice(0, 5)) {
    const m = item as Record<string, unknown>;
    const content = typeof m.content === "string" ? m.content.trim() : "";
    if (content.length < 8) continue;
    const embedding = await embedText(content);
    if (!embedding) continue;
    const importance = Math.max(1, Math.min(10, Math.round(Number(m.importance) || 5)));
    const tags = Array.isArray(m.tags)
      ? (m.tags as unknown[]).filter((t): t is string => typeof t === "string").slice(0, 6)
      : [];
    const { error } = await admin.from("user_memory_vectors").insert({
      user_id: user.id,
      source_type: sourceType,
      source_id: sourceId,
      content: content.slice(0, 2000),
      embedding: embedding as unknown,
      tags,
      loop_ids: [],
      importance,
      category: typeof m.category === "string" ? m.category : null,
    });
    if (!error) extracted += 1;
  }

  return successResponse({ extracted });
}));
