// MEMORY-ENGINE: Unified memory operations
// Merges: memory, memory-consolidate, memory-extract, build-long-term-memory, 
// consolidate-memory-thread, synthesize-daily-memory, recall-memory, embed-memory
import { createClient } from "npm:@supabase/supabase-js@2";
import { embedText } from "../_shared/embedding.ts";
import { embedText as embedTextLTM } from "../_shared/long-term-memory.ts";
import { aiGatewayFetchWithLang } from "../_shared/ai-config.ts";
import { computeChargedPaise } from "../_shared/ai-pricing.ts";
import { withMiddleware, successResponse, failureResponse } from "../_shared/middleware.ts";
import { getUserContext } from "../_shared/user-context.ts";
import { corsHeaders } from "../_shared/cors.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY")!;
const CRON_SECRET = Deno.env.get("CRON_SECRET")!;

import { meterAndCharge } from "../_shared/ai-billing.ts";

async function callGroq(prompt: string): Promise<{ content: string | null; usage: any }> {
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content:
            "You are an inner-witness AI. Read the user's day and write a single, intimate 3-sentence reflection in second person ('you'). No headings. No lists. No platitudes. Notice what shifted. Name the emotional texture. End with one quiet observation, not a prescription.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.6,
      max_tokens: 220,
    }),
  });
  if (!r.ok) {
    console.error("groq fail", r.status, await r.text());
    return { content: null, usage: null };
  }
  const j = await r.json();
  return { content: j?.choices?.[0]?.message?.content?.trim() ?? null, usage: j?.usage ?? null };
}

async function checkCredits(admin: any, userId: string, minBalance: number) {
  const { data } = await admin.rpc("check_credit_balance", { p_user_id: userId, p_min_balance: minBalance });
  return data?.sufficient;
}

async function deductCredits(admin: any, userId: string, amount: number, description: string) {
  await admin.rpc("check_and_deduct_credits", { p_user_id: userId, p_amount: amount, p_description: description });
}

async function logUsage(admin: any, userId: string, fnName: string, model: string, inputTokens: number, outputTokens: number, totalTokens: number, costPaise: number, chargedPaise: number, status: string, errorMessage?: string) {
  await admin.from("ai_usage_log").insert({
    user_id: userId, function_name: fnName, model,
    input_tokens: inputTokens, output_tokens: outputTokens, total_tokens: totalTokens,
    estimated_cost_paise: costPaise, charged_paise: chargedPaise, status, error_message: errorMessage,
  });
}

async function buildMemoryBlock(admin: any, userId: string, queryText: string, activeLoops: string[], minDaysAgo = 1, matchCount = 8) {
  if (!userId || !queryText) return "";
  try {
    const queryEmbedding = await embedTextLTM(queryText);
    if (!queryEmbedding) return "";

    const { data: memories } = await admin.rpc("match_user_memories", {
      p_user_id: userId,
      p_query_embedding: queryEmbedding as any,
      p_match_count: matchCount,
      p_min_days_ago: minDaysAgo,
    });

    let loopCallback = "";
    if (activeLoops.length > 0) {
      const topLoop = activeLoops[0];
      const { data: loopCount } = await admin.rpc("count_loop_occurrences", {
        p_user_id: userId,
        p_loop_id: topLoop,
        p_days: 60,
      });
      const count = Number(loopCount?.[0]?.total_count ?? 0);
      if (count >= 3) {
        const { data: firstOccurrence } = await admin
          .from("loop_attributions")
          .select("created_at")
          .eq("user_id", userId)
          .eq("loop_id", topLoop)
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle();
        loopCallback = `\nLOOP RECURRENCE: This is the ${count}th time the pattern "${topLoop}" has surfaced in 60 days (first noticed ${firstOccurrence?.created_at?.slice(0, 10) || "recently"}).`;
      }
    }

    const { data: recentSynthesis } = await admin
      .from("daily_memory_synthesis")
      .select("summary, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(2);

    let yesterdayBlock = "";
    if (recentSynthesis?.length) {
      yesterdayBlock = `\nYESTERDAY'S SYNTHESIS: "${recentSynthesis[0].summary}"`;
    }

    const memoryParts: string[] = [];
    if (memories?.length) {
      memoryParts.push("RELEVANT MEMORIES (semantic recall):");
      for (const mem of memories.slice(0, 3)) {
        const ageDays = Math.floor((Date.now() - new Date(mem.created_at).getTime()) / 86400000);
        if (ageDays >= 7) {
          await admin.from("ai_callback_log").insert({
            user_id: userId,
            referenced_memory_id: mem.id,
            referenced_date: String(mem.created_at ?? "").slice(0, 10) || null,
            days_ago: ageDays,
            callback_text: String(mem.content ?? "").slice(0, 280),
          });
        }
        memoryParts.push(`  - ${mem.content.slice(0, 300)} (${ageDays}d ago)`);
      }
    }
    if (loopCallback) memoryParts.push(loopCallback);
    if (yesterdayBlock) memoryParts.push(yesterdayBlock);

    return memoryParts.length > 0
      ? memoryParts.join("\n") + "\n\nINSTRUCTION: At most ONE callback per reply. Phrase it like a friend who remembers, not a system that logs. Example: \"Three weeks ago you wrote about your father — is this the same ache?\""
      : "";
  } catch (error) {
    console.error("[memory-engine] buildMemoryBlock Error:", error);
    return "";
  }
}

async function synthesizeDaily(admin: any, userId: string, dateStr: string) {
  const dayStart = `${dateStr}T00:00:00Z`;
  const dayEnd = `${dateStr}T23:59:59Z`;

  const { data: existing } = await admin
    .from("daily_memory_synthesis")
    .select("id")
    .eq("user_id", userId)
    .eq("synthesis_date", dateStr)
    .maybeSingle();
  if (existing?.id) return { userId, status: "skip_exists" };

  const [journalsRes, sessionsRes, reflectionsRes, signalsRes] = await Promise.all([
    admin.from("journal_entries").select("title, content, mood, tags").eq("user_id", userId).gte("created_at", dayStart).lte("created_at", dayEnd),
    admin.from("sessions").select("type, time_slot, summary").eq("user_id", userId).gte("created_at", dayStart).lte("created_at", dayEnd),
    admin.from("evening_reflections").select("mood, energy, gratitudes, highlights, challenges, lessons").eq("user_id", userId).eq("reflection_date", dateStr).maybeSingle(),
    admin.from("consciousness_signals").select("loop_id, content, signal_type").eq("user_id", userId).gte("created_at", dayStart).lte("created_at", dayEnd).limit(40),
  ]);

  const journals = journalsRes.data ?? [];
  const sessions = sessionsRes.data ?? [];
  const reflection = reflectionsRes.data ?? null;
  const signals = signalsRes.data ?? [];

  if (journals.length + sessions.length + (reflection ? 1 : 0) + signals.length === 0) {
    return { userId, status: "skip_no_signal" };
  }

  const lines: string[] = [];
  if (journals.length) {
    lines.push("JOURNALS:");
    for (const j of journals.slice(0, 6)) {
      lines.push(`- (${j.mood ?? "—"}) ${(j.title ? j.title + ": " : "") + (j.content ?? "").slice(0, 280)}`);
    }
  }
  if (sessions.length) {
    lines.push("SESSIONS:");
    for (const s of sessions.slice(0, 6)) {
      lines.push(`- [${s.time_slot ?? "?"}] ${s.type}: ${(s.summary ?? "").slice(0, 200)}`);
    }
  }
  if (reflection) {
    lines.push("EVENING:");
    lines.push(`- mood=${reflection.mood} energy=${reflection.energy}`);
    if (reflection.highlights) lines.push(`- highlights: ${String(reflection.highlights).slice(0, 220)}`);
    if (reflection.challenges) lines.push(`- challenges: ${String(reflection.challenges).slice(0, 220)}`);
    if (reflection.lessons) lines.push(`- lessons: ${String(reflection.lessons).slice(0, 220)}`);
  }
  const loopsTouched = Array.from(new Set(signals.map((s: any) => s.loop_id).filter(Boolean))).slice(0, 12);
  if (loopsTouched.length) lines.push(`LOOPS_TOUCHED: ${loopsTouched.join(", ")}`);

  const prompt = lines.join("\n");
  const groq = await callGroq(prompt);
  const summary = groq.content;
  if (!summary) return { userId, status: "skip_no_summary" };
  await meterAndCharge({
    admin,
    userId,
    functionName: "memory-engine:synthesize-daily",
    model: "llama-3.3-70b-versatile",
    servedModel: "llama-3.3-70b-versatile",
    provider: "groq",
    response: { usage: groq.usage },
    fallbackInputText: prompt,
    fallbackOutputText: summary,
  });

  const tagThemes = Array.from(new Set(journals.flatMap((j: any) => j.tags ?? []).filter(Boolean))).slice(0, 6);
  const keyThemes = Array.from(new Set([...loopsTouched, ...tagThemes])).slice(0, 8);
  const moodSignal = reflection?.mood ?? journals[0]?.mood ?? null;

  const { data: ins, error: insErr } = await admin
    .from("daily_memory_synthesis")
    .insert({
      user_id: userId,
      synthesis_date: dateStr,
      summary,
      key_themes: keyThemes,
      loops_touched: loopsTouched,
      mood_signal: moodSignal,
      source_counts: {
        journals: journals.length,
        sessions: sessions.length,
        signals: signals.length,
        evening_reflection: reflection ? 1 : 0,
      },
    })
    .select("id")
    .single();
  if (insErr) return { userId, status: "error", error: insErr.message };

  const embedding = await embedTextLTM(summary);
  await admin.from("user_memory_vectors").insert({
    user_id: userId,
    source_type: "synthesis",
    source_id: ins?.id ?? null,
    content: summary,
    embedding: embedding as any,
    tags: keyThemes,
    loop_ids: loopsTouched,
  });

  return { userId, status: "ok", id: ins?.id, summary };
}

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;
  const body = await req.json().catch(() => ({}));
  const action = body.action || "build-block";

  if (action === "build-block") {
    return successResponse({ 
      ok: true, 
      memoryBlock: await buildMemoryBlock(admin, user.id, body.queryText, body.activeLoops || [], body.minDaysAgo, body.matchCount) 
    });
  }

  if (action === "consolidate") {
    if (!await checkCredits(admin, user.id, 50)) {
      return failureResponse("insufficient_credits", 402);
    }

    await admin.rpc("decay_memories", { p_user_id: user.id });

    const { data: memories } = await admin
      .from("guru_memory")
      .select("id, content, importance, category, tags, emotional_tone, dimension_relevant, linked_loops, created_at, decay_factor")
      .eq("user_id", user.id)
      .eq("is_consolidated", false)
      .is("consolidated_into", null)
      .order("created_at", { ascending: false })
      .limit(100);

    if (!memories || memories.length < 3) {
      return successResponse({ consolidated: 0, patterns: 0, decayed: true });
    }

    const memorySummary = memories.map((m, i) => 
      `[${i}] (${m.category}, imp:${m.importance}) ${m.content}`
    ).join("\n");

    const aiResp = await aiGatewayFetchWithLang(req, {
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: `You are a memory consolidation system. Analyze these memories and:
1. Find groups of similar/duplicate memories that should be merged (same insight said differently)
2. Detect recurring cross-session patterns (themes that appear 3+ times)
Be precise with indices. Only merge truly redundant memories.`,
        },
        {
          role: "user",
          content: `Analyze these ${memories.length} memories:\n\n${memorySummary}`,
        },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "consolidate_and_detect",
            description: "Return consolidation groups and detected patterns",
            parameters: {
              type: "object",
              properties: {
                merge_groups: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      indices: { type: "array", items: { type: "integer" }, description: "Indices of memories to merge" },
                      merged_content: { type: "string", description: "Single consolidated insight combining the duplicates" },
                      merged_importance: { type: "integer", description: "Importance of the consolidated memory (take the highest)" },
                      merged_category: { type: "string", enum: ["breakthrough", "pattern", "trigger", "milestone", "insight", "struggle"] },
                    },
                    required: ["indices", "merged_content", "merged_importance", "merged_category"],
                    additionalProperties: false,
                  },
                  description: "Groups of duplicate/similar memories to merge. Each group has 2+ memories.",
                },
                detected_patterns: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      pattern_name: { type: "string", description: "Short name for the pattern (e.g., 'Recurring anger in relationships')" },
                      description: { type: "string", description: "2-3 sentence description of the pattern and its significance" },
                      memory_indices: { type: "array", items: { type: "integer" }, description: "Indices of memories that form this pattern" },
                      dimension: { type: "string", enum: ["thought", "emotion", "body", "awareness"] },
                      emotional_trend: { type: "string", enum: ["improving", "stable", "worsening", "fluctuating"] },
                      significance: { type: "string", enum: ["emerging", "established", "critical", "resolving"] },
                      linked_loops: { type: "array", items: { type: "string" }, description: "Related loops if any" },
                    },
                    required: ["pattern_name", "description", "memory_indices", "dimension", "emotional_trend", "significance"],
                    additionalProperties: false,
                  },
                  description: "Cross-session patterns detected from 3+ related memories",
                },
              },
              required: ["merge_groups", "detected_patterns"],
              additionalProperties: false,
            },
          },
        },
      ],
      tool_choice: { type: "function", function: { name: "consolidate_and_detect" } },
    });

    if (!aiResp.ok) {
      return failureResponse("AI analysis failed", 500);
    }

    const aiData = await aiResp.json();
    const usage = aiData?.usage || {};
    const inputTokens = usage.prompt_tokens || 500;
    const outputTokens = usage.completion_tokens || 300;
    const totalTokens = inputTokens + outputTokens;
    const charge = computeChargedPaise("tier:fast", inputTokens, outputTokens);

    await deductCredits(admin, user.id, charge.chargedPaise, `Memory consolidation (${totalTokens} tokens)`);
    await logUsage(admin, user.id, "memory-engine", "llama-3.1-8b-instant", inputTokens, outputTokens, totalTokens, charge.estimatedCostPaise, charge.chargedPaise, "success");

    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      return successResponse({ consolidated: 0, patterns: 0 });
    }

    const result = JSON.parse(toolCall.function.arguments);
    let consolidatedCount = 0;
    let patternsCount = 0;

    for (const group of (result.merge_groups || [])) {
      if (!group.indices || group.indices.length < 2) continue;
      const validIndices = group.indices.filter((i: number) => i >= 0 && i < memories.length);
      if (validIndices.length < 2) continue;

      const groupMemories = validIndices.map((i: number) => memories[i]);
      const keepMemory = groupMemories[0];

      await admin.from("guru_memory").update({
        content: group.merged_content,
        importance: Math.min(10, group.merged_importance),
        category: group.merged_category,
        linked_memory_ids: groupMemories.slice(1).map((m: any) => m.id),
        decay_factor: 1.0,
      }).eq("id", keepMemory.id);

      for (const m of groupMemories.slice(1)) {
        await admin.from("guru_memory").update({
          consolidated_into: keepMemory.id,
          is_consolidated: true,
        }).eq("id", m.id);
      }
      consolidatedCount += groupMemories.length - 1;
    }

    for (const pattern of (result.detected_patterns || [])) {
      const memoryIds = (pattern.memory_indices || [])
        .filter((i: number) => i >= 0 && i < memories.length)
        .map((i: number) => memories[i].id);

      if (memoryIds.length < 2) continue;

      const { data: existing } = await admin
        .from("memory_patterns")
        .select("id, frequency, memory_ids")
        .eq("user_id", user.id)
        .eq("pattern_name", pattern.pattern_name)
        .single();

      if (existing) {
        const allMemoryIds = [...new Set([...(existing.memory_ids || []), ...memoryIds])];
        await admin.from("memory_patterns").update({
          frequency: allMemoryIds.length,
          memory_ids: allMemoryIds,
          last_seen_at: new Date().toISOString(),
          emotional_trend: pattern.emotional_trend,
          significance: pattern.significance,
          updated_at: new Date().toISOString(),
        }).eq("id", existing.id);
      } else {
        await admin.from("memory_patterns").insert({
          user_id: user.id,
          pattern_name: pattern.pattern_name,
          description: pattern.description,
          frequency: memoryIds.length,
          memory_ids: memoryIds,
          dimension: pattern.dimension,
          linked_loops: pattern.linked_loops || [],
          emotional_trend: pattern.emotional_trend,
          significance: pattern.significance,
        });
      }

      for (const memId of memoryIds) {
        await admin.from("guru_memory").update({
          pattern_cluster: pattern.pattern_name,
        }).eq("id", memId);
      }
      patternsCount++;
    }

    return successResponse({ consolidated: consolidatedCount, patterns: patternsCount, totalMemories: memories.length, decayed: true });
  }

  if (action === "extract") {
    const { text, sourceType, sourceId } = body;
    if (!text || text.length < 30) {
      return successResponse({ skipped: true, reason: "Text too short" });
    }

    if (!await checkCredits(admin, user.id, 50)) {
      return failureResponse("insufficient_credits", 402);
    }

    const aiResp = await aiGatewayFetchWithLang(req, {
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: `You are a consciousness insight extractor for HOPE. Analyze text from mindfulness sessions and journals. Extract the most meaningful insights — breakthroughs, recurring patterns, emotional triggers, milestones, or key learnings. Be concise and precise. Focus on what would be useful to remember weeks or months later.

Categorize memories into DEPTH LAYERS:
- "surface": daily insights, routine observations, current-state reflections
- "karmic": repeating life patterns, recurring relationship cycles, déjà vu themes, patterns that keep showing up across different life areas
- "ancestral": family-inherited patterns, generational beliefs, parental conditioning, cultural programming
- "evolutionary": breakthrough moments, before/after shifts, consciousness level changes, fundamental identity shifts
- "somatic": body-stored memories, tension patterns, physical sensations linked to emotions, breath signatures, trauma held in the body`,
        },
        {
          role: "user",
          content: `Analyze this ${sourceType === "journal" ? "journal entry" : "guide session conversation"} and extract the key insight:\n\n${text.slice(0, 3000)}`,
        },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "store_memory",
            description: "Store a distilled memory insight",
            parameters: {
              type: "object",
              properties: {
                content: { type: "string", description: "2-3 sentence distilled insight — the core learning or observation worth remembering" },
                importance: { type: "integer", description: "1-10 importance score. 1-3: routine observations. 4-6: meaningful patterns. 7-8: significant breakthroughs. 9-10: life-changing realizations." },
                category: { type: "string", enum: ["breakthrough", "pattern", "trigger", "milestone", "insight", "struggle"], description: "Type of memory" },
                tags: { type: "array", items: { type: "string" }, description: "2-5 relevant tags (e.g., 'self-compassion', 'anger', 'meditation', 'body-awareness')" },
                emotional_tone: { type: "string", enum: ["peaceful", "curious", "vulnerable", "joyful", "heavy", "anxious", "neutral", "hopeful", "frustrated"], description: "Dominant emotional tone" },
                dimension_relevant: { type: "string", enum: ["thought", "emotion", "body", "awareness"], description: "Most relevant consciousness dimension" },
                linked_loops: { type: "array", items: { type: "string" }, description: "Any detected loops: origin_loop, worth_loop, safety_loop, power_loop, connection_loop, identity_loop, compulsion_loop. Empty if none." },
                memory_layer: { type: "string", enum: ["surface", "karmic", "ancestral", "evolutionary", "somatic"], description: "Depth layer: surface (daily), karmic (repeating patterns), ancestral (family/generational), evolutionary (breakthroughs), somatic (body-stored)" },
              },
              required: ["content", "importance", "category", "tags", "emotional_tone", "dimension_relevant", "memory_layer"],
              additionalProperties: false,
            },
          },
        },
      ],
      tool_choice: { type: "function", function: { name: "store_memory" } },
    });

    if (!aiResp.ok) {
      const errText = await aiResp.text();
      await logUsage(admin, user.id, "memory-engine", "llama-3.1-8b-instant", 0, 0, 0, 0, 0, "error", `AI error: ${aiResp.status}`);
      if (aiResp.status === 429) return failureResponse("Rate limited", 429);
      return failureResponse("AI extraction failed", 500);
    }

    const aiData = await aiResp.json();
    const usage = aiData.usage || {};
    const inputTokens = usage.prompt_tokens || Math.ceil(text.length / 4);
    const outputTokens = usage.completion_tokens || 100;
    const totalTokens = inputTokens + outputTokens;
    const charge = computeChargedPaise("tier:fast", inputTokens, outputTokens);

    await deductCredits(admin, user.id, charge.chargedPaise, `Memory extraction (${totalTokens} tokens)`);
    await logUsage(admin, user.id, "memory-engine", "llama-3.1-8b-instant", inputTokens, outputTokens, totalTokens, charge.estimatedCostPaise, charge.chargedPaise, "success");

    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      return successResponse({ skipped: true, reason: "No insight extracted" });
    }

    const memory = JSON.parse(toolCall.function.arguments);
    if (memory.importance <= 2) {
      return successResponse({ skipped: true, reason: "Low importance" });
    }

    const { data: stored, error: insertError } = await admin
      .from("guru_memory")
      .insert({
        user_id: user.id,
        source_type: sourceType || "session",
        source_id: sourceId || null,
        content: memory.content,
        importance: Math.min(10, Math.max(1, memory.importance)),
        category: memory.category || "insight",
        tags: memory.tags || [],
        emotional_tone: memory.emotional_tone || "neutral",
        dimension_relevant: memory.dimension_relevant || "awareness",
        linked_loops: memory.linked_loops || [],
        memory_layer: memory.memory_layer || "surface",
      })
      .select("id")
      .single();

    if (insertError) return failureResponse("Failed to store memory", 500);

    // Auto-consolidate every 5th memory
    const { count } = await admin
      .from("guru_memory")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_consolidated", false);

    if (count && count % 5 === 0) {
      fetch(`${SUPABASE_URL}/functions/v1/memory-engine`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: req.headers.get("Authorization")! },
        body: JSON.stringify({ action: "consolidate" }),
      }).catch(() => {});
    }

    return successResponse({ success: true, memoryId: stored?.id, importance: memory.importance, category: memory.category });
  }

  if (action === "synthesize-daily") {
    const dateStr = body.date ?? new Date().toISOString().slice(0, 10);
    const authHeader = req.headers.get("Authorization") ?? "";
    const cronSecret = req.headers.get("x-cron-secret") ?? "";
    const isServiceRole = authHeader.includes(SERVICE_ROLE);
    const isCronSecret = !!CRON_SECRET && cronSecret === CRON_SECRET;

    if (isServiceRole || isCronSecret) {
      const dayStart = `${dateStr}T00:00:00Z`;
      const dayEnd = `${dateStr}T23:59:59Z`;
      const { data: activeUsers } = await admin
        .from("sessions")
        .select("user_id")
        .gte("created_at", dayStart)
        .lte("created_at", dayEnd);
      const ids = Array.from(new Set((activeUsers ?? []).map((r: any) => r.user_id)));
      const results: any[] = [];
      for (const uid of ids) {
        try {
          results.push(await synthesizeDaily(admin, uid, dateStr));
        } catch (e: any) {
          results.push({ userId: uid, status: "error", error: e?.message });
        }
      }
      return successResponse({ ok: true, mode: "cron", count: results.length, results });
    }

    const res = await synthesizeDaily(admin, user.id, dateStr);
    return successResponse({ ok: true, mode: "user", result: res });
  }

  if (action === "consolidate-thread") {
    const userCtx = await getUserContext(
      createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: req.headers.get("Authorization")! } } }),
      user.id,
      {}
    );
    const memBlock = await buildMemoryBlock(admin, user.id, "patterns threads", userCtx.recentLoopIds).catch(() => '');
    const sys = "You are a careful memory consolidator. Suggest 1-2 candidate Open Threads. Treat inferences as HYPOTHESES. Return ONLY JSON: {\"candidates\":[{\"question\":\"string\",\"evidence\":[\"string\"],\"confidence\":0.5,\"reason\":\"string\"}]}";
    const userMsg = 'GOALS:' + JSON.stringify(userCtx.personalization?.goals || []) + '\nOBS:' + JSON.stringify(userCtx.personalization?.confirmedObservations?.slice(0,10) || []) + '\nMEM:' + memBlock;
    const r = await aiGatewayFetchWithLang(req, { model: 'tier:fast', messages: [{ role: 'system', content: sys }, { role: 'user', content: userMsg }], response_format: { type: 'json_object' } }, {}, { admin, userId: user.id, functionName: 'memory-engine', aiMode: userCtx.identity.aiMode === 'premium' ? 'premium' : 'fast' });
    if (!r.ok) return successResponse({ ok: true, candidates: [] });
    const j = await r.json();
    let parsed: any = null;
    try { parsed = JSON.parse(j?.choices?.[0]?.message?.content || '{}'); } catch {}
    return successResponse({ ok: true, candidates: parsed?.candidates ?? [] });
  }

  if (action === "recall") {
    const { query, limit = 10, minImportance = 1 } = body;
    const queryEmbedding = await embedTextLTM(query);
    if (!queryEmbedding) return successResponse({ memories: [] });

    const { data: memories } = await admin.rpc("match_user_memories", {
      p_user_id: user.id,
      p_query_embedding: queryEmbedding as any,
      p_match_count: limit,
      p_min_importance: minImportance,
    });

    return successResponse({ memories: memories || [] });
  }

  if (action === "embed") {
    const { content, sourceType, sourceId, tags = [], loopIds = [] } = body;
    const embedding = await embedTextLTM(content);
    if (!embedding) return failureResponse("Failed to embed", 500);

    await admin.from("user_memory_vectors").insert({
      user_id: user.id,
      source_type: sourceType,
      source_id: sourceId,
      content,
      embedding: embedding as any,
      tags,
      loop_ids: loopIds,
    });

    return successResponse({ ok: true });
  }

  // Router for backward compatibility
  const functionMap: Record<string, string> = {
    "embed": "embed-memory",
    "recall": "recall-memory",
    "synthesize-daily": "synthesize-daily-memory",
    "consolidate": "memory-consolidate",
    "extract": "memory-extract",
    "consolidate-thread": "consolidate-memory-thread",
  };

  const targetFunction = functionMap[action];
  if (!targetFunction) return failureResponse(`Unknown action: ${action}`, 400);

  const { data, error } = await admin.functions.invoke(targetFunction, {
    body: body,
    headers: { Authorization: req.headers.get("Authorization")! },
  });

  if (error) throw error;
  return successResponse(data);
}));