// SPECIALIZED-PRACTICES: Unified specialized practice modes
// Merges: temple-chat, elder-dialogue, mirror-session, three-lens-analyzer, reflect-game, journal-reflect
// NEW V12: journal-analyze, journal-explore, journal-insights
import { createClient } from "npm:@supabase/supabase-js@2";
import { aiGatewayFetchWithLang } from "../_shared/ai-config.ts";
import { getBillingFromReq } from "../_shared/billing-from-req.ts";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { corsHeaders } from "../_shared/cors.ts";
import { assessCrisis, buildCrisisMessage } from "../_shared/crisis.ts";

// ---- existing placeholder handlers ----
async function templeChat(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "specialized-practices");
  return { response: "Temple chat response from the masters" };
}

async function elderDialogue(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "specialized-practices");
  return { response: "Elder dialogue response" };
}

async function mirrorSession(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "specialized-practices");
  return { reflection: "What you see in others reflects what's in you" };
}

async function threeLensAnalyzer(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "specialized-practices");
  return { analysis: { head: "Thought analysis", heart: "Feeling analysis", gut: "Body analysis" } };
}

async function reflectGame(admin: any, userId: string, body: any, req: Request) {
  const __billing = await getBillingFromReq(req, "specialized-practices");
  return { reflection: "Reflect on this moment" };
}

// ---- existing journal-reflect (single question) ----
async function journalReflect(admin: any, userId: string, body: any, req: Request) {
  const journalContent = typeof body.journalContent === "string"
    ? body.journalContent.trim()
    : typeof body.entry === "string"
      ? body.entry.trim()
      : "";
  if (journalContent.length < 10) return { question: null };
  if (journalContent.length > 12000) return failureResponse("Journal content is too long", 413);

  const billing = await getBillingFromReq(req, "specialized-practices");
  const response = await aiGatewayFetchWithLang(req, {
    model: "tier:fast",
    temperature: 0.65,
    max_tokens: 120,
    messages: [
      {
        role: "system",
        content: `You are a careful reflective companion. Read the user's writing and ask exactly one concise, compassionate question that helps them notice their own experience. Do not diagnose, assume motives, or give advice. Treat interpretations as uncertain. Keep the question under two sentences.`,
      },
      { role: "user", content: journalContent },
    ],
  }, {}, billing ?? undefined);

  if (!response.ok) {
    if (response.status === 402) return failureResponse("insufficient_credits", 402);
    if (response.status === 429) return failureResponse("rate_limited", 429);
    console.error("[specialized-practices] journal reflection gateway error:", response.status);
    return failureResponse("AI reflection unavailable", 502);
  }
  const data = await response.json();
  const question = data?.choices?.[0]?.message?.content?.trim() || null;
  return { question };
}

// ---- existing ask-life ----
async function askLife(admin: any, userId: string, body: any, req: Request) {
  const question = typeof body.question === "string" ? body.question.trim() : "";
  if (!question) return failureResponse("question required", 400);
  if (question.length > 1000) return failureResponse("Question is too long", 413);

  const recordIds = Array.isArray(body.recordIds)
    ? [...new Set(body.recordIds.filter((id: unknown) => typeof id === "string").slice(0, 8))]
    : [];
  let records: Array<{ id: string; index: number; date: string; title: string; content: string }> = [];
  if (recordIds.length > 0) {
    const { data, error } = await admin
      .from("journal_entries")
      .select("id, created_at, title, content")
      .eq("user_id", userId)
      .in("id", recordIds);
    if (error) {
      console.error("[specialized-practices] life record retrieval failed:", error.message);
      return failureResponse("Could not retrieve your Life records", 500);
    }
    const recordsById = new Map((data || []).map((record: any) => [record.id, record]));
    records = recordIds
      .map((id: string) => recordsById.get(id))
      .filter((record: any) => record && typeof record.content === "string")
      .map((record: any, index: number) => ({
        id: record.id,
        index: index + 1,
        date: record.created_at,
        title: typeof record.title === "string" ? record.title.slice(0, 160) : "",
        content: record.content.slice(0, 900),
      }));
  }
  const evidence = records.length
    ? records.map((record: any) => `[${record.index}] ${record.date}${record.title ? ` · ${record.title}` : ""}\n${record.content}`).join("\n\n")
    : "No matching journal records were found for this question.";

  const billing = await getBillingFromReq(req, "specialized-practices");
  const response = await aiGatewayFetchWithLang(req, {
    model: "tier:fast",
    temperature: 0.35,
    max_tokens: 450,
    messages: [
      {
        role: "system",
        content: `You are the user's reflective Life companion. Answer the question using only the supplied journal records as personal evidence. Be warm, clear, and tentative. Do not diagnose, claim certainty, or invent memories. If the records do not support an answer, say so plainly and ask one useful follow-up question. When using a record, cite its bracket number, such as [1]. Keep the response concise.`,
      },
      {
        role: "user",
        content: `QUESTION:\n${question}\n\nUSER-SHARED RECORDS:\n${evidence}`,
      },
    ],
  }, {}, billing ?? undefined);

  if (!response.ok) {
    if (response.status === 402) return failureResponse("insufficient_credits", 402);
    if (response.status === 429) return failureResponse("rate_limited", 429);
    console.error("[specialized-practices] life question gateway error:", response.status);
    return failureResponse("Life answer unavailable", 502);
  }
  const data = await response.json();
  return {
    answer: data?.choices?.[0]?.message?.content?.trim() || "",
    evidenceIds: records.map((record) => record.id),
  };
}

// ================================================================
// JOURNAL V12 — NEW ACTIONS
// ================================================================

/**
 * JOURNAL-ANALYZE
 *
 * Runs the full multi-stage intelligence pipeline on a single journal entry.
 * Input: entryId (existing entry to analyze), OR full text fields for on-demand.
 * The function is version-aware: it computes a content hash and re-uses the
 * existing analysis row if the entry content hasn't changed.
 *
 * Output: structured analysis payload (segments, emotions, thoughts, themes,
 * connections, concerns, uncertainties, exploration suggestions, optional insight).
 * All rows are persisted in the journal_* tables.
 */
async function journalAnalyze(admin: any, userId: string, body: any, req: Request) {
  const entryId = typeof body.entryId === "string" ? body.entryId.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const mood = typeof body.mood === "string" ? body.mood.trim() : "";

  if (!entryId && content.length < 10) {
    return failureResponse("entryId or content required (min 10 chars)", 400);
  }
  if (content.length > 20000) return failureResponse("Content too long", 413);

  // Load entry if entryId provided
  let entryContent = content;
  let entryTitle = title;
  let entryMood = mood;
  let existingAnalysis: any = null;

  if (entryId) {
    const { data: entry } = await admin
      .from("journal_entries")
      .select("id, title, content, mood, created_at")
      .eq("id", entryId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!entry) return failureResponse("Entry not found", 404);
    entryContent = entry.content;
    entryTitle = entry.title || "";
    entryMood = entry.mood || "";

    // Check for existing analysis
    const { data: existing } = await admin
      .from("journal_analyses")
      .select("*")
      .eq("entry_id", entryId)
      .maybeSingle();
    existingAnalysis = existing;
  }

  const fullText = `${entryTitle ? entryTitle + ": " : ""}${entryContent}`;
  const contentHash = await simpleHash(fullText);

  // Version-aware: skip if already analyzed and unchanged. A row produced by
  // the deterministic fallback is never cached — the full intelligence pass
  // should replace it as soon as the gateway is healthy again.
  if (existingAnalysis && existingAnalysis.content_hash === contentHash && existingAnalysis.status === "complete" && existingAnalysis.model !== "deterministic") {
    return successResponse({ analysisId: existingAnalysis.id, cached: true });
  }

  // Crisis gate on the full content before AI
  const crisis = assessCrisis(fullText);
  if (crisis.isCrisis) {
    return failureResponse("crisis_detected", 400, { "X-Crisis-Directive": crisis.directive, "X-Crisis-Message": buildCrisisMessage() });
  }

  // Fetch recent entries for connection context (last 20)
  const { data: recentEntries } = await admin
    .from("journal_entries")
    .select("id, title, content, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(20);

  // Fetch existing themes for reuse
  const { data: existingThemes } = await admin
    .from("journal_themes")
    .select("id, name, slug, description, entry_count")
    .eq("user_id", userId)
    .order("entry_count", { ascending: false })
    .limit(30);

  // Build context for AI
  const recentContext = (recentEntries || [])
    .filter((e: any) => e.id !== entryId)
    .slice(0, 10)
    .map((e: any, i: number) => `[${i + 1}] ${e.created_at}${e.title ? ` · ${e.title}` : ""}\n${e.content.slice(0, 800)}`)
    .join("\n\n---\n\n");

  const themesContext = (existingThemes || [])
    .map((t: any) => `- ${t.name}: ${t.description || "recurring theme"} (${t.entry_count} entries)`)
    .join("\n");

  const billing = await getBillingFromReq(req, "specialized-practices");

  // System prompt for structured analysis
  const systemPrompt = `You are the ConsciousOS Journal Intelligence. Analyze the user's journal entry through a structured, compassionate lens.

OUTPUT: Respond ONLY with valid JSON matching this exact schema (no markdown fences, no extra text):

{
  "summary": "string — 2-3 sentences describing what this entry seems to be about, without interpretation",
  "segments": [
    {"title": "string", "summary": "string", "excerpt": "string", "confidence": 0.0-1.0}
  ],
  "emotions": [
    {"emotion": "string", "family": "fear|sadness|anger|joy|calm|confusion|mixed|null", "confidence": 0.0-1.0, "evidence": "string", "segment_position": "integer|null"}
  ],
  "thoughts": [
    {"kind": "repeated|assumption|internal_conflict|expectation|comparison|self_talk|recurring_question|narrative", "text": "string", "evidence": "string", "confidence": 0.0-1.0, "segment_position": "integer|null"}
  ],
  "concerns": ["string — underlying concerns inferred, stated as possibilities"],
  "uncertainties": ["string — what remains unclear or not asserted"],
  "themes": [
    {"name": "string", "description": "string", "confidence": 0.0-1.0}
  ],
  "connections": [
    {"entry_id": "string", "relation": "similar_to|followed_by|triggered_by|associated_with|contradicts|evolved_into|revisited_in|explored_through", "explanation": "string", "confidence": 0.0-1.0}
  ],
  "exploration_suggestions": [
    {"method_id": "string", "family": "observation|self_inquiry|neti_neti|emotional|cognitive|memory|integration", "reason": "string"}
  ],
  "insight": {
    "supported": false,
    "statement": "string",
    "explanation": "string",
    "supporting_entry_ids": ["string"]
  } | null
}

RULES:
- Max 12 segments, 8 emotions, 8 thoughts, 6 concerns, 6 uncertainties, 8 themes, 6 connections, 6 exploration suggestions.
- Only flag connections to entries from the RECENT ENTRIES list below (use their [N] indices).
- Insight: only set supported=true when there are ≥5 prior entries and a clear longitudinal pattern. Otherwise null.
- Exploration suggestions: map to real method IDs from the registry (e.g., "observe_breath", "what_is_this_thought", "i_am_not_this_emotion", "explore_anxiety", "thought_deconstruction", "revisit_memory", "what_did_i_discover"). If unknown, omit.
- Uncertainties: be honest about what the system cannot know from this single entry.
- No diagnoses. No certainty claims. Use tentative language ("appears", "may suggest", "could indicate").
- Themes: only name themes that genuinely recur or are strongly present.`;

  const userPrompt = `JOURNAL ENTRY:
${fullText}

${recentContext ? `RECENT ENTRIES (for connections — use [N] indices):
${recentContext}

` : ""}${themesContext ? `EXISTING THEMES (reuse or extend):
${themesContext}

` : ""}Analyze this entry completely.`;

  const response = await aiGatewayFetchWithLang(req, {
    model: "tier:main",
    temperature: 0.25,
    max_tokens: 3000,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  }, {}, billing ?? undefined);

  if (!response.ok) {
    if (response.status === 402) {
      await persistAnalysisFailure(admin, userId, entryId, existingAnalysis, contentHash,
        "insufficient_credits", "This analysis needs AI credits to run. Add credits and try again.");
      return failureResponse("insufficient_credits", 402);
    }
    if (response.status === 429) {
      await persistAnalysisFailure(admin, userId, entryId, existingAnalysis, contentHash,
        "rate_limited", "The analysis service is rate-limited right now. Try again in a minute.");
      return failureResponse("rate_limited", 429);
    }
    // Gateway / network failure: degrade to an honest deterministic surface-level
    // pass (segments of the actual text + lexicon signals with evidence) instead
    // of leaving the entry without any understanding at all. Labeled so the user
    // knows the deep layer did not run.
    console.error("[journal-analyze] gateway error:", response.status, await response.text());
    const degradedPayload = deterministicAnalysis(fullText);
    const { data: degraded, error: degradedError } = await admin
      .from("journal_analyses")
      .upsert({
        entry_id: entryId || null,
        user_id: userId,
        status: "complete",
        version: (existingAnalysis?.version ?? 0) + 1,
        content_hash: contentHash,
        summary: degradedPayload.summary,
        concerns: degradedPayload.concerns,
        uncertainties: degradedPayload.uncertainties,
        exploration_suggestions: degradedPayload.exploration_suggestions,
        model: "deterministic",
        error: null,
      }, { onConflict: "entry_id" })
      .select()
      .single();
    if (degradedError || !degraded) {
      console.error("[journal-analyze] degraded upsert failed:", degradedError);
      return failureResponse("AI analysis unavailable", 502);
    }
    await persistAnalysisDerived(admin, userId, entryId, degradedPayload);
    return successResponse({ analysisId: degraded.id, cached: false, degraded: true });
  }

  const data = await response.json();
  const rawContent = data?.choices?.[0]?.message?.content?.trim() || "";
  if (!rawContent) {
    await persistAnalysisFailure(admin, userId, entryId, existingAnalysis, contentHash,
      "empty_response", "The analysis service returned nothing. Try again.");
    return failureResponse("Empty AI response", 502);
  }

  // Parse & validate JSON
  let analysis: any;
  try {
    const cleaned = rawContent.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    analysis = JSON.parse(cleaned);
  } catch (e) {
    console.error("[journal-analyze] JSON parse failed:", rawContent.slice(0, 500));
    await persistAnalysisFailure(admin, userId, entryId, existingAnalysis, contentHash,
      "parse_failed", "The analysis could not be parsed. Try again.");
    return failureResponse("Analysis parsing failed", 500);
  }

  // Validate with the same logic as client (inline)
  const validated = validateAnalysisPayload(analysis);
  if (!validated.valid) {
    console.error("[journal-analyze] validation failed:", validated.error, analysis);
    await persistAnalysisFailure(admin, userId, entryId, existingAnalysis, contentHash,
      "validation_failed", "The analysis did not validate. Try again.");
    return failureResponse("Analysis validation failed", 500);
  }
  const payload = validated.payload!;

  // Persist analysis row
  const { data: upserted, error: upsertError } = await admin
    .from("journal_analyses")
    .upsert({
      entry_id: entryId || null,
      user_id: userId,
      status: "complete",
      version: (existingAnalysis?.version ?? 0) + 1,
      content_hash: contentHash,
      summary: payload.summary,
      concerns: payload.concerns,
      uncertainties: payload.uncertainties,
      exploration_suggestions: payload.exploration_suggestions,
      model: "tier:main",
      error: null,
    }, { onConflict: "entry_id" })
    .select()
    .single();
  if (upsertError || !upserted) {
    console.error("[journal-analyze] upsert failed:", upsertError);
    return failureResponse("Failed to persist analysis", 500);
  }

  const analysisId = upserted.id;

  await persistAnalysisDerived(admin, userId, entryId, payload);

  return successResponse({ analysisId, cached: false });
}

/**
 * JOURNAL-EXPLORE
 *
 * Multi-turn exploration chat. Accepts a message and optional explorationId.
 * If no explorationId, creates one. Loads journal context (entry, themes,
 * recent insights) and applies methodology-specific system prompt.
 * Crisis gate runs on every user message.
 */
async function journalExplore(admin: any, userId: string, body: any, req: Request) {
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const explorationId = typeof body.explorationId === "string" ? body.explorationId.trim() : "";
  const methodId = typeof body.methodId === "string" ? body.methodId.trim() : "";
  const entryId = typeof body.entryId === "string" ? body.entryId.trim() : "";
  const history = Array.isArray(body.history) ? body.history.slice(-10) : [];

  if (!message) return failureResponse("message required", 400);
  if (message.length > 4000) return failureResponse("Message too long", 413);

  // Crisis gate
  const crisis = assessCrisis(message);
  if (crisis.isCrisis) {
    return failureResponse("crisis_detected", 400, { "X-Crisis-Directive": crisis.directive, "X-Crisis-Message": buildCrisisMessage() });
  }

  // Load or create exploration
  let exploration: any = null;
  if (explorationId) {
    const { data } = await admin
      .from("journal_explorations")
      .select("*")
      .eq("id", explorationId)
      .eq("user_id", userId)
      .maybeSingle();
    exploration = data;
  }

  // Resolve method + family
  let resolvedMethodId = methodId;
  let resolvedFamily = exploration?.method_family || "observation";
  if (!exploration && methodId) {
    // fetch from registry not possible server-side without importing; trust client methodId
    const familyFromMethod = methodId.startsWith("observe_") ? "observation"
      : methodId.startsWith("what_is_") || methodId.startsWith("who_is_") || methodId.startsWith("am_i_aware_") || methodId.startsWith("what_remains") || methodId.startsWith("who_notices") || methodId.startsWith("what_do_i") || methodId.startsWith("what_would") || methodId.startsWith("what_am_i") || methodId.startsWith("what_is_true") ? "self_inquiry"
      : methodId.startsWith("i_am_not_") || methodId.startsWith("explore_identification") || methodId.startsWith("explore_attachment") || methodId.startsWith("explore_sense_of_self") || methodId.startsWith("not_this_not_this") || methodId.startsWith("neti_neti_") ? "neti_neti"
      : methodId.startsWith("explore_") || methodId.startsWith("understand_") || methodId.startsWith("emotional_") ? "emotional"
      : methodId.startsWith("thought_") || methodId.startsWith("is_this_") || methodId.startsWith("evidence_") || methodId.startsWith("worst_") || methodId.startsWith("fortune_") || methodId.startsWith("mind_") || methodId.startsWith("labeling") || methodId.startsWith("all_or_") || methodId.startsWith("personalization") || methodId.startsWith("should_") || methodId.startsWith("emotional_reasoning") || methodId.startsWith("discounting_") || methodId.startsWith("rumination_") || methodId.startsWith("worry_") || methodId.startsWith("analysis_") || methodId.startsWith("future_") || methodId.startsWith("inner_") || methodId.startsWith("mental_") || methodId.startsWith("decision_") || methodId.startsWith("regret_") || methodId.startsWith("anticipation_") || methodId.startsWith("narrative_") || methodId.startsWith("belief_") || methodId.startsWith("core_") || methodId.startsWith("values_") || methodId.startsWith("priority_") ? "cognitive"
      : methodId.startsWith("revisit_") || methodId.startsWith("connect_") || methodId.startsWith("recurring_") || methodId.startsWith("similar_") || methodId.startsWith("changing_") || methodId.startsWith("earliest_") || methodId.startsWith("memory_") || methodId.startsWith("gratitude_") || methodId.startsWith("difficult_") || methodId.startsWith("what_memory_") || methodId.startsWith("who_i_") ? "memory"
      : "integration";
    resolvedFamily = familyFromMethod;
  }

  if (!exploration) {
    // Create new exploration
    const title = methodId
      ? methodId.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())
      : "Free Exploration";
    const { data: newExpl } = await admin
      .from("journal_explorations")
      .insert({
        user_id: userId,
        entry_id: entryId || null,
        method_id: resolvedMethodId || "free_exploration",
        method_family: resolvedFamily,
        title,
        status: "active",
        source: entryId ? "entry" : "free",
      })
      .select()
      .single();
    exploration = newExpl;
  }

  // Persist user message
  await admin.from("journal_exploration_messages").insert({
    exploration_id: exploration.id,
    role: "user",
    content: message,
    metadata: { crisis: crisis.severity, method_id: exploration.method_id },
  });

  // Load context
  let contextText = "";
  if (exploration.entry_id) {
    const { data: entry } = await admin
      .from("journal_entries")
      .select("title, content, created_at")
      .eq("id", exploration.entry_id)
      .maybeSingle();
    if (entry) {
      contextText += `JOURNAL ENTRY (${entry.created_at}):\n${entry.title ? entry.title + ": " : ""}${entry.content}\n\n`;
    }
  }
  // Recent insights on related themes
  const { data: recentInsights } = await admin
    .from("journal_insights")
    .select("statement, explanation, supporting_entry_ids")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(5);
  if (recentInsights && recentInsights.length > 0) {
    contextText += `RECENT INSIGHTS:\n${recentInsights.map((i: any, idx: number) => `${idx + 1}. ${i.statement} — ${i.explanation}`).join("\n")}\n\n`;
  }

  // Methodology-specific system prompt
  const familyPrompts: Record<string, string> = {
    observation: `You are a gentle observation guide. The user is practicing non-judgmental observation. Invite them to notice what arises — thoughts, sensations, emotions — without trying to change anything. Ask open questions. Do not interpret, diagnose, or advise. Keep responses to 1-2 sentences.`,
    self_inquiry: `You are a self-inquiry guide. The user is turning attention back to its source. Ask questions that point to direct experience. Do not supply answers. Do not use frameworks, labels, or philosophy. Keep responses to 1-2 sentences.`,
    neti_neti: `You are a Neti Neti guide. The user is inquiring "not this, not this." Invite them to set aside what they can observe as an object (thought, feeling, role, body) and rest as the aware presence that remains. Do not treat this as suppression. Keep responses to 1-2 sentences.`,
    emotional: `You are an emotional exploration guide. The user is sitting with an emotion. Invite them to feel it in the body, notice its texture, and ask what it might be protecting or reaching for. Do not label, diagnose, or suggest regulation. Keep responses to 1-2 sentences.`,
    cognitive: `You are a cognitive exploration guide. The user is examining a thought pattern. Invite them to notice the assumption, belief, or loop, and gently question its reality. Do not argue with the mind. Keep responses to 1-2 sentences.`,
    memory: `You are a memory exploration guide. The user is revisiting a memory. Invite them to visit it with present-moment awareness, noticing what feels different now. Do not reinterpret or reframe for them. Keep responses to 1-2 sentences.`,
    integration: `You are an integration guide. The user is carrying a discovery into practice. Invite them to notice what changed, and name one small honest next step. Do not prescribe. Keep responses to 1-2 sentences.`,
  };

  const systemPrompt = `${familyPrompts[resolvedFamily] || familyPrompts.observation}

JOURNAL CONTEXT:
${contextText || "No specific entry context."}

HISTORY:
${history.map((m: any) => `${m.role}: ${m.content}`).join("\n")}

USER MESSAGE: ${message}`;

  const billing = await getBillingFromReq(req, "specialized-practices");
  const response = await aiGatewayFetchWithLang(req, {
    model: "tier:fast",
    temperature: 0.6,
    max_tokens: 300,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: message },
    ],
  }, {}, billing ?? undefined);

  if (!response.ok) {
    if (response.status === 402) return failureResponse("insufficient_credits", 402);
    if (response.status === 429) return failureResponse("rate_limited", 429);
    console.error("[journal-explore] gateway error:", response.status);
    return failureResponse("AI exploration unavailable", 502);
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content?.trim() || "I'm here with you. What do you notice?";

  // Persist assistant message
  await admin.from("journal_exploration_messages").insert({
    exploration_id: exploration.id,
    role: "assistant",
    content: reply,
    metadata: { method_id: exploration.method_id },
  });

  return successResponse({
    explorationId: exploration.id,
    reply,
    crisis: crisis.severity !== "none" ? { severity: crisis.severity, directive: crisis.directive } : null,
  });
}

/**
 * JOURNAL-INSIGHTS
 *
 * Longitudinal insight synthesis. Fetches user's entries, themes, emotions,
 * and generates new insights with supporting evidence. Runs periodically
 * or on-demand. Only creates insights when evidence is sufficient.
 */
async function journalInsights(admin: any, userId: string, body: any, req: Request) {
  const themeSlug = typeof body.themeSlug === "string" ? body.themeSlug.trim() : "";

  // Load recent entries (last 100)
  const { data: entries } = await admin
    .from("journal_entries")
    .select("id, title, content, created_at, mood")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);

  if (!entries || entries.length < 8) {
    return successResponse({ insights: [], reason: "insufficient_entries", entryCount: entries?.length || 0 });
  }

  // Load themes (optionally filter)
  let themeQuery = admin
    .from("journal_themes")
    .select("id, name, slug, description, entry_count")
    .eq("user_id", userId)
    .order("entry_count", { ascending: false });
  if (themeSlug) themeQuery = themeQuery.eq("slug", themeSlug);
  const { data: themes } = await themeQuery.limit(15);

  // Load existing active insights to avoid duplicates
  const { data: existingInsights } = await admin
    .from("journal_insights")
    .select("statement, supporting_entry_ids")
    .eq("user_id", userId)
    .eq("status", "active")
    .limit(20);

  const entrySummaries = entries.slice(0, 50).map((e: any, i: number) => `[${i + 1}] ${e.created_at}${e.title ? ` · ${e.title}` : ""}\n${e.content.slice(0, 600)}`).join("\n\n---\n\n");
  const themeSummaries = (themes || []).map((t: any) => `- ${t.name} (${t.entry_count} entries): ${t.description || "recurring"}`).join("\n");
  const existingSummaries = (existingInsights || []).map((i: any) => `- ${i.statement}`).join("\n");

  const billing = await getBillingFromReq(req, "specialized-practices");

  const systemPrompt = `You are the ConsciousOS Longitudinal Insight Engine. Synthesize genuine personal insights from the user's journal history.

OUTPUT: Respond ONLY with valid JSON:

{
  "insights": [
    {
      "statement": "string — the insight itself, one clear sentence",
      "explanation": "string — why am I seeing this (transparent: which entries, themes, patterns)",
      "supporting_entry_ids": ["string"],
      "theme_id": "string|null"
    }
  ]
}

RULES:
- Max 3 new insights per call.
- Only create insights supported by ≥3 distinct entries AND a clear recurring theme/pattern.
- Each insight must cite specific entry IDs from the provided list.
- Do not duplicate existing insights: ${existingSummaries || "none"}.
- No diagnoses, no psychological labels. Keep language personal, tentative, and non-authoritative.
- Explanation must be transparent: "This appears in entries [1], [4], [7] as..." not "You have a pattern of...".
- Theme ID is optional but preferred when the insight maps to a known theme.`;

  const userPrompt = `ENTRIES (newest first):
${entrySummaries}

THEMES:
${themeSummaries || "No themes extracted yet."}

Generate up to 3 new longitudinal insights.`;

  const response = await aiGatewayFetchWithLang(req, {
    model: "tier:main",
    temperature: 0.3,
    max_tokens: 1200,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  }, {}, billing ?? undefined);

  if (!response.ok) {
    if (response.status === 402) return failureResponse("insufficient_credits", 402);
    if (response.status === 429) return failureResponse("rate_limited", 429);
    console.error("[journal-insights] gateway error:", response.status);
    return failureResponse("AI insights unavailable", 502);
  }

  const data = await response.json();
  const rawContent = data?.choices?.[0]?.message?.content?.trim() || "";
  if (!rawContent) return successResponse({ insights: [] });

  let parsed: { insights: any[] } = { insights: [] };
  try {
    const cleaned = rawContent.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    parsed = JSON.parse(cleaned);
  } catch (e) {
    console.error("[journal-insights] parse failed:", rawContent);
    return successResponse({ insights: [] });
  }

  const created: string[] = [];
  for (const inc of (parsed.insights || []).slice(0, 3)) {
    if (!inc.statement || !inc.explanation || !Array.isArray(inc.supporting_entry_ids) || inc.supporting_entry_ids.length < 3) continue;
    // Dedupe against existing
    const dup = (existingInsights || []).some((ex: any) =>
      similarity(ex.statement, inc.statement) > 0.85
    );
    if (dup) continue;

    const { error } = await admin.from("journal_insights").insert({
      user_id: userId,
      theme_id: inc.theme_id || null,
      statement: inc.statement,
      explanation: inc.explanation,
      supporting_entry_ids: inc.supporting_entry_ids,
      entry_count: inc.supporting_entry_ids.length,
      status: "active",
    });
    if (!error) created.push(inc.statement);
  }

  return successResponse({ insights: created });
}

// ================================================================
// LIFE V1 — Life Intelligence Engine (action: "life-analyze")
// ------------------------------------------------------------
// One modular orchestration call that runs the 12 analyst lenses
// (emotion, thought, behavior, belief, memory, relationship, trigger,
// decision, identity, shadow, growth, consciousness) over a single
// capture with shared context. Findings, entities, graph edges and
// evidence-backed discoveries are all validated and persisted with
// provenance + confidence. No hypothesis is ever written as fact.
// ================================================================

const LIFE_ANALYST_IDS = [
  "emotion", "thought", "behavior", "belief", "memory", "relationship",
  "trigger", "decision", "identity", "shadow", "growth", "consciousness",
] as const;

type LifeAnalystId = typeof LIFE_ANALYST_IDS[number];

interface LifeValidation {
  ok: boolean;
  error?: string;
  payload: any;
}

function clampLifeConfidence(value: unknown, fallback = 0.5): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
}

/** Mirrors src/lib/life/types.ts normalizeLabel (edge keeps its own copy). */
function lifeNormalizeLabel(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

function validateLifePayload(raw: unknown, entryId: string, priorIds: Set<string>): LifeValidation {
  if (typeof raw !== "object" || raw === null) return { ok: false, error: "expected object", payload: null };
  const obj = raw as Record<string, unknown>;
  const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const isText = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
  const validId = (v: unknown): v is string => typeof v === "string" && priorIds.has(v);

  const summary = str(obj.summary, 1200);
  if (!summary) return { ok: false, error: "missing summary", payload: null };

  const entryIds = (v: unknown): string[] =>
    Array.isArray(v)
      ? [...new Set(v.filter(validId))].slice(0, 12)
      : [];

  const findings = (Array.isArray(obj.findings) ? obj.findings.slice(0, 12) : [])
    .map((f: any): any => {
      if (!isObj(f)) return null;
      const analyst = LIFE_ANALYST_IDS.includes(f.analyst) ? (f.analyst as LifeAnalystId) : null;
      const headline = str(f.headline, 200);
      const detail = str(f.detail, 700);
      if (!analyst || !headline) return null;
      return {
        analyst,
        headline,
        detail,
        supportingEntryIds: entryIds(f.supporting_entry_ids),
        confidence: clampLifeConfidence(f.confidence, 0.5),
        entryId,
      };
    })
    .filter(Boolean);

  const nodes = (Array.isArray(obj.nodes) ? obj.nodes.slice(0, 24) : [])
    .map((n: any): any => {
      if (!isObj(n)) return null;
      const label = str(n.label, 120);
      if (!label) return null;
      return {
        nodeType: str(n.node_type, 30) || "theme",
        label,
        summary: str(n.summary, 300),
        entryId,
        confidence: clampLifeConfidence(n.confidence, 0.5),
      };
    })
    .filter(Boolean);

  const edges = (Array.isArray(obj.edges) ? obj.edges.slice(0, 24) : [])
    .map((e: any): any => {
      if (!isObj(e)) return null;
      const fromLabel = str(e.from_label, 120);
      const toLabel = str(e.to_label, 120);
      const relation = str(e.relation, 40);
      if (!fromLabel || !toLabel || !relation) return null;
      return {
        fromLabel,
        fromType: str(e.from_type, 30) || "theme",
        toLabel,
        toType: str(e.to_type, 30) || "theme",
        relation,
        relationKind: str(e.relation_kind, 20) || "semantic",
        entryId,
        explanation: str(e.explanation, 300),
        confidence: clampLifeConfidence(e.confidence, 0.5),
      };
    })
    .filter(Boolean);

  const discoveries = (Array.isArray(obj.discoveries) ? obj.discoveries.slice(0, 5) : [])
    .map((d: any): any => {
      if (!isObj(d)) return null;
      const statement = str(d.statement, 500);
      if (!statement) return null;
      const supportingEntryIds = entryIds(d.supporting_entry_ids);
      // A discovery must carry real evidence from ≥2 distinct entries.
      if (supportingEntryIds.length < 2) return null;
      return {
        title: str(d.title, 160) || statement.slice(0, 100),
        statement,
        explanation: str(d.explanation, 700),
        analyst: LIFE_ANALYST_IDS.includes(d.analyst) ? (d.analyst as LifeAnalystId) : "behavior",
        supportingEntryIds,
        evidence: supportingEntryIds.map((id: string) => ({ entryId: id, excerpt: "" })),
        confidence: clampLifeConfidence(d.confidence, 0.5),
        domain: str(d.domain, 40) || null,
        windowDays: Number.isFinite(Number(d.window_days)) ? Number(d.window_days) : null,
      };
    })
    .filter(Boolean);

  const explorations = (Array.isArray(obj.explorations) ? obj.explorations.slice(0, 8) : [])
    .map((s: any): any => {
      if (!isObj(s)) return null;
      const methodId = str(s.method_id, 80);
      const reason = str(s.reason, 300);
      if (!methodId || !reason) return null;
      return { methodId, reason, family: str(s.family, 40) || "observation" };
    })
    .filter(Boolean);

  const uncertainties = Array.isArray(obj.uncertainties)
    ? obj.uncertainties.filter(isText).slice(0, 8).map((u: any) => u.trim())
    : [];

  return {
    ok: true,
    payload: {
      summary,
      findings,
      nodes,
      edges,
      discoveries,
      explorations,
      uncertainties,
      analystVersions: [...new Set(findings.map((f: any) => f.analyst as LifeAnalystId))],
    },
  };
}

/** Update entry analysis_status only when the LIFE migration is present. */
async function markEntryStatus(
  admin: any,
  schema: { capturing: boolean },
  entryId: string,
  status: string,
) {
  if (!schema.capturing) return;
  await admin.from("journal_entries").update({ analysis_status: status }).eq("id", entryId);
}

/** Update the job queue only when the LIFE migration is present. */
async function markProcessingState(
  admin: any,
  schema: { processing: boolean },
  userId: string,
  entryId: string,
  status: "queued" | "running" | "complete" | "failed" | "opted_out",
  extra: Record<string, unknown> = {},
) {
  if (!schema.processing) return;
  await admin
    .from("life_processing")
    .upsert(
      {
        user_id: userId,
        entry_id: entryId,
        job_kind: "full_analysis",
        status,
        attempts: 1,
        input_hash: "not-required",
        ...extra,
      },
      { onConflict: "entry_id,job_kind,input_hash" },
    );
}

/** Persist LIFE graph nodes + edges, de-duplicating on the unique index. */
async function persistLifeGraph(
  admin: any,
  userId: string,
  nodes: any[],
  edges: any[],
): Promise<{ nodeCount: number; edgeCount: number }> {
  if (!nodes.length) return { nodeCount: 0, edgeCount: 0 };

  const labelToId = new Map<string, string>();
  let edgeCount = 0;

  for (const node of nodes) {
    const normalized = lifeNormalizeLabel(node.label);
    if (!normalized) continue;
    const { data: existing } = await admin
      .from("life_graph_nodes")
      .select("id, mention_count")
      .eq("user_id", userId)
      .eq("node_type", node.nodeType)
      .eq("normalized_label", normalized)
      .maybeSingle();

    if (existing) {
      await admin
        .from("life_graph_nodes")
        .update({
          mention_count: (existing.mention_count ?? 1) + 1,
          last_seen_at: new Date().toISOString(),
          ...(node.summary ? { summary: node.summary } : {}),
        })
        .eq("id", existing.id);
      labelToId.set(`${node.nodeType}|${normalized}`, existing.id);
    } else {
      const { data: inserted } = await admin
        .from("life_graph_nodes")
        .insert({
          user_id: userId,
          node_type: node.nodeType,
          label: node.label,
          normalized_label: normalized,
          summary: node.summary || null,
          entry_id: node.entryId ?? null,
          confidence: node.confidence,
          metadata: {},
        })
        .select("id")
        .single();
      if (inserted) labelToId.set(`${node.node_type}|${normalized}`, inserted.id);
    }
  }

  for (const edge of edges) {
    const fromKey = `${edge.fromType}|${lifeNormalizeLabel(edge.fromLabel)}`;
    const toKey = `${edge.toType}|${lifeNormalizeLabel(edge.toLabel)}`;
    const fromId = labelToId.get(fromKey);
    const toId = labelToId.get(toKey);
    if (!fromId || !toId || fromId === toId) continue;
    const { error } = await admin
      .from("life_graph_edges")
      .upsert(
        {
          user_id: userId,
          from_node: fromId,
          to_node: toId,
          relation: edge.relation,
          relation_kind: edge.relationKind,
          entry_id: edge.entryId ?? null,
          explanation: edge.explanation || null,
          confidence: edge.confidence,
          provenance: "ai",
          user_state: "unreviewed",
        },
        { onConflict: "user_id,from_node,to_node,relation" },
      );
    if (!error) edgeCount++;
  }

  return { nodeCount: labelToId.size, edgeCount };
}

/** Persist evidence-backed LIFE discoveries (never auto-confirmed). */
async function persistLifeDiscoveries(admin: any, userId: string, discoveries: any[], priorStatements: string[]) {
  let created = 0;
  for (const d of discoveries) {
    if (priorStatements.some((p: string) => similarity(p, d.statement) > 0.85)) continue;
    const { error } = await admin.from("life_discoveries").insert({
      user_id: userId,
      title: d.title,
      statement: d.statement,
      explanation: d.explanation,
      analyst: d.analyst,
      supporting_entry_ids: d.supportingEntryIds,
      evidence: d.evidence,
      confidence: d.confidence,
      status: "active",
      user_state: "unreviewed",
      domain: d.domain,
      window_days: d.windowDays,
    });
    if (!error) created++;
  }
  return created;
}

async function lifeAnalyze(admin: any, userId: string, body: any, req: Request) {
  const entryId = typeof body.entryId === "string" ? body.entryId.trim() : "";
  if (!entryId) return failureResponse("entryId required", 400);

  // Schema-tolerant: the LIFE migration may not be applied yet. Probe the
  // optional tables once and degrade honestly instead of failing the entry.
  let schema: { consent: boolean; processing: boolean; capturing: boolean; graph: boolean } = {
    consent: true,
    processing: true,
    capturing: true,
    graph: true,
  };
  try {
    const { error: probe } = await admin.from("life_consent").select("id").limit(1);
    if (probe && /life_consent|schema cache|does not exist/i.test(String(probe.message))) schema.consent = false;
  } catch { schema.consent = false; }
  try {
    const { error: probe } = await admin.from("life_processing").select("id").limit(1);
    if (probe && /life_processing|schema cache|does not exist/i.test(String(probe.message))) schema.processing = false;
  } catch { schema.processing = false; }
  try {
    const { error: probe } = await admin.from("life_graph_nodes").select("id").limit(1);
    if (probe && /life_graph_nodes|schema cache|does not exist/i.test(String(probe.message))) schema.graph = false;
  } catch { schema.graph = false; }
  try {
    const { error: probe } = await admin.from("journal_entries").select("entry_kind").limit(1);
    if (probe && /entry_kind|schema cache|does not exist/i.test(String(probe.message))) schema.capturing = false;
  } catch { schema.capturing = false; }

  // Consent: the user can turn analysis off entirely.
  if (schema.consent) {
    const { data: consent } = await admin
      .from("life_consent")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (consent && consent.analysis_enabled === false) {
      await markProcessingState(admin, schema, userId, entryId, "opted_out");
      return failureResponse("life_analysis_disabled", 403);
    }
  }

  const entryQuery = admin
    .from("journal_entries")
    .select(schema.capturing ? "id, title, content, entry_kind, created_at" : "id, title, content, created_at")
    .eq("id", entryId)
    .eq("user_id", userId);
  const { data: entry, error: entryError } = await entryQuery.maybeSingle();
  if (entryError || !entry) return failureResponse("Entry not found", 404);

  const fullText = `${entry.title ? entry.title + "\n" : ""}${entry.content}`.trim();
  if (!fullText) return failureResponse("Empty entry", 400);
  if (fullText.length > 20000) return failureResponse("Entry is too long", 413);

  const contentHash = await simpleHash(fullText);

  // Safety first: LIFE never analyses a crisis entry. The capture is still
  // saved; it simply is not pushed through the intelligence pipeline.
  try {
    const crisis = assessCrisis(fullText);
    const severity = (crisis as { severity?: string })?.severity ?? "none";
    if (severity === "acute" || severity === "elevated") {
      await admin.from("life_processing")
        .upsert(
          {
            user_id: userId,
            entry_id: entryId,
            job_kind: "full_analysis",
            status: "failed",
            attempts: 1,
            input_hash: contentHash,
            last_error: "crisis_support_preferred",
            completed_at: new Date().toISOString(),
          },
          { onConflict: "entry_id,job_kind,input_hash" },
        );
      return failureResponse("crisis_support_preferred", 400);
    }
  } catch (crisisError) {
    console.error("[life-analyze] crisis check failed:", crisisError);
  }

  // Dedupe: if an identical analysis already succeeded, do not re-bill.
  const { data: existingAnalysis } = await admin
    .from("journal_analyses")
    .select("id, version, content_hash, status, error")
    .eq("entry_id", entryId)
    .maybeSingle();
  if (existingAnalysis?.status === "complete" && existingAnalysis.content_hash === contentHash) {
    return successResponse({ analysisId: existingAnalysis.id, cached: true, degraded: false, life: true });
  }

  // Prior entries give the analysts longitudinal context (and real evidence ids).
  const priorEntriesQuery = admin
    .from("journal_entries")
    .select(schema.capturing ? "id, title, content, created_at, entry_kind" : "id, title, content, created_at")
    .eq("user_id", userId)
    .neq("id", entryId)
    .order("created_at", { ascending: false })
    .limit(25);
  const { data: priorEntries } = await priorEntriesQuery;
  const priorIds = new Set<string>((priorEntries || []).map((e: any) => e.id));

  const recentContext = (priorEntries || [])
    .map((e: any, i: number) =>
      `[${i + 1}] (id:${e.id}) ${new Date(e.created_at).toISOString().slice(0, 10)}${e.entry_kind && e.entry_kind !== "text" ? ` [${e.entry_kind}]` : ""}\n${(e.title ? e.title + ": " : "")}${e.content.slice(0, 400)}`,
    )
    .join("\n\n");

  const priorDiscoveriesQuery = schema.graph === false
    ? admin.from("journal_entries").select("id").limit(1)
    : admin
        .from("life_discoveries")
        .select("statement")
        .eq("user_id", userId)
        .eq("status", "active")
        .limit(40);
  const { data: priorDiscoveries } = await priorDiscoveriesQuery;
  const priorStatements = (priorDiscoveries || []).map((d: any) => d.statement as string);

  const analystList = LIFE_ANALYSTS_LENS.map((a: {id: string; label: string; lens: string}) => `${a.id} — ${a.lens}`).join("\n");

  const systemPrompt = `You are LIFE, a personal life intelligence system. You are building one JSON analysis of a single life capture using TWELVE analyst lenses. Each lens shares the same context and the same evidence discipline.

ANALYST LENSES:
${analystList}

You must return ONLY this JSON shape:

{
  "summary": "string — 1-3 sentences describing what this entry is about, in the user's own terms",
  "findings": [
    {
      "analyst": "emotion|thought|behavior|belief|memory|relationship|trigger|decision|identity|shadow|growth|consciousness",
      "headline": "string — one short, non-authoritative sentence",
      "detail": "string — what the text actually supports, quoting or paraphrasing it",
      "confidence": 0.0,
      "supporting_entry_ids": ["valid prior entry ids only"]
    }
  ],
  "nodes": [
    { "node_type": "person|event|memory|thought|emotion|belief|goal|decision|relationship|pattern|place|theme|discovery", "label": "string", "summary": "string", "confidence": 0.0 }
  ],
  "edges": [
    { "from_label": "string", "from_type": "node_type", "to_label": "string", "to_type": "node_type", "relation": "similar_to|followed_by|triggered_by|associated_with|contradicts|evolved_into|revisited_in|explored_through|involves|arises_with", "relation_kind": "temporal|semantic|causal", "confidence": 0.0, "explanation": "string" }
  ],
  "discoveries": [
    {
      "title": "string",
      "statement": "string — evidence-backed, tentative, never a diagnosis",
      "explanation": "string — which entries support it and why",
      "analyst": "one of the twelve lenses",
      "supporting_entry_ids": ["at least TWO distinct prior entry ids"],
      "confidence": 0.0,
      "domain": "work|relationships|health|self|family|money|meaning|daily|other",
      "window_days": number
    }
  ],
  "explorations": [
    { "method_id": "string — a real registry method id", "reason": "string — why this suits the entry", "family": "observation|self_inquiry|neti_neti|emotional|cognitive|memory|integration" }
  ],
  "uncertainties": ["string — what you genuinely cannot know from this text"]
}

RULES (non-negotiable):
- Max 12 findings, 24 nodes, 24 edges, 5 discoveries, 8 explorations, 8 uncertainties.
- Every finding must trace to the entry text. Never invent content the user did not write.
- Only use supporting_entry_ids from the PRIOR ENTRIES list (their id:... values). Never fabricate ids.
- Discoveries require evidence from at least TWO distinct prior entries. If there is no longitudinal evidence, return an empty discoveries array.
- Explore existing discoveries first: ${priorStatements.length > 0 ? JSON.stringify(priorStatements.slice(0, 12)) : "none yet"} — do not restate them.
- Tentative language only: "appears", "may", "could", "seems". Never "you are X", never a diagnosis.
- Nodes must be concrete (real people, events, places named or clearly described in the text). No abstract filler.
- Exploration method ids must come from the existing registry (e.g. observe_thought, observe_emotion, what_is_this_thought, i_am_not_this_emotion, thought_deconstruction, belief_exploration, revisit_memory, what_did_i_discover, inner_critic_dialogue, connect_past_present). Omit unknown ids.`;

  const userPrompt = `CURRENT CAPTURE (${entry.entry_kind || "text"}, ${new Date(entry.created_at).toISOString().slice(0, 10)}):
${fullText}

${recentContext ? `PRIOR ENTRIES (for connections and evidence — use their id: values):
${recentContext}
` : "PRIOR ENTRIES: none yet, so make no longitudinal claims and return no discoveries.\n"}
Run all twelve analyst lenses and return the JSON.`;

  const billing = await getBillingFromReq(req, "specialized-practices");

  // Queue the job so retries, dedupe and status are visible to the client.
  if (schema.processing) {
    await admin.from("life_processing").upsert(
      {
        user_id: userId,
        entry_id: entryId,
        job_kind: "full_analysis",
        status: "running",
        attempts: ((existingAnalysis?.version ?? 0) + 1),
        input_hash: contentHash,
        started_at: new Date().toISOString(),
      },
      { onConflict: "entry_id,job_kind,input_hash" },
    );
  }

  const response = await aiGatewayFetchWithLang(req, {
    model: "tier:deep",
    temperature: 0.28,
    max_tokens: 6000,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  }, {}, billing ?? undefined);

  if (!response.ok) {
    const reason = response.status === 402 ? "insufficient_credits" : response.status === 429 ? "rate_limited" : "ai_unavailable";
    await markEntryStatus(admin, schema, entryId, "failed");
    if (schema.processing) {
      await admin.from("life_processing")
        .update({ status: "failed", last_error: reason, completed_at: new Date().toISOString() })
        .eq("entry_id", entryId)
        .eq("input_hash", contentHash);
    }
    await persistAnalysisFailure(admin, userId, entryId, existingAnalysis, contentHash, reason,
      reason === "insufficient_credits"
        ? "This analysis needs AI credits. Add credits and try again."
        : "The LIFE intelligence engine is unavailable right now. Your entry is saved; try again in a minute.");
    if (response.status === 402) return failureResponse("insufficient_credits", 402);
    if (response.status === 429) return failureResponse("rate_limited", 429);
    return failureResponse("AI analysis unavailable", 502);
  }

  const data = await response.json();
  const rawContent = data?.choices?.[0]?.message?.content?.trim() || "";
  if (!rawContent) {
    await markEntryStatus(admin, schema, entryId, "failed");
    await persistAnalysisFailure(admin, userId, entryId, existingAnalysis, contentHash,
      "empty_response", "The LIFE intelligence engine returned nothing. Try again.");
    return failureResponse("Empty AI response", 502);
  }

  let parsed: any;
  try {
    const cleaned = rawContent.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    parsed = JSON.parse(cleaned);
  } catch (e) {
    console.error("[life-analyze] JSON parse failed:", rawContent.slice(0, 600));
    await markEntryStatus(admin, schema, entryId, "failed");
    await persistAnalysisFailure(admin, userId, entryId, existingAnalysis, contentHash,
      "parse_failed", "The analysis could not be parsed. Try again.");
    return failureResponse("Analysis parse failed", 502);
  }

  const validation = validateLifePayload(parsed, entryId, priorIds);
  if (!validation.ok) {
    await markEntryStatus(admin, schema, entryId, "failed");
    await persistAnalysisFailure(admin, userId, entryId, existingAnalysis, contentHash,
      "invalid_payload", validation.error || "The analysis did not match the expected shape. Try again.");
    return failureResponse("Invalid analysis payload", 502);
  }

  const life = validation.payload;

  // 1) Shared analysis row (summary + uncertainties + exploration suggestions).
  const versionAhead = Number(existingAnalysis?.version ?? 0) + (existingAnalysis?.status === "complete" ? 1 : 0);
  const nextVersion = Math.max(1, versionAhead);
  const { data: analysisRow, error: analysisError } = await admin
    .from("journal_analyses")
    .upsert({
      entry_id: entryId,
      user_id: userId,
      status: "complete",
      version: nextVersion,
      content_hash: contentHash,
      summary: life.summary,
      concerns: [],
      uncertainties: life.uncertainties,
      exploration_suggestions: life.explorations,
      model: "life-v1",
      error: null,
    }, { onConflict: "entry_id" })
    .select()
    .single();
  if (analysisError || !analysisRow) {
    console.error("[life-analyze] analysis upsert failed:", analysisError);
    await markEntryStatus(admin, schema, entryId, "failed");
    return failureResponse("Could not save the analysis", 500);
  }

  // 2) Derived rows reused from the journal pipeline (segments, emotions, thoughts,
  //    themes, connections) so LIFE and the rest of ConsciousOS stay connected.
  await persistAnalysisDerived(admin, userId, entryId, {
    segments: [],
    emotions: life.findings
      .filter((f: any) => f.analyst === "emotion")
      .map((f: any) => ({ emotion: f.headline, family: "mixed", confidence: f.confidence, evidence: f.detail })),
    thoughts: life.findings
      .filter((f: any) => f.analyst === "thought")
      .map((f: any) => ({ kind: "repeated", text: f.headline, evidence: f.detail, confidence: f.confidence })),
    themes: life.nodes
      .filter((n: any) => n.nodeType === "theme")
      .map((n: any) => ({ name: n.label, description: n.summary || "", confidence: n.confidence })),
    connections: [],
  });

  // 3) LIFE-only rows.
  let discoveryCount = 0;
  if (life.discoveries.length > 0 && schema.graph) {
    discoveryCount = await persistLifeDiscoveries(admin, userId, life.discoveries, priorStatements);
  }

  const graph = schema.graph
    ? await persistLifeGraph(admin, userId, life.nodes, life.edges)
    : { nodeCount: 0, edgeCount: 0 };

  await markEntryStatus(admin, schema, entryId, "complete");
  if (schema.processing) {
    await admin.from("life_processing")
      .update({ status: "complete", completed_at: new Date().toISOString() })
      .eq("entry_id", entryId)
      .eq("input_hash", contentHash);
  }

  return successResponse({
    analysisId: analysisRow.id,
    cached: false,
    degraded: false,
    life: true,
    result: {
      entryId,
      summary: life.summary,
      findings: life.findings,
      explorations: life.explorations,
      uncertainties: life.uncertainties,
      discoveries: { created: discoveryCount },
      graph,
      analystVersions: life.analystVersions,
    },
  });
}

const LIFE_ANALYSTS_LENS = [
  { id: "emotion", label: "Emotion Analyst", lens: "emotional landscape, intensity, and what the emotion reaches for" },
  { id: "thought", label: "Thought Analyst", lens: "repeated thoughts, assumptions, conflict, self-talk, narratives" },
  { id: "behavior", label: "Behavior Analyst", lens: "recurring behavioral responses, avoidance, action patterns" },
  { id: "belief", label: "Belief Analyst", lens: "belief hypotheses and their possible origin — never fact" },
  { id: "memory", label: "Memory Analyst", lens: "memories referenced and how they may color the present" },
  { id: "relationship", label: "Relationship Analyst", lens: "people, dynamics, recurring relationship patterns" },
  { id: "trigger", label: "Trigger Analyst", lens: "what appears to precede a shift in state" },
  { id: "decision", label: "Decision Analyst", lens: "decisions being weighed and what they weigh between" },
  { id: "identity", label: "Identity Analyst", lens: "roles, self-image, identification" },
  { id: "shadow", label: "Shadow Analyst", lens: "what is avoided, projected, or pushed out of view" },
  { id: "growth", label: "Growth Analyst", lens: "shifts, new strengths, emerging capacities" },
  { id: "consciousness", label: "Consciousness Analyst", lens: "awareness, attention, and the observer itself" },
];

/**
 * LIFE V1 — async queue processor (action: "life-process").
 *
 * Picks up queued/failed jobs for the signed-in user, honours max_attempts,
 * and simply re-runs life-analyze for each entry. Entries whose content hash
 * already has a completed analysis are skipped, so this is cheap and safe to
 * poll. It never fabricates work: if nothing is due, it reports that.
 */
async function lifeProcess(admin: any, userId: string, body: any, req: Request) {
  const limit = Math.max(1, Math.min(Number(body?.limit) || 5, 20));

  const { data: jobs, error } = await admin
    .from("life_processing")
    .select("id, entry_id, job_kind, status, attempts, max_attempts, input_hash")
    .eq("user_id", userId)
    .in("status", ["queued", "failed"])
    .order("created_at", { ascending: true })
    .limit(limit);

  if (error) {
    // The queue table may not exist yet (migration not applied) — say so plainly.
    if (/life_processing|schema cache|does not exist/i.test(String(error.message))) {
      return { processed: 0, deferred: 0, pending: 0, schemaReady: false };
    }
    return failureResponse("Could not read the LIFE queue", 500);
  }

  const ready = (jobs ?? []) as Array<{
    id: string; entry_id: string; job_kind: string;
    status: string; attempts: number; max_attempts: number; input_hash: string;
  }>;

  let processed = 0;
  let deferred = 0;

  for (const job of ready) {
    if (job.attempts >= job.max_attempts) {
      deferred++;
      continue;
    }

    // Skip if a newer complete analysis already covers this content hash.
    const { data: analysis } = await admin
      .from("journal_analyses")
      .select("id")
      .eq("entry_id", job.entry_id)
      .eq("content_hash", job.input_hash)
      .eq("status", "complete")
      .maybeSingle();
    if (analysis) {
      await admin.from("life_processing")
        .update({ status: "complete", completed_at: new Date().toISOString() })
        .eq("id", job.id)
        .neq("status", "complete");
      processed++;
      continue;
    }

    const result = await lifeAnalyze(admin, userId, { entryId: job.entry_id }, req);
    if (result instanceof Response && result.status === 400) {
      // crisis_support_preferred is a terminal state, not a retry.
      deferred++;
      continue;
    }
    if (result instanceof Response) {
      deferred++;
      continue;
    }
    processed++;
  }

  return { processed, deferred, pending: Math.max(0, ready.length - processed), schemaReady: true };
}

// ================================================================
// Helpers
// ================================================================

/**
 * Persist every derived row for one analysis: segments, emotions, thoughts,
 * themes + entry links, connections, and a supported insight. Previously
 * derived rows for the entry are cleared first so re-analysis (version-aware)
 * cannot accumulate duplicates.
 */
async function persistAnalysisDerived(admin: any, userId: string, entryId: string, payload: any) {
  if (!entryId) return; // content-only analyses have no entry to attach rows to
  await Promise.all([
    admin.from("journal_segments").delete().eq("entry_id", entryId).eq("user_id", userId),
    admin.from("journal_emotional_signals").delete().eq("entry_id", entryId).eq("user_id", userId),
    admin.from("journal_thoughts").delete().eq("entry_id", entryId).eq("user_id", userId),
    admin.from("journal_entry_themes").delete().eq("entry_id", entryId),
  ]);

  if (payload.segments?.length > 0) {
    await admin.from("journal_segments").insert(payload.segments.map((s: any, i: number) => ({
      entry_id: entryId,
      user_id: userId,
      position: i,
      title: s.title,
      summary: s.summary,
      excerpt: s.excerpt,
      confidence: s.confidence,
    })));
  }

  if (payload.emotions?.length > 0) {
    await admin.from("journal_emotional_signals").insert(payload.emotions.map((e: any) => ({
      entry_id: entryId,
      user_id: userId,
      segment_id: null,
      emotion: e.emotion,
      family: e.family,
      confidence: e.confidence,
      evidence: e.evidence,
      source: "ai",
      user_state: "unreviewed",
    })));
  }

  if (payload.thoughts?.length > 0) {
    await admin.from("journal_thoughts").insert(payload.thoughts.map((t: any) => ({
      entry_id: entryId,
      user_id: userId,
      segment_id: null,
      kind: t.kind,
      text: t.text,
      evidence: t.evidence,
      confidence: t.confidence,
      source: "ai",
      user_state: "unreviewed",
    })));
  }

  for (const th of payload.themes || []) {
    const slug = th.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const { data: existingTheme } = await admin
      .from("journal_themes")
      .select("id, entry_count")
      .eq("user_id", userId)
      .eq("slug", slug)
      .maybeSingle();

    let themeId: string;
    if (existingTheme) {
      await admin
        .from("journal_themes")
        .update({ entry_count: existingTheme.entry_count + 1, last_seen_at: new Date().toISOString() })
        .eq("id", existingTheme.id);
      themeId = existingTheme.id;
    } else {
      const { data: newTheme } = await admin
        .from("journal_themes")
        .insert({ user_id: userId, name: th.name, slug, description: th.description, confidence: th.confidence })
        .select("id")
        .single();
      themeId = newTheme!.id;
    }
    await admin.from("journal_entry_themes").upsert({ entry_id: entryId, theme_id: themeId, confidence: th.confidence });
  }

  if (payload.connections?.length > 0) {
    await admin.from("journal_connections").upsert(payload.connections.map((c: any) => ({
      user_id: userId,
      from_type: "entry",
      from_id: entryId,
      to_type: "entry",
      to_id: c.entry_id,
      relation: c.relation,
      confidence: c.confidence,
      explanation: c.explanation,
      provenance: "ai",
      user_state: "unreviewed",
    })), { onConflict: "from_type,from_id,to_type,to_id,relation" });
  }

  if (payload.insight?.supported) {
    await admin.from("journal_insights").insert({
      user_id: userId,
      theme_id: null,
      statement: payload.insight.statement,
      explanation: payload.insight.explanation,
      supporting_entry_ids: payload.insight.supporting_entry_ids,
      entry_count: payload.insight.supporting_entry_ids.length,
      status: "active",
    });
  }
}

/** Record a failed attempt so the UI shows an honest error + retry, not a spinner. */
async function persistAnalysisFailure(admin: any, userId: string, entryId: string, existingAnalysis: any, contentHash: string, error: string, message: string) {
  if (!entryId) return;
  await admin
    .from("journal_analyses")
    .upsert({
      entry_id: entryId,
      user_id: userId,
      status: "failed",
      version: (existingAnalysis?.version ?? 0) + 1,
      content_hash: contentHash,
      error: message,
      model: null,
    }, { onConflict: "entry_id" });
  console.error(`[journal-analyze] failed (${error}):`, message);
}

// ── Deterministic surface-level fallback ────────────────────────
// Mirrors the client-side lexicons (emotionLexicon / thoughtLexicon) so the
// degraded pass is real deterministic processing, never an invented reading.
// It segments the actual text and quotes the words that triggered a signal.

const DET_NEGATION = ["not ", "no ", "never ", "isn't ", "wasn't ", "don't ", "didn't ", "can't ", "couldn't ", "without "];

const DET_EMOTIONS: Array<{ emotion: string; family: string; weight: number; markers: string[] }> = [
  { emotion: "Anxiety", family: "fear", weight: 0.45, markers: ["anxious", "anxiety", "worried", "worry", "nervous", "uneasy", "on edge", "dread", "restless", "tense"] },
  { emotion: "Fear", family: "fear", weight: 0.5, markers: ["afraid", "scared", "fear", "frightened", "terrified"] },
  { emotion: "Insecurity", family: "fear", weight: 0.4, markers: ["insecure", "not enough", "not good enough", "self-doubt", "doubting myself"] },
  { emotion: "Overwhelm", family: "fear", weight: 0.45, markers: ["overwhelmed", "overwhelming", "too much", "drowning", "can't keep up", "cannot keep up"] },
  { emotion: "Sadness", family: "sadness", weight: 0.5, markers: ["sad", "sadness", "down", "low", "heavy", "grief", "grieving", "heartbroken"] },
  { emotion: "Loneliness", family: "sadness", weight: 0.45, markers: ["lonely", "loneliness", "alone", "isolated", "no one", "nobody", "disconnected", "left out"] },
  { emotion: "Disappointment", family: "sadness", weight: 0.4, markers: ["disappointed", "disappointing", "let down", "fell short"] },
  { emotion: "Guilt", family: "sadness", weight: 0.4, markers: ["guilty", "guilt", "my fault", "blame myself", "ashamed", "shame"] },
  { emotion: "Anger", family: "anger", weight: 0.5, markers: ["angry", "anger", "furious", "mad", "rage", "irritated", "annoyed", "frustrated", "frustration"] },
  { emotion: "Resentment", family: "anger", weight: 0.4, markers: ["resent", "resentful", "bitter", "unfair", "not fair"] },
  { emotion: "Joy", family: "joy", weight: 0.5, markers: ["joy", "joyful", "happy", "happiness", "delight", "elated", "glad", "wonderful", "alive"] },
  { emotion: "Excitement", family: "joy", weight: 0.45, markers: ["excited", "exciting", "excitement", "thrilled", "energized", "eager", "looking forward"] },
  { emotion: "Gratitude", family: "joy", weight: 0.45, markers: ["grateful", "gratitude", "thankful", "thanks", "appreciate", "blessed"] },
  { emotion: "Love", family: "joy", weight: 0.45, markers: ["love", "loving", "adore", "tender", "affection"] },
  { emotion: "Pride", family: "joy", weight: 0.4, markers: ["proud", "pride", "accomplished", "achievement"] },
  { emotion: "Hope", family: "joy", weight: 0.4, markers: ["hope", "hopeful", "optimistic", "possibility"] },
  { emotion: "Peace", family: "calm", weight: 0.45, markers: ["peace", "peaceful", "calm", "still", "stillness", "serene", "settled", "at ease", "relaxed"] },
  { emotion: "Contentment", family: "calm", weight: 0.4, markers: ["content", "contentment", "satisfied", "fulfilled"] },
  { emotion: "Confusion", family: "confusion", weight: 0.45, markers: ["confused", "confusion", "unclear", "don't know", "do not know", "lost", "torn", "uncertain", "unsure"] },
  { emotion: "Surprise", family: "confusion", weight: 0.35, markers: ["surprised", "surprise", "unexpected", "didn't expect", "did not expect", "struck me"] },
  { emotion: "Comparison", family: "mixed", weight: 0.4, markers: ["compared", "comparing", "comparison", "behind", "ahead of me", "falling behind", "everyone else", "keeping up"] },
  { emotion: "Longing", family: "mixed", weight: 0.4, markers: ["longing", "yearn", "yearning", "wish", "wanting", "miss", "craving"] },
  { emotion: "Nostalgia", family: "mixed", weight: 0.35, markers: ["nostalgia", "nostalgic", "used to", "remember when", "the old days"] },
  { emotion: "Envy", family: "mixed", weight: 0.4, markers: ["envious", "envy", "jealous", "jealousy"] },
  { emotion: "Determination", family: "mixed", weight: 0.4, markers: ["determined", "determination", "resolved", "committed", "keep going"] },
];

const DET_THOUGHTS: Array<{ kind: string; label: string; description: string; weight: number; markers: string[] }> = [
  { kind: "comparison", label: "Comparison", description: "Measuring yourself against someone else's path, pace, or progress.", weight: 0.45, markers: ["compared", "comparing", "comparison", "ahead of me", "falling behind", "behind everyone", "everyone else", "everyone seems", "keeping up with", "better than me", "worse than me", "by now i", "at my age", "their timeline"] },
  { kind: "expectation", label: "Expectation", description: "An unspoken 'should' about how life, or you, ought to be.", weight: 0.45, markers: ["should", "ought to", "supposed to", "expected to", "i expected", "was supposed", "if only i", "i need to"] },
  { kind: "self_talk", label: "Self-talk", description: "The inner voice speaking — how you talk to yourself about yourself.", weight: 0.4, markers: ["i'm not", "i am not", "i always", "i never", "i can't", "i cannot", "i keep", "why do i", "what is wrong with me", "i failed", "i mess up", "i don't deserve"] },
  { kind: "assumption", label: "Assumption", description: "Something treated as fact without direct evidence.", weight: 0.4, markers: ["they think", "they probably", "they must", "everyone thinks", "people think", "assume", "they don't care", "they don't understand"] },
  { kind: "internal_conflict", label: "Internal conflict", description: "Two parts of you pulling in different directions.", weight: 0.4, markers: ["part of me", "on one hand", "on the other hand", "i want to but", "i know i should but", "torn between", "conflicted", "but somehow", "yet i"] },
  { kind: "recurring_question", label: "Recurring question", description: "A question that keeps returning without an answer.", weight: 0.4, markers: ["why do i", "why am i", "why did i", "what is wrong", "what am i", "who am i", "when will i", "how do i", "i wonder"] },
  { kind: "repeated", label: "Repeated thought", description: "The same thought appearing again — the mind replaying something.", weight: 0.35, markers: ["again", "kept thinking", "keep thinking", "keeps coming back", "over and over", "again and again", "same thought", "on my mind", "couldn't stop thinking", "could not stop thinking", "replaying", "circling"] },
  { kind: "narrative", label: "Mental narrative", description: "A story you tell about yourself or your life.", weight: 0.35, markers: ["the story", "my story", "i tell myself", "i've always", "i have always", "that's just who i am", "i'm the kind of", "everyone knows", "my whole life"] },
];

function detSignalWindow(lower: string, idx: number, marker: string, radius: number): string {
  const start = Math.max(0, idx - radius);
  const end = Math.min(lower.length, idx + marker.length + radius);
  return lower.slice(start, end).trim();
}

function detEmotionToMethod(family: string): { method_id: string; family: string } {
  if (family === "fear") return { method_id: "explore_fear", family: "emotional" };
  if (family === "sadness") return { method_id: "explore_sadness", family: "emotional" };
  if (family === "anger") return { method_id: "understand_anger", family: "emotional" };
  if (family === "joy") return { method_id: "explore_gratitude", family: "emotional" };
  if (family === "calm") return { method_id: "explore_peace", family: "emotional" };
  if (family === "confusion") return { method_id: "explore_confusion", family: "emotional" };
  return { method_id: "observe_thought", family: "observation" };
}

function detThoughtToMethod(kind: string): string {
  if (kind === "comparison") return "comparison_loops";
  if (kind === "expectation") return "expectations";
  if (kind === "self_talk") return "inner_critic_dialogue";
  if (kind === "recurring_question") return "who_am_i";
  if (kind === "narrative") return "mental_narratives";
  return "thought_deconstruction";
}

/**
 * Deterministic surface-level analysis. Used only when the AI gateway is
 * unreachable (never for credit/rate-limit failures). Segments come from the
 * user's own paragraph breaks; emotions/thoughts come from marker lexicons
 * with evidence quotes; nothing is interpreted or connected.
 */
function deterministicAnalysis(fullText: string): any {
  const text = fullText.trim();
  const lower = ` ${text.toLowerCase()} `;

  const blocks = text.split(/\n\s*\n|\n/).map((s) => s.trim()).filter((s) => s.length > 0);
  const segments = blocks.slice(0, 12).map((block, i) => {
    const words = block.split(/\s+/).slice(0, 7).join(" ");
    return {
      title: words.length > 64 ? words.slice(0, 61) + "…" : words,
      summary: "",
      excerpt: block.length > 240 ? block.slice(0, 237) + "…" : block,
      confidence: 0.3,
    };
  });

  const emotions: any[] = [];
  for (const def of DET_EMOTIONS) {
    let score = 0;
    let evidence = "";
    for (const marker of def.markers) {
      const idx = lower.indexOf(marker);
      if (idx === -1) continue;
      const before = lower.slice(Math.max(0, idx - 24), idx);
      const negated = DET_NEGATION.some((cue) => before.endsWith(cue));
      score += negated ? def.weight * 0.25 : def.weight;
      if (!evidence) evidence = detSignalWindow(lower, idx, marker, 40);
    }
    if (score > 0) {
      emotions.push({
        emotion: def.emotion,
        family: def.family,
        confidence: Math.min(0.7, Math.round(score * 100) / 100),
        evidence: evidence ? `…${evidence}…` : "",
        segment_position: null,
      });
    }
  }
  emotions.sort((a, b) => b.confidence - a.confidence);

  const thoughts: any[] = [];
  for (const def of DET_THOUGHTS) {
    let score = 0;
    let evidence = "";
    for (const marker of def.markers) {
      const idx = lower.indexOf(marker);
      if (idx === -1) continue;
      const before = lower.slice(Math.max(0, idx - 24), idx);
      const negated = DET_NEGATION.some((cue) => before.endsWith(cue));
      score += negated ? def.weight * 0.25 : def.weight;
      const window = detSignalWindow(lower, idx, marker, 45);
      if (!evidence || window.length < evidence.length) evidence = window;
    }
    if (score > 0) {
      thoughts.push({
        kind: def.kind,
        text: `${def.label} appears here — ${def.description.charAt(0).toLowerCase()}${def.description.slice(1)}.`,
        evidence: evidence ? `…${evidence}…` : def.description,
        confidence: Math.min(0.7, Math.round(score * 100) / 100),
        segment_position: null,
      });
    }
  }
  thoughts.sort((a, b) => b.confidence - a.confidence);

  const exploration_suggestions: any[] = [];
  if (emotions[0]) {
    const mapped = detEmotionToMethod(emotions[0].family);
    exploration_suggestions.push({ method_id: mapped.method_id, family: mapped.family, reason: `The word "${emotions[0].emotion.toLowerCase()}" appeared in your writing — you can sit with it directly.` });
  }
  if (thoughts[0]) {
    exploration_suggestions.push({ method_id: detThoughtToMethod(thoughts[0].kind), family: "cognitive", reason: `${thoughts[0].label} showed up in the words themselves — you can examine it.` });
  }
  exploration_suggestions.push({ method_id: "observe_thought", family: "observation", reason: "You can observe one thought from this entry as it is, without changing it." });

  return {
    summary: "This is a surface-level reading of what you wrote — the deeper understanding layer was unavailable when this ran. Your text is split into its own parts, and the signals below come only from the words themselves. Run the analysis again later for the full reading.",
    segments,
    emotions: emotions.slice(0, 8),
    thoughts: thoughts.slice(0, 8),
    concerns: [],
    uncertainties: [
      "This pass is deterministic: it segments your text and quotes words — it does not interpret meaning.",
      "Connections, themes, and insights were not generated; re-run the analysis for the full pipeline.",
    ],
    themes: [],
    connections: [],
    exploration_suggestions,
    insight: null,
  };
}

async function simpleHash(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

function similarity(a: string, b: string): number {
  const sa = new Set(a.toLowerCase().split(/\s+/).filter((w) => w.length > 3));
  const sb = new Set(b.toLowerCase().split(/\s+/).filter((w) => w.length > 3));
  let inter = 0;
  for (const w of sa) if (sb.has(w)) inter++;
  return inter / Math.max(sa.size, sb.size, 1);
}

// Inline validation (mirrors client-side validateAnalysisPayload)
function validateAnalysisPayload(raw: unknown): { valid: boolean; error?: string; payload: any | null } {
  if (typeof raw !== "object" || raw === null) return { valid: false, error: "expected object", payload: null };
  const obj = raw as Record<string, unknown>;

  const summary = typeof obj.summary === "string" ? obj.summary.trim() : "";
  if (!summary) return { valid: false, error: "missing summary", payload: null };

  const clamp = (x: unknown) => { const n = Number(x); return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0; };
  const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

  const VALID_KINDS = ["repeated","assumption","internal_conflict","expectation","comparison","self_talk","recurring_question","narrative"] as const;
  const VALID_RELATIONS = ["similar_to","followed_by","triggered_by","associated_with","contradicts","evolved_into","revisited_in","explored_through"] as const;
  const VALID_FAMILIES = ["observation","self_inquiry","neti_neti","emotional","cognitive","memory","integration"] as const;

  const segments = (Array.isArray(obj.segments) ? obj.segments.slice(0, 12) : []).map((s: any) => isObj(s) && s.title ? { title: String(s.title).slice(0,120), summary: String(s.summary||"").slice(0,500), excerpt: String(s.excerpt||"").slice(0,800), confidence: clamp(s.confidence) } : null).filter(Boolean);
  const emotions = (Array.isArray(obj.emotions) ? obj.emotions.slice(0, 8) : []).map((e: any) => isObj(e) && e.emotion ? { emotion: String(e.emotion).slice(0,60), family: e.family ? String(e.family).slice(0,40) : null, confidence: clamp(e.confidence), evidence: String(e.evidence||"").slice(0,500), segment_position: typeof e.segment_position === "number" ? Math.trunc(e.segment_position) : null } : null).filter(Boolean);
  const thoughts = (Array.isArray(obj.thoughts) ? obj.thoughts.slice(0, 8) : []).map((t: any) => isObj(t) && t.text ? { kind: VALID_KINDS.includes(t.kind) ? t.kind : "repeated", text: String(t.text).slice(0,300), evidence: String(t.evidence||"").slice(0,500), confidence: clamp(t.confidence), segment_position: typeof t.segment_position === "number" ? Math.trunc(t.segment_position) : null } : null).filter(Boolean);
  const concerns = (Array.isArray(obj.concerns) ? obj.concerns.filter((c: any) => typeof c === "string" && c.trim()).slice(0,6).map((c: any) => c.trim()) : []);
  const uncertainties = (Array.isArray(obj.uncertainties) ? obj.uncertainties.filter((u: any) => typeof u === "string" && u.trim()).slice(0,6).map((u: any) => u.trim()) : []);
  const themes = (Array.isArray(obj.themes) ? obj.themes.slice(0, 8) : []).map((th: any) => isObj(th) && th.name ? { name: String(th.name).slice(0,80), description: String(th.description||"").slice(0,500), confidence: clamp(th.confidence) } : null).filter(Boolean);
  const connections = (Array.isArray(obj.connections) ? obj.connections.slice(0, 6) : []).map((c: any) => isObj(c) && c.entry_id && VALID_RELATIONS.includes(c.relation) ? { entry_id: String(c.entry_id), relation: c.relation, explanation: String(c.explanation||"").slice(0,500), confidence: clamp(c.confidence) } : null).filter(Boolean);
  const exploration_suggestions = (Array.isArray(obj.exploration_suggestions) ? obj.exploration_suggestions : []).map((s: any) => isObj(s) && s.method_id && s.reason && VALID_FAMILIES.includes(s.family) ? { method_id: String(s.method_id).slice(0,80), family: s.family, reason: String(s.reason).slice(0,400) } : null).filter(Boolean);
  let insight = null;
  if (isObj(obj.insight) && obj.insight.supported === true && obj.insight.statement && obj.insight.explanation) {
    const supporting = (Array.isArray(obj.insight.supporting_entry_ids) ? obj.insight.supporting_entry_ids.filter((id: any) => typeof id === "string" && id.trim()) : []).slice(0, 10);
    insight = { supported: true, statement: String(obj.insight.statement).slice(0,600), explanation: String(obj.insight.explanation).slice(0,800), supporting_entry_ids: supporting };
  }

  return { valid: true, payload: { summary, segments, emotions, thoughts, concerns, uncertainties, themes, connections, exploration_suggestions, insight } };
}

// ================================================================
// Main dispatch
// ================================================================
Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "temple-chat";

  if (action === "temple-chat") {
    return successResponse(await templeChat(admin, user.id, body, req));
  }
  if (action === "elder-dialogue") {
    return successResponse(await elderDialogue(admin, user.id, body, req));
  }
  if (action === "mirror-session") {
    return successResponse(await mirrorSession(admin, user.id, body, req));
  }
  if (action === "three-lens-analyzer") {
    return successResponse(await threeLensAnalyzer(admin, user.id, body, req));
  }
  if (action === "reflect-game") {
    return successResponse(await reflectGame(admin, user.id, body, req));
  }
  if (action === "journal-reflect") {
    const result = await journalReflect(admin, user.id, body, req);
    return result instanceof Response ? result : successResponse(result);
  }
  if (action === "ask-life") {
    const result = await askLife(admin, user.id, body, req);
    return result instanceof Response ? result : successResponse(result);
  }
  // V12 new actions
  if (action === "journal-analyze") {
    const result = await journalAnalyze(admin, user.id, body, req);
    return result instanceof Response ? result : successResponse(result);
  }
  if (action === "journal-explore") {
    const result = await journalExplore(admin, user.id, body, req);
    return result instanceof Response ? result : successResponse(result);
  }
  if (action === "journal-insights") {
    const result = await journalInsights(admin, user.id, body, req);
    return result instanceof Response ? result : successResponse(result);
  }

  // LIFE V1 — personal life intelligence pipeline
  if (action === "life-analyze") {
    const result = await lifeAnalyze(admin, user.id, body, req);
    return result instanceof Response ? result : successResponse(result);
  }

  // LIFE V1 — async queue processor: retries failed analyses with backoff.
  if (action === "life-process") {
    const result = await lifeProcess(admin, user.id, body, req);
    return result instanceof Response ? result : successResponse(result);
  }

  return failureResponse(`Unknown action: ${action}`, 400);
}));